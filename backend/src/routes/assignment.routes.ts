import { Router } from 'express';
import assignmentController from '../controllers/assignment.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', assignmentController.getAllAssignments);
router.get('/:id', assignmentController.getAssignmentById);

// Admin/Teacher only routes
router.post('/', authorize('admin', 'teacher'), assignmentController.createAssignment);
router.put('/:id', authorize('admin', 'teacher'), assignmentController.updateAssignment);
router.delete('/:id', authorize('admin', 'teacher'), assignmentController.deleteAssignment);

export default router;
