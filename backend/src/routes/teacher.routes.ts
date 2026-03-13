import { Router } from 'express';
import teacherController from '../controllers/teacher.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

// Public routes - anyone can view teachers
router.get('/', teacherController.getAllTeachers);
router.get('/:id', teacherController.getTeacherById);

// Protected routes - admin only
router.use(authenticate);
router.use(authorize('admin'));

router.post('/', teacherController.createTeacher);
router.put('/:id', teacherController.updateTeacher);
router.delete('/:id', teacherController.deleteTeacher);

export default router;
