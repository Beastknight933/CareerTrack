import { Router } from 'express';
import { submitApplication } from '../controllers/applicationController.js';
import { candidateApplicationValidator } from '../validators/applicationValidator.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { applicationSubmitLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Candidate application submission - no admin authentication required
router.post(
  '/',
  applicationSubmitLimiter,
  candidateApplicationValidator,
  validateRequest,
  submitApplication
);

export default router;
