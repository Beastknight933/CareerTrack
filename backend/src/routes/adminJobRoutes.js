import { Router } from 'express';
import {
  getAllJobsAdmin,
  getJobByIdAdmin,
  createJob,
  updateJob,
  updateJobStatus,
  deleteJob,
} from '../controllers/jobController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';
import { jobCreateValidator, jobUpdateValidator, jobStatusValidator } from '../validators/jobValidator.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = Router();

// All routes here require administrator authentication
router.use(requireAdmin);

router.get('/', getAllJobsAdmin);
router.post('/', jobCreateValidator, validateRequest, createJob);
router.get('/:id', getJobByIdAdmin);
router.put('/:id', jobUpdateValidator, validateRequest, updateJob);
router.patch('/:id/status', jobStatusValidator, validateRequest, updateJobStatus);
router.delete('/:id', deleteJob);

export default router;
