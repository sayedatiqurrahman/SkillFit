import { Router } from 'express'
import { listSkills, getSkill, mySkills, createSkill, updateSkill, listSkillReviews } from '../controllers/skillController.js'
import { requestSession } from '../controllers/sessionController.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.get('/', listSkills)
router.get('/mine', protect, mySkills)
router.get('/:id', getSkill)
router.get('/:id/reviews', listSkillReviews)
router.post('/', protect, createSkill)
router.patch('/:id', protect, updateSkill)
router.post('/:id/request', protect, requestSession)

export default router