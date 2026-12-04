import { Router } from 'express'
import { myApplications, updateApplicationStatus } from '../controllers/applicationController.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.get('/mine', protect, myApplications)
router.patch('/:id/status', protect, updateApplicationStatus)

export default router