import { Router } from 'express';
import settingsController from '../controllers/settings.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

// Public route to check if admissions are open
router.get('/public', settingsController.getPublicSettings);

// Protected routes
router.use(authenticate);
router.get('/', authorize('admin'), settingsController.getSettings);
router.put('/', authorize('admin'), settingsController.updateSettings);

export default router;
