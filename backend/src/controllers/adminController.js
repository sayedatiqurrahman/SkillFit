import { prisma } from '../config/db.js'
import { AppError, asyncHandler } from '../utils/AppError.js'

const USER_FIELDS = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  timeCredits: true,
  createdAt: true,
}

export const getAdminSummary = asyncHandler(async (_req, res) => {
  const [
    users,
    activeUsers,
    categories,
    jobs,
    skillOffers,
    applications,
    sessions,
    reviews,
    creditTransactions,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.category.count(),
    prisma.job.count(),
    prisma.skillOffer.count(),
    prisma.application.count(),
    prisma.sessionRequest.count(),
    prisma.review.count(),
    prisma.creditTransaction.count(),
  ])

  res.json({
    database: 'connected',
    stats: {
      users,
      activeUsers,
      categories,
      jobs,
      skillOffers,
      applications,
      sessions,
      reviews,
      creditTransactions,
    },
  })
})

export const listAdminUsers = asyncHandler(async (_req, res) => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    select: USER_FIELDS,
  })
  res.json({ users })
})

export const updateUserStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body
  if (typeof isActive !== 'boolean') {
    throw new AppError('isActive must be a boolean', 400)
  }

  const target = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: { id: true, role: true },
  })
  if (!target) throw new AppError('User not found', 404)
  if (target.id === req.user.id && !isActive) {
    throw new AppError('You cannot disable your own admin account', 400)
  }

  if (target.role === 'admin' && !isActive) {
    const otherActiveAdmins = await prisma.user.count({
      where: { role: 'admin', isActive: true, id: { not: target.id } },
    })
    if (otherActiveAdmins === 0) {
      throw new AppError('At least one active admin account must remain', 400)
    }
  }

  const user = await prisma.user.update({
    where: { id: target.id },
    data: { isActive },
    select: USER_FIELDS,
  })
  res.json({ user })
})
