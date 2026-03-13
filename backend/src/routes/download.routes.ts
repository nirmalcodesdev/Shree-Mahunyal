import { Router } from 'express';
import downloadController from '../controllers/download.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

// Public routes
router.get('/', downloadController.getAllResources);
router.get('/:id', downloadController.getResourceById);

// Protected routes
router.use(authenticate);
router.use(authorize('admin'));

router.post('/', downloadController.createResource);
router.put('/:id', downloadController.updateResource);
router.delete('/:id', downloadController.deleteResource);

export default router;
