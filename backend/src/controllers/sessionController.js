import { prisma } from '../config/db.js'
import { AppError, asyncHandler } from '../utils/AppError.js'

const str = (v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined)
const SESSION_RELATIONS = {
  offer: { select: { id: true, title: true, titleBn: true, category: true } },
  learner: { select: { id: true, name: true, location: true, phone: true } },
  teacher: { select: { id: true, name: true, location: true, phone: true } },
}
const round2 = (number) => Math.round(number * 100) / 100

function brief(user, showPhone) {
  return {
    id: String(user.id),
    name: user.name,
    location: user.location || null,
    ...(showPhone && { phone: user.phone || null }),
  }
}

function serializeSession(session) {
  const showPhone = ['accepted', 'completed'].includes(session.status)
  return {
    id: String(session.id),
    status: session.status,
    hours: session.hours,
    credits: session.credits,
    message: session.message || null,
    scheduledAt: session.scheduledAt || null,
    offer: {
      id: String(session.offer.id),
      title: session.offer.title,
      titleBn: session.offer.titleBn || session.offer.title,
      category: session.offer.category,
    },
    learner: brief(session.learner, showPhone),
    teacher: brief(session.teacher, showPhone),
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
  }
}

export const requestSession = asyncHandler(async (req, res) => {
  const offer = await prisma.skillOffer.findUnique({ where: { id: req.params.id } })
  if (!offer || !offer.isActive) throw new AppError('Skill not found', 404)
  if (offer.userId === req.user.id) throw new AppError('You cannot book your own skill', 400)

  let hours = 1
  if (req.body.hours !== undefined && req.body.hours !== '') {
    hours = Number(req.body.hours)
    if (!Number.isFinite(hours) || hours < 0.5 || hours > 24) {
      throw new AppError('hours must be between 0.5 and 24', 400)
    }
  }
  const cost = round2(offer.creditsPerHour * hours)
  if (req.user.timeCredits < cost) {
    throw new AppError(`Not enough Time Credits. Needed ${cost}, you have ${req.user.timeCredits}`, 400)
  }

  let scheduledAt
  if (req.body.scheduledAt) {
    scheduledAt = new Date(req.body.scheduledAt)
    if (Number.isNaN(scheduledAt.getTime())) throw new AppError('scheduledAt is not a valid date', 400)
    if (scheduledAt < new Date()) throw new AppError('scheduledAt must be in the future', 400)
  }

  const duplicate = await prisma.sessionRequest.findFirst({
    where: {
      offerId: offer.id,
      learnerId: req.user.id,
      status: { in: ['pending', 'accepted'] },
    },
  })
  if (duplicate) throw new AppError('You already have an active request for this skill', 409)

  let session
  try {
    session = await prisma.sessionRequest.create({
      data: {
        offerId: offer.id,
        learnerId: req.user.id,
        teacherId: offer.userId,
        message: str(req.body.message),
        hours,
        credits: cost,
        scheduledAt,
      },
      include: SESSION_RELATIONS,
    })
  } catch (err) {
    if (err.code === 'P2002') throw new AppError('You already have an active request for this skill', 409)
    throw err
  }
  res.status(201).json({ session: serializeSession(session) })
})

export const mySessions = asyncHandler(async (req, res) => {
  const role = str(req.query.role)
  const userId = req.user.id
  const where =
    role === 'learner'
      ? { learnerId: userId }
      : role === 'teacher'
        ? { teacherId: userId }
        : { OR: [{ learnerId: userId }, { teacherId: userId }] }
  const sessions = await prisma.sessionRequest.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      ...SESSION_RELATIONS,
      reviews: { select: { reviewerId: true } },
    },
  })
  res.json({
    sessions: sessions.map((session) => ({
      ...serializeSession(session),
      reviewedByMe: session.reviews.some((review) => review.reviewerId === userId),
    })),
  })
})

