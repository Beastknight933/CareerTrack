import { Router } from 'express';
import {
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
  exportApplicationsCsv,
} from '../controllers/applicationController.js';
import {
  getNotesForApplication,
  createNote,
  updateNote,
  deleteNote,
} from '../controllers/noteController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';
import { updateApplicationStatusValidator } from '../validators/applicationValidator.js';
import { noteValidator } from '../validators/noteValidator.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = Router();

// All application management and internal note routes require administrator authorization
router.use(requireAdmin);

// CSV Export (Must be declared before `/:id` route)
router.get('/export/csv', exportApplicationsCsv);

// List & view applications
router.get('/', getAllApplications);
router.get('/:id', getApplicationById);
router.patch('/:id/status', updateApplicationStatusValidator, validateRequest, updateApplicationStatus);

// Recruitment notes associated with applications
router.get('/:id/notes', getNotesForApplication);
router.post('/:id/notes', noteValidator, validateRequest, createNote);
router.put('/notes/:noteId', noteValidator, validateRequest, updateNote);
router.delete('/notes/:noteId', deleteNote);

export default router;
