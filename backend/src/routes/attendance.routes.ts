import { Router } from 'express';
import attendanceController from '../controllers/attendance.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', attendanceController.getAllAttendance);

// Summary route MUST come before /:id to avoid matching 'summary' as an ID
router.get('/summary/:studentId', attendanceController.getAttendanceSummary);

// Single record routes
router.get('/:id', attendanceController.getAttendanceById);

// Admin/Teacher only routes
router.post('/', authorize('admin', 'teacher'), attendanceController.markAttendance);
router.put('/:id', authorize('admin', 'teacher'), attendanceController.updateAttendance);
router.delete('/:id', authorize('admin'), attendanceController.deleteAttendance);

export default router;
