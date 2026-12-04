import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { prisma } from '../config/db.js'
import { AppError, asyncHandler } from '../utils/AppError.js'

function getToken(req) {
  const h = req.headers.authorization || ''
  return h.startsWith('Bearer ') ? h.slice(7) : null
}

function publicUser(user) {
  const { password, ...safeUser } = user
  return { ...safeUser, _id: user.id }
}

export const protect = asyncHandler(async (req, _res, next) => {
  const token = getToken(req)
  if (!token) throw new AppError('Please log in first', 401)
  const decoded = jwt.verify(token, env.jwtSecret)
  const user = await prisma.user.findUnique({ where: { id: decoded.id } })
  if (!user || !user.isActive) throw new AppError('User no longer exists', 401)
  req.user = publicUser(user)
  next()
})

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = getToken(req)
  if (token) {
    try {
      const decoded = jwt.verify(token, env.jwtSecret)
      const user = await prisma.user.findUnique({ where: { id: decoded.id } })
      if (user && user.isActive) {
        const { password, ...safeUser } = user
        req.user = { ...safeUser, _id: user.id }
      }
    } catch (err) {
      if (err.name !== 'JsonWebTokenError' && err.name !== 'TokenExpiredError') throw err
    }
  }
  next()
})

export const restrictTo = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError('You do not have permission', 403))
  }
  next()
}
