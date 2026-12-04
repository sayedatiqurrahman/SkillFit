import { Router } from 'express'
import { getAdminSummary, listAdminUsers, updateUserStatus } from '../controllers/adminController.js'
import { protect, restrictTo } from '../middleware/auth.js'

const router = Router()
router.use(protect, restrictTo('admin'))
router.get('/summary', getAdminSummary)
router.get('/users', listAdminUsers)
router.patch('/users/:id/status', updateUserStatus)

export default router
