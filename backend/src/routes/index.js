import { Router } from 'express'
import { prisma } from '../config/db.js'
import authRoutes from './authRoutes.js'
import categoryRoutes from './categoryRoutes.js'
import jobRoutes from './jobRoutes.js'
import applicationRoutes from './applicationRoutes.js'
import skillRoutes from './skillRoutes.js'
import sessionRoutes from './sessionRoutes.js'
import creditRoutes from './creditRoutes.js'
import adminRoutes from './adminRoutes.js'

const router = Router()

router.get('/health', async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    res.json({ status: 'ok', database: 'connected', time: new Date().toISOString() })
  } catch (err) {
    next(err)
  }
})

router.use('/auth', authRoutes)
router.use('/categories', categoryRoutes)
router.use('/jobs', jobRoutes)
router.use('/applications', applicationRoutes)
router.use('/skills', skillRoutes)
router.use('/sessions', sessionRoutes)
router.use('/credits', creditRoutes)
router.use('/admin', adminRoutes)

export default router