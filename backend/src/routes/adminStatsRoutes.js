import { Router } from 'express';
import { getDashboardStats } from '../controllers/statsController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();

// Protected dashboard stats
router.use(requireAdmin);

router.get('/', getDashboardStats);

export default router;
