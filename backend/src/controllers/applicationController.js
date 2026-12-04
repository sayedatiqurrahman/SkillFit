import { prisma } from '../config/db.js'
import { AppError, asyncHandler } from '../utils/AppError.js'
import { formatBudget } from '../utils/serialize.js'

const str = (v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined)
const APPLICANT = { select: { id: true, name: true, location: true, phone: true } }

function serializeApplication(application) {
  const applicant = application.applicant
  const job = application.job
  return {
    id: String(application.id),
    status: application.status,
    message: application.message || null,
    proposedPrice: application.proposedPrice ?? null,
    createdAt: application.createdAt,
    applicant: applicant?.name
      ? { id: String(applicant.id), name: applicant.name, location: applicant.location || null, phone: applicant.phone || null }
      : { id: String(application.applicantId) },
    job: job?.title
      ? {
          id: String(job.id),
          title: job.title,
          titleBn: job.titleBn || job.title,
          category: job.category,
          location: job.location,
          budget: formatBudget(job.budgetMin, job.budgetMax),
          status: job.status,
        }
      : { id: String(application.jobId) },
  }
}

export const applyToJob = asyncHandler(async (req, res) => {
  const job = await prisma.job.findUnique({ where: { id: req.params.id } })
  if (!job) throw new AppError('Job not found', 404)
  if (job.status !== 'open') throw new AppError('This job is no longer open', 400)
  if (job.postedById === req.user.id) throw new AppError('You cannot apply to your own job', 400)

  const existing = await prisma.application.findUnique({
    where: { jobId_applicantId: { jobId: job.id, applicantId: req.user.id } },
  })
  if (existing) throw new AppError('You already applied to this job', 409)

  let proposedPrice
  if (req.body.proposedPrice !== undefined && req.body.proposedPrice !== '') {
    proposedPrice = Number(req.body.proposedPrice)
    if (!Number.isFinite(proposedPrice) || proposedPrice < 0) {
      throw new AppError('proposedPrice must be a positive number', 400)
    }
  }

  let application
  try {
    application = await prisma.$transaction(async (tx) => {
      const created = await tx.application.create({
        data: {
          jobId: job.id,
          applicantId: req.user.id,
          message: str(req.body.message),
          proposedPrice,
        },
      })
      await tx.job.update({ where: { id: job.id }, data: { applicationsCount: { increment: 1 } } })
      return created
    })
  } catch (err) {
    if (err.code === 'P2002') throw new AppError('You already applied to this job', 409)
    throw err
  }
  res.status(201).json({ application: serializeApplication(application) })
})

export const listJobApplications = asyncHandler(async (req, res) => {
  const job = await prisma.job.findUnique({ where: { id: req.params.id } })
  if (!job) throw new AppError('Job not found', 404)
  if (job.postedById !== req.user.id && req.user.role !== 'admin') {
    throw new AppError('Only the job owner can see applicants', 403)
  }
  const applications = await prisma.application.findMany({
    where: { jobId: job.id },
    orderBy: { createdAt: 'desc' },
    include: { applicant: APPLICANT },
  })
  res.json({ applications: applications.map(serializeApplication) })
})

export const myApplications = asyncHandler(async (req, res) => {
  const applications = await prisma.application.findMany({
    where: { applicantId: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      job: {
        select: {
          id: true,
          title: true,
          titleBn: true,
          category: true,
          location: true,
          budgetMin: true,
          budgetMax: true,
          status: true,
        },
      },
    },
  })
  res.json({ applications: applications.map(serializeApplication) })
})

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const status = req.body.status
  if (!['accepted', 'rejected', 'withdrawn'].includes(status)) {
    throw new AppError('status must be accepted, rejected or withdrawn', 400)
  }

  const application = await prisma.application.findUnique({ where: { id: req.params.id } })
  if (!application) throw new AppError('Application not found', 404)
  if (application.status !== 'pending') throw new AppError(`Application is already ${application.status}`, 400)
  const job = await prisma.job.findUnique({ where: { id: application.jobId } })
  if (!job) throw new AppError('Job not found', 404)

  if (status === 'withdrawn') {
    if (application.applicantId !== req.user.id) throw new AppError('Only the applicant can withdraw', 403)
  } else if (job.postedById !== req.user.id && req.user.role !== 'admin') {
    throw new AppError('Only the job owner can accept or reject', 403)
  }
  if (status === 'accepted' && job.status !== 'open') throw new AppError('This job is not open', 400)

  await prisma.$transaction(async (tx) => {
    if (status === 'accepted') {
      const changedJob = await tx.job.updateMany({
        where: { id: job.id, status: 'open' },
        data: { status: 'in_progress', hiredUserId: application.applicantId },
      })
      if (changedJob.count === 0) throw new AppError('This job is not open', 400)
    }
    const changedApplication = await tx.application.updateMany({
      where: { id: application.id, status: 'pending' },
      data: { status },
    })
    if (changedApplication.count === 0) throw new AppError(`Application is already ${application.status}`, 400)

    if (status === 'withdrawn') {
      await tx.job.update({
        where: { id: job.id },
        data: { applicationsCount: { decrement: 1 } },
      })
    } else if (status === 'accepted') {
      await tx.application.updateMany({
        where: { jobId: job.id, id: { not: application.id }, status: 'pending' },
        data: { status: 'rejected' },
      })
    }
  })

  const updated = await prisma.application.findUnique({
    where: { id: application.id },
    include: { applicant: APPLICANT },
  })
  res.json({ application: serializeApplication(updated) })
})
