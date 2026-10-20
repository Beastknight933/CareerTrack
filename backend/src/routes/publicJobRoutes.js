import { Router } from 'express';
import { getPublishedJobs, getPublishedJobById } from '../controllers/jobController.js';
import { publicApiLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/', publicApiLimiter, getPublishedJobs);
router.get('/:id', publicApiLimiter, getPublishedJobById);

export default router;
