import { Router } from 'express';
import examController from '../controllers/exam.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', examController.getAllExamSchedules);
router.get('/stream/:stream', examController.getSchedulesByStream);
router.get('/:id', examController.getExamScheduleById);

// Admin only routes
router.post('/', authorize('admin'), examController.upload.single('scheduleImage'), examController.createExamSchedule);
router.post('/bulk-delete', authorize('admin'), examController.bulkDeleteSchedules);
router.put('/:id', authorize('admin'), examController.upload.single('scheduleImage'), examController.updateExamSchedule);
router.delete('/:id', authorize('admin'), examController.deleteExamSchedule);

export default router;
