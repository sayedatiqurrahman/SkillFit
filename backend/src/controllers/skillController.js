import { prisma } from '../config/db.js'
import { AppError, asyncHandler } from '../utils/AppError.js'

const str = (v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined)
const OFFER_OWNER = { user: { select: { id: true, name: true, location: true } } }
const SORTS = {
  rating: [{ ratingAvg: 'desc' }, { sessionsCompleted: 'desc' }],
  sessions: { sessionsCompleted: 'desc' },
  newest: { createdAt: 'desc' },
  credits_low: { creditsPerHour: 'asc' },
}

export function serializeOffer(offer) {
  const user = offer.user
  const populated = Boolean(user?.name)
  return {
    id: String(offer.id),
    category: offer.category,
    title: offer.title,
    titleBn: offer.titleBn || offer.title,
    description: offer.description || null,
    location: offer.location || (populated ? user.location : null) || null,
    creditsPerHour: offer.creditsPerHour,
    rating: offer.ratingAvg,
    ratingCount: offer.ratingCount,
    sessions: offer.sessionsCompleted,
    isActive: offer.isActive,
    teacher: populated
      ? { id: String(user.id), name: user.name, location: user.location || null }
      : { id: String(offer.userId) },
    name: populated ? user.name : undefined,
    skill: offer.title,
    skillBn: offer.titleBn || offer.title,
    createdAt: offer.createdAt,
  }
}

function credits(value, fallback) {
  if (value === undefined || value === '') return fallback
  const number = Number(value)
  if (!Number.isFinite(number) || number < 0 || number > 100) {
    throw new AppError('creditsPerHour must be between 0 and 100', 400)
  }
  return number
}

async function assertCategory(slug) {
  if (!(await prisma.category.findUnique({ where: { slug }, select: { id: true } }))) {
    throw new AppError('Unknown category', 400)
  }
}

export const listSkills = asyncHandler(async (req, res) => {
  const category = str(req.query.category)
  const query = str(req.query.q)
  const sort = SORTS[str(req.query.sort)] || SORTS.rating
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1)
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 50)
  const where = { isActive: true }
  if (category) where.category = category.toLowerCase()
  if (query) {
    where.OR = ['title', 'titleBn', 'description', 'location'].map((field) => ({
      [field]: { contains: query },
    }))
  }

  const [offers, total] = await Promise.all([
    prisma.skillOffer.findMany({
      where,
      orderBy: sort,
      skip: (page - 1) * limit,
      take: limit,
      include: OFFER_OWNER,
    }),
    prisma.skillOffer.count({ where }),
  ])
  res.json({
    skills: offers.map(serializeOffer),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  })
})

export const getSkill = asyncHandler(async (req, res) => {
  const offer = await prisma.skillOffer.findUnique({
    where: { id: req.params.id },
    include: OFFER_OWNER,
  })
  if (!offer) throw new AppError('Skill not found', 404)
  res.json({ skill: serializeOffer(offer) })
})

export const mySkills = asyncHandler(async (req, res) => {
  const offers = await prisma.skillOffer.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: OFFER_OWNER,
  })
  res.json({ skills: offers.map(serializeOffer) })
})

export const createSkill = asyncHandler(async (req, res) => {
  const body = req.body
  const title = str(body.title)
  const category = str(body.category)?.toLowerCase()
  if (!title || !category) throw new AppError('title and category are required', 400)
  await assertCategory(category)

  const offer = await prisma.skillOffer.create({
    data: {
      userId: req.user.id,
      category,
      title,
      titleBn: str(body.titleBn),
      description: str(body.description),
      location: str(body.location) || req.user.location,
      creditsPerHour: credits(body.creditsPerHour, 1),
    },
    include: OFFER_OWNER,
  })
  res.status(201).json({ skill: serializeOffer(offer) })
})

export const updateSkill = asyncHandler(async (req, res) => {
  const offer = await prisma.skillOffer.findUnique({ where: { id: req.params.id } })
  if (!offer) throw new AppError('Skill not found', 404)
  if (offer.userId !== req.user.id && req.user.role !== 'admin') {
    throw new AppError('You can only change your own skills', 403)
  }

  const body = req.body
  const data = {}
  for (const field of ['title', 'titleBn', 'description', 'location']) {
    if (body[field] !== undefined) data[field] = str(body[field]) ?? null
  }
  if (body.category !== undefined) {
    const category = str(body.category)?.toLowerCase()
    if (!category) throw new AppError('Invalid category', 400)
    await assertCategory(category)
    data.category = category
  }
  if (body.creditsPerHour !== undefined) data.creditsPerHour = credits(body.creditsPerHour, offer.creditsPerHour)
  if (body.isActive !== undefined) data.isActive = Boolean(body.isActive)

  const updated = await prisma.skillOffer.update({
    where: { id: offer.id },
    data,
    include: OFFER_OWNER,
  })
  res.json({ skill: serializeOffer(updated) })
})

export const listSkillReviews = asyncHandler(async (req, res) => {
  const reviews = await prisma.review.findMany({
    where: { offerId: req.params.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: { reviewer: { select: { id: true, name: true } } },
  })
  res.json({
    reviews: reviews.map((review) => ({
      id: String(review.id),
      rating: review.rating,
      comment: review.comment || null,
      reviewer: { id: String(review.reviewer.id), name: review.reviewer.name || 'User' },
      createdAt: review.createdAt,
    })),
  })
})
