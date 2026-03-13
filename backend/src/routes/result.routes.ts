import { Router } from 'express';
import resultController from '../controllers/result.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', resultController.getAllResults);

// Statistics - MUST come before /:id to avoid being matched as an ID
router.get('/statistics', resultController.getClassStatistics);

// Bulk operations
router.post('/bulk-publish', authorize('admin'), resultController.bulkPublishResults);

// Single result operations
router.get('/:id', resultController.getResultById);
router.post('/', authorize('admin', 'teacher'), resultController.createResult);
router.put('/:id', authorize('admin', 'teacher'), resultController.updateResult);
router.delete('/:id', authorize('admin'), resultController.deleteResult);
router.post('/:id/publish', authorize('admin'), resultController.publishResult);

export default router;
