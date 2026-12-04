import { Router } from 'express'
import { listJobs, getJob, myJobs, createJob, updateJob, deleteJob } from '../controllers/jobController.js'
import { applyToJob, listJobApplications } from '../controllers/applicationController.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.get('/', listJobs)
router.get('/mine', protect, myJobs)
router.get('/:id', getJob)
router.post('/', protect, createJob)
router.patch('/:id', protect, updateJob)
router.delete('/:id', protect, deleteJob)

router.post('/:id/apply', protect, applyToJob)
router.get('/:id/applications', protect, listJobApplications)

export default router