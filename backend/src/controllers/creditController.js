import { prisma } from '../config/db.js'
import { asyncHandler } from '../utils/AppError.js'

export const getCredits = asyncHandler(async (req, res) => {
  const transactions = await prisma.creditTransaction.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })
  res.json({
    balance: req.user.timeCredits,
    transactions: transactions.map((transaction) => ({
      id: String(transaction.id),
      amount: transaction.amount,
      type: transaction.type,
      reason: transaction.reason || null,
      balanceAfter: transaction.balanceAfter,
      createdAt: transaction.createdAt,
    })),
  })
})
