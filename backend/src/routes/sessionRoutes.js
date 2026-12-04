import { Router } from 'express'
import { mySessions, updateSessionStatus, reviewSession } from '../controllers/sessionController.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.get('/mine', protect, mySessions)
router.patch('/:id/status', protect, updateSessionStatus)
router.post('/:id/review', protect, reviewSession)

export default router