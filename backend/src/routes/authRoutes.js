import { Router } from 'express';
import { login, getMe, logout } from '../controllers/authController.js';
import { loginValidator } from '../validators/authValidator.js';
import { validateRequest } from '../middleware/validationMiddleware.js';
import { requireAdmin } from '../middleware/authMiddleware.js';
import { loginLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/login', loginLimiter, loginValidator, validateRequest, login);
router.get('/me', requireAdmin, getMe);
router.post('/logout', logout);

export default router;
