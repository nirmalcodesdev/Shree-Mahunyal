import { Router } from 'express';
import examController, { upload } from '../controllers/exam.controller.NEW';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

// Public routes (students can view)
router.get('/', authenticate, examController.getAll);
router.get('/:id', authenticate, examController.getById);

// Admin only routes
router.post(
  '/',
  authenticate,
  authorize('admin'),
  upload.single('scheduleImage'),
  examController.create
);

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  upload.single('scheduleImage'),
  examController.update
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  examController.delete
);

export default router;
