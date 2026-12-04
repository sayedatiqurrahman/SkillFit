import bcrypt from 'bcryptjs'
import { connectDB, disconnectDB, prisma } from '../config/db.js'
import { CATEGORIES, TEACHERS, JOBS, JOB_POSTER, DEMO_ADMIN, DEMO_PASSWORD } from './data.js'

const SIGNUP_BONUS = 2

async function ensureUser(data) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } })
  if (existing) return existing

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        ...data,
        password: await bcrypt.hash(DEMO_PASSWORD, 10),
        timeCredits: SIGNUP_BONUS,
      },
    })
    await tx.creditTransaction.create({
      data: {
        userId: created.id,
        amount: SIGNUP_BONUS,
        type: 'signup_bonus',
        reason: 'Welcome bonus',
        balanceAfter: SIGNUP_BONUS,
      },
    })
    return created
  })
  return user
}

async function ensureDemoApplication(job, applicant, index) {
  const existing = await prisma.application.findUnique({
    where: { jobId_applicantId: { jobId: job.id, applicantId: applicant.id } },
  })
  if (existing) return

  await prisma.$transaction(async (tx) => {
    await tx.application.create({
      data: {
        jobId: job.id,
        applicantId: applicant.id,
        message: 'I would be happy to help with this job.',
        proposedPrice: job.budgetMin,
      },
    })
    await tx.job.update({
      where: { id: job.id },
      data: { applicationsCount: { increment: 1 } },
    })
  })
  console.log(`  Added demo application ${index + 1}`)
}

async function ensureDemoSession(offer, learner, teacher) {
  const existing = await prisma.sessionRequest.findFirst({
    where: { offerId: offer.id, learnerId: learner.id, teacherId: teacher.id },
  })
  if (existing) return

  await prisma.$transaction(async (tx) => {
    const credits = offer.creditsPerHour
    const session = await tx.sessionRequest.create({
      data: {
        offerId: offer.id,
        learnerId: learner.id,
        teacherId: teacher.id,
        message: 'Seeded completed session for the demo dashboard.',
        hours: 1,
        credits,
        status: 'completed',
      },
    })
    const learnerUpdate = await tx.user.updateMany({
      where: { id: learner.id, timeCredits: { gte: credits } },
      data: { timeCredits: { decrement: credits } },
    })
    if (learnerUpdate.count === 0) {
      throw new Error(`Not enough demo credits for ${learner.email}`)
    }

    await tx.user.update({
      where: { id: teacher.id },
      data: { timeCredits: { increment: credits } },
    })
    const [learnerBalance, teacherBalance] = await Promise.all([
      tx.user.findUnique({ where: { id: learner.id }, select: { timeCredits: true } }),
      tx.user.findUnique({ where: { id: teacher.id }, select: { timeCredits: true } }),
    ])
    await tx.creditTransaction.createMany({
      data: [
        {
          userId: learner.id,
          amount: -credits,
          type: 'spent',
          reason: 'Demo skill session',
          sessionId: session.id,
          balanceAfter: learnerBalance.timeCredits,
        },
        {
          userId: teacher.id,
          amount: credits,
          type: 'earned',
          reason: 'Demo teaching session',
          sessionId: session.id,
          balanceAfter: teacherBalance.timeCredits,
        },
      ],
    })
    await tx.review.create({
      data: {
        reviewerId: learner.id,
        revieweeId: teacher.id,
        targetType: 'session',
        sessionId: session.id,
        offerId: offer.id,
        rating: 5,
        comment: 'Great session. Clear, friendly, and helpful.',
      },
    })
    await tx.$executeRaw`
      UPDATE skill_offers
      SET ratingAvg = ROUND((ratingAvg * ratingCount + 5) / (ratingCount + 1), 2),
          ratingCount = ratingCount + 1,
          sessionsCompleted = sessionsCompleted + 1
      WHERE id = ${offer.id}
    `
  })
}

async function run() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Demo seed accounts are not allowed in production')
  }

  const reset = process.argv.includes('--reset')
  await connectDB()

  try {
    if (reset) {
      console.log('Reset: clearing seedable records...')
      await prisma.$transaction(async (tx) => {
        await tx.review.deleteMany()
        await tx.sessionRequest.deleteMany()
        await tx.application.deleteMany()
        await tx.creditTransaction.deleteMany()
        await tx.category.deleteMany()
        await tx.job.deleteMany()
        await tx.skillOffer.deleteMany()
        await tx.user.deleteMany({ where: { email: { endsWith: '@skillfit.test' } } })
      })
    }

    for (const [order, category] of CATEGORIES.entries()) {
      await prisma.category.upsert({
        where: { slug: category.slug },
        create: { ...category, order },
        update: { ...category, order },
      })
    }
    console.log(`Categories: ${CATEGORIES.length}`)

    const admin = await ensureUser(DEMO_ADMIN)
    if (admin.role !== 'admin' || !admin.isActive) {
      await prisma.user.update({
        where: { id: admin.id },
        data: { role: 'admin', isActive: true },
      })
    }

    const teacherUsers = []
    const teacherOffers = []
    for (const teacherData of TEACHERS) {
      const { offer, ...userData } = teacherData
      const user = await ensureUser(userData)
      const existing = await prisma.skillOffer.findFirst({
        where: { userId: user.id, title: offer.title },
      })
      if (!existing) {
        await prisma.skillOffer.create({
          data: { ...offer, userId: user.id, location: user.location },
        })
      }
      const savedOffer = existing || await prisma.skillOffer.findFirst({
        where: { userId: user.id, title: offer.title },
      })
      teacherUsers.push(user)
      teacherOffers.push(savedOffer)
    }
    console.log(`Teachers/skill offers: ${TEACHERS.length}`)

    const poster = await ensureUser(JOB_POSTER)
    const seededJobs = []
    for (const job of JOBS) {
      let existing = await prisma.job.findFirst({ where: { title: job.title } })
      if (!existing) {
        existing = await prisma.job.create({ data: { ...job, postedById: poster.id } })
      }
      seededJobs.push(existing)
    }
    console.log(`Jobs: ${JOBS.length}`)

    for (let index = 0; index < seededJobs.length; index += 1) {
      const applicant = teacherUsers[index % teacherUsers.length]
      await ensureDemoApplication(seededJobs[index], applicant, index)
    }
    console.log(`Applications: ${seededJobs.length}`)

    for (let index = 0; index < teacherOffers.length; index += 1) {
      const learner = teacherUsers[(index + 1) % teacherUsers.length]
      await ensureDemoSession(teacherOffers[index], learner, teacherUsers[index])
    }
    console.log(`Completed sessions/reviews/credit transactions: ${teacherOffers.length}`)
    console.log(`Admin demo login: ${DEMO_ADMIN.email} / ${DEMO_PASSWORD}`)
    console.log(`User demo login: ayesha@skillfit.test / ${DEMO_PASSWORD}`)
    console.log('\nDone.')
  } finally {
    await disconnectDB()
  }
}

run().catch((err) => {
  console.error('Seed failed:', err)
  process.exitCode = 1
})
