import { prisma } from '../config/db.js'
import { AppError, asyncHandler } from '../utils/AppError.js'

function serializeCategory(c, jobCount = 0, offerCount = 0) {
  return {
    id: c.slug,
    slug: c.slug,
    nameEn: c.nameEn,
    nameBn: c.nameBn,
    descEn: c.descEn,
    descBn: c.descBn,
    icon: c.icon,
    color: c.color,
    jobCount,
    offerCount,
  }
}

export const listCategories = asyncHandler(async (_req, res) => {
  const [categories, jobCounts, offerCounts] = await Promise.all([
    prisma.category.findMany({ orderBy: { order: 'asc' } }),
    prisma.job.groupBy({
      by: ['category'],
      where: { status: 'open' },
      _count: { _all: true },
    }),
    prisma.skillOffer.groupBy({
      by: ['category'],
      where: { isActive: true },
      _count: { _all: true },
    }),
  ])
  const jobsByCategory = Object.fromEntries(jobCounts.map((item) => [item.category, item._count._all]))
  const offersByCategory = Object.fromEntries(offerCounts.map((item) => [item.category, item._count._all]))
  res.json({
    categories: categories.map((category) =>
      serializeCategory(category, jobsByCategory[category.slug] || 0, offersByCategory[category.slug] || 0)
    ),
  })
})

export const getCategory = asyncHandler(async (req, res) => {
  const slug = String(req.params.slug).toLowerCase()
  const category = await prisma.category.findUnique({ where: { slug } })
  if (!category) throw new AppError('Category not found', 404)
  const [jobCount, offerCount] = await Promise.all([
    prisma.job.count({ where: { category: slug, status: 'open' } }),
    prisma.skillOffer.count({ where: { category: slug, isActive: true } }),
  ])
  res.json({ category: serializeCategory(category, jobCount, offerCount) })
})
