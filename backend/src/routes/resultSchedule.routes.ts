import { Router } from 'express';
import resultScheduleController from '../controllers/resultSchedule.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

// Public routes (for students)
router.get('/upcoming', resultScheduleController.getUpcomingSchedules);

// Admin only routes
router.get('/', authorize('admin', 'teacher'), resultScheduleController.getAllSchedules);
router.get('/overdue', authorize('admin'), resultScheduleController.getOverdueSchedules);
router.get('/:id', authorize('admin', 'teacher'), resultScheduleController.getScheduleById);
router.post('/', authorize('admin'), resultScheduleController.createSchedule);
router.put('/:id', authorize('admin'), resultScheduleController.updateSchedule);
router.delete('/:id', authorize('admin'), resultScheduleController.deleteSchedule);
router.post('/:id/cancel', authorize('admin'), resultScheduleController.cancelSchedule);
router.post('/:id/publish-now', authorize('admin'), resultScheduleController.publishNow);

export default router;
