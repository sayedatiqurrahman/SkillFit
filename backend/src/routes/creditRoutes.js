import { Router } from 'express'
import { getCredits } from '../controllers/creditController.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.get('/', protect, getCredits)
export default router