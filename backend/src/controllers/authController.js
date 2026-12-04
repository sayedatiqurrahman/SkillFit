import bcrypt from 'bcryptjs'
import { prisma } from '../config/db.js'
import { AppError, asyncHandler } from '../utils/AppError.js'
import { signToken } from '../utils/token.js'

const SIGNUP_BONUS = 2
const clean = (v) => (typeof v === 'string' ? v.trim() : v)

function publicUser(user) {
  const { password, ...safeUser } = user
  return { ...safeUser, _id: user.id }
}

export const register = asyncHandler(async (req, res) => {
  const name = clean(req.body.name)
  const email = clean(req.body.email)
  const password = req.body.password

  if (!name || !email || !password) {
    throw new AppError('Name, email and password are required', 400)
  }
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new AppError('Invalid input', 400)
  }
  if (password.length < 6) throw new AppError('Password must be at least 6 characters', 400)

  const normalizedEmail = email.toLowerCase()
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } })
  if (existing) throw new AppError('Email already registered', 409)

  const hashedPassword = await bcrypt.hash(password, 10)
  let user
  try {
    user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name,
          email: normalizedEmail,
          password: hashedPassword,
          phone: clean(req.body.phone),
          location: clean(req.body.location),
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
  } catch (err) {
    if (err.code === 'P2002') throw new AppError('Email already registered', 409)
    throw err
  }

  res.status(201).json({ token: signToken(user.id), user: publicUser(user) })
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    throw new AppError('Email and password are required', 400)
  }

  const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } })
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError('Invalid email or password', 401)
  }
  if (!user.isActive) throw new AppError('This account is disabled', 403)

  res.json({ token: signToken(user.id), user: publicUser(user) })
})

export const getMe = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) })
})

export const updateMe = asyncHandler(async (req, res) => {
  const data = {}
  for (const key of ['name', 'phone', 'location', 'bio']) {
    if (req.body[key] !== undefined) data[key] = clean(req.body[key])
  }
  const user = await prisma.user.update({ where: { id: req.user.id }, data })
  res.json({ user: publicUser(user) })
})