async function completeSession(session) {
  await prisma.$transaction(async (tx) => {
    const changed = await tx.sessionRequest.updateMany({
      where: { id: session.id, status: 'accepted' },
      data: { status: 'completed' },
    })
    if (changed.count === 0) throw new AppError('Session is not in accepted state', 400)

    const cost = round2(session.credits)
    const learnerUpdate = await tx.user.updateMany({
      where: { id: session.learnerId, timeCredits: { gte: cost } },
      data: { timeCredits: { decrement: cost } },
    })
    if (learnerUpdate.count === 0) throw new AppError('Learner does not have enough Time Credits', 400)
    await tx.user.update({
      where: { id: session.teacherId },
      data: { timeCredits: { increment: cost } },
    })

    if (cost > 0) {
      const [learner, teacher] = await Promise.all([
        tx.user.findUnique({ where: { id: session.learnerId }, select: { timeCredits: true } }),
        tx.user.findUnique({ where: { id: session.teacherId }, select: { timeCredits: true } }),
      ])
      await tx.creditTransaction.createMany({
        data: [
          {
            userId: session.learnerId,
            amount: -cost,
            type: 'spent',
            reason: 'Skill session',
            sessionId: session.id,
            balanceAfter: learner.timeCredits,
          },
          {
            userId: session.teacherId,
            amount: cost,
            type: 'earned',
            reason: 'Taught a session',
            sessionId: session.id,
            balanceAfter: teacher.timeCredits,
          },
        ],
      })
    }
    await tx.skillOffer.update({
      where: { id: session.offerId },
      data: { sessionsCompleted: { increment: 1 } },
    })
  })
}

export const updateSessionStatus = asyncHandler(async (req, res) => {
  const status = req.body.status
  if (!['accepted', 'declined', 'cancelled', 'completed'].includes(status)) {
    throw new AppError('status must be accepted, declined, cancelled or completed', 400)
  }
  const session = await prisma.sessionRequest.findUnique({ where: { id: req.params.id } })
  if (!session) throw new AppError('Session not found', 404)

  const isTeacher = session.teacherId === req.user.id
  const isLearner = session.learnerId === req.user.id
  if (!isTeacher && !isLearner) throw new AppError('This is not your session', 403)

  if (status === 'accepted' || status === 'declined') {
    if (!isTeacher) throw new AppError('Only the teacher can accept or decline', 403)
    if (session.status !== 'pending') throw new AppError(`Session is already ${session.status}`, 400)
    const changed = await prisma.sessionRequest.updateMany({
      where: { id: session.id, status: 'pending' },
      data: { status },
    })
    if (changed.count === 0) throw new AppError(`Session is already ${session.status}`, 400)
  } else if (status === 'cancelled') {
    if (!['pending', 'accepted'].includes(session.status)) throw new AppError(`Session is already ${session.status}`, 400)
    const changed = await prisma.sessionRequest.updateMany({
      where: { id: session.id, status: { in: ['pending', 'accepted'] } },
      data: { status: 'cancelled' },
    })
    if (changed.count === 0) throw new AppError(`Session is already ${session.status}`, 400)
  } else {
    if (!isLearner) throw new AppError('Only the learner can confirm completion', 403)
    if (session.status !== 'accepted') throw new AppError('Only an accepted session can be completed', 400)
    await completeSession(session)
  }

  const updated = await prisma.sessionRequest.findUnique({
    where: { id: session.id },
    include: SESSION_RELATIONS,
  })
  res.json({ session: serializeSession(updated) })
})

export const reviewSession = asyncHandler(async (req, res) => {
  const session = await prisma.sessionRequest.findUnique({ where: { id: req.params.id } })
  if (!session) throw new AppError('Session not found', 404)
  if (session.learnerId !== req.user.id) throw new AppError('Only the learner can review this session', 403)
  if (session.status !== 'completed') throw new AppError('You can review only after the session is completed', 400)

  const rating = Number(req.body.rating)
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new AppError('rating must be a whole number from 1 to 5', 400)
  }
  const existing = await prisma.review.findFirst({
    where: { reviewerId: req.user.id, sessionId: session.id },
  })
  if (existing) throw new AppError('You already reviewed this session', 409)

  let review
  try {
    review = await prisma.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: {
          reviewerId: req.user.id,
          revieweeId: session.teacherId,
          targetType: 'session',
          sessionId: session.id,
          offerId: session.offerId,
          rating,
          comment: str(req.body.comment),
        },
      })
      await tx.$executeRaw`
        UPDATE skill_offers
        SET ratingAvg = ROUND((ratingAvg * ratingCount + ${rating}) / (ratingCount + 1), 2),
            ratingCount = ratingCount + 1
        WHERE id = ${session.offerId}
      `
      return created
    })
  } catch (err) {
    if (err.code === 'P2002') throw new AppError('You already reviewed this session', 409)
    throw err
  }
  const offer = await prisma.skillOffer.findUnique({
    where: { id: session.offerId },
    select: { ratingAvg: true, ratingCount: true },
  })

  res.status(201).json({
    review: { id: String(review.id), rating: review.rating, comment: review.comment || null },
    skillRating: offer ? { rating: offer.ratingAvg, ratingCount: offer.ratingCount } : null,
  })
})
