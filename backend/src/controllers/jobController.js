import { prisma } from '../config/db.js'
import { AppError, asyncHandler } from '../utils/AppError.js'
import { serializeJob } from '../utils/serialize.js'

const str = (v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined)
const JOB_TYPES = ['Part-time', 'Quick Job']
const JOB_STATUSES = ['open', 'in_progress', 'completed', 'closed']
const JOB_OWNER = { postedBy: { select: { id: true, name: true, location: true } } }
const SORTS = {
  newest: { createdAt: 'desc' },
  oldest: { createdAt: 'asc' },
  budget_high: [{ budgetMax: 'desc' }, { createdAt: 'desc' }],
  budget_low: [{ budgetMin: 'asc' }, { createdAt: 'desc' }],
}

function toNumber(value, field) {
  if (value === undefined || value === null || value === '') return undefined
  const number = Number(value)
  if (!Number.isFinite(number) || number < 0) throw new AppError(`${field} must be a positive number`, 400)
  return number
}

async function assertCategory(slug) {
  if (!(await prisma.category.findUnique({ where: { slug }, select: { id: true } }))) {
    throw new AppError('Unknown category', 400)
  }
}

export const listJobs = asyncHandler(async (req, res) => {
  const category = str(req.query.category)
  const query = str(req.query.q)
  const type = str(req.query.type)
  const city = str(req.query.city)
  const statusQuery = str(req.query.status)
  const sort = SORTS[str(req.query.sort)] || SORTS.newest
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1)
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 50)

  const where = {}
  if (statusQuery !== 'all') where.status = JOB_STATUSES.includes(statusQuery) ? statusQuery : 'open'
  if (category) where.category = category.toLowerCase()
  if (type && JOB_TYPES.includes(type)) where.type = type
  if (city) where.city = { equals: city }

  const minBudget = toNumber(req.query.minBudget, 'minBudget')
  const maxBudget = toNumber(req.query.maxBudget, 'maxBudget')
  if (minBudget !== undefined) where.budgetMax = { gte: minBudget }
  if (maxBudget !== undefined) where.budgetMin = { lte: maxBudget }
  if (query) {
    where.OR = ['title', 'titleBn', 'description', 'location', 'city'].map((field) => ({
      [field]: { contains: query },
    }))
  }

  const [jobs, total] = await Promise.all([
    prisma.job.findMany({
      where,
      orderBy: sort,
      skip: (page - 1) * limit,
      take: limit,
      include: JOB_OWNER,
    }),
    prisma.job.count({ where }),
  ])
  res.json({
    jobs: jobs.map(serializeJob),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  })
})

export const getJob = asyncHandler(async (req, res) => {
  const job = await prisma.job.findUnique({ where: { id: req.params.id }, include: JOB_OWNER })
  if (!job) throw new AppError('Job not found', 404)
  res.json({ job: serializeJob(job) })
})

export const myJobs = asyncHandler(async (req, res) => {
  const jobs = await prisma.job.findMany({
    where: { postedById: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: JOB_OWNER,
  })
  res.json({ jobs: jobs.map(serializeJob) })
})

export const createJob = asyncHandler(async (req, res) => {
  const body = req.body
  const title = str(body.title)
  const description = str(body.description)
  const category = str(body.category)?.toLowerCase()
  const location = str(body.location)
  if (!title || !description || !category || !location) {
    throw new AppError('title, description, category and location are required', 400)
  }
  await assertCategory(category)

  const type = str(body.type)
  if (type && !JOB_TYPES.includes(type)) throw new AppError(`type must be one of: ${JOB_TYPES.join(', ')}`, 400)
  const job = await prisma.job.create({
    data: {
      title,
      titleBn: str(body.titleBn),
      description,
      descriptionBn: str(body.descriptionBn),
      category,
      type: type || 'Quick Job',
      location,
      city: str(body.city),
      budgetMin: toNumber(body.budgetMin, 'budgetMin'),
      budgetMax: toNumber(body.budgetMax, 'budgetMax'),
      postedById: req.user.id,
    },
    include: JOB_OWNER,
  })
  res.status(201).json({ job: serializeJob(job) })
})

async function loadOwnedJob(req) {
  const job = await prisma.job.findUnique({ where: { id: req.params.id } })
  if (!job) throw new AppError('Job not found', 404)
  if (job.postedById !== req.user.id && req.user.role !== 'admin') {
    throw new AppError('You can only change your own jobs', 403)
  }
  return job
}

export const updateJob = asyncHandler(async (req, res) => {
  const job = await loadOwnedJob(req)
  const body = req.body
  const data = {}

  for (const field of ['title', 'titleBn', 'description', 'descriptionBn', 'location', 'city']) {
    if (body[field] !== undefined) data[field] = str(body[field]) ?? null
  }
  if (body.category !== undefined) {
    const category = str(body.category)?.toLowerCase()
    if (!category) throw new AppError('Invalid category', 400)
    await assertCategory(category)
    data.category = category
  }
  if (body.type !== undefined) {
    if (!JOB_TYPES.includes(body.type)) throw new AppError(`type must be one of: ${JOB_TYPES.join(', ')}`, 400)
    data.type = body.type
  }
  if (body.budgetMin !== undefined) data.budgetMin = toNumber(body.budgetMin, 'budgetMin') ?? null
  if (body.budgetMax !== undefined) data.budgetMax = toNumber(body.budgetMax, 'budgetMax') ?? null
  if (body.status !== undefined) {
    if (!['open', 'closed'].includes(body.status)) throw new AppError('status can only be set to open or closed', 400)
    data.status = body.status
  }
  const min = data.budgetMin ?? job.budgetMin
  const max = data.budgetMax ?? job.budgetMax
  if (min != null && max != null && min > max) throw new AppError('budgetMax must be >= budgetMin', 400)

  const updated = await prisma.job.update({
    where: { id: job.id },
    data,
    include: JOB_OWNER,
  })
  res.json({ job: serializeJob(updated) })
})

export const deleteJob = asyncHandler(async (req, res) => {
  const job = await loadOwnedJob(req)
  await prisma.$transaction(async (tx) => {
    await tx.review.deleteMany({ where: { jobId: job.id } })
    await tx.application.deleteMany({ where: { jobId: job.id } })
    await tx.job.delete({ where: { id: job.id } })
  })
  res.json({ message: 'Job deleted' })
})
