import { Router } from 'express';
import studentController from '../controllers/student.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import {
  createStudentSchema,
  updateStudentSchema,
  getStudentSchema,
} from '../validators/student.validator';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', studentController.getAllStudents);

// Reassign roll numbers endpoint - MUST be before /:id route
router.post('/reassign-roll-numbers', authorize('admin'), studentController.reassignRollNumbers);

// Register account endpoint - MUST be before /:id route
router.post('/:id/register-account', authorize('admin'), studentController.registerAccount);

router.get('/:id', validate(getStudentSchema), studentController.getStudentById);

// Admin only routes
router.post(
  '/',
  authorize('admin'),
  validate(createStudentSchema),
  studentController.createStudent
);
router.put(
  '/:id',
  authorize('admin'),
  validate(updateStudentSchema),
  studentController.updateStudent
);
router.delete('/:id', authorize('admin'), studentController.deleteStudent);

export default router;
