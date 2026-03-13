import { Router } from 'express';
import dashboardController from '../controllers/dashboard.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);
router.use(authorize('admin'));

router.get('/stats', dashboardController.getStats);
router.get('/activity-logs', dashboardController.getActivityLogs);
router.post('/activity-logs', dashboardController.createActivityLog);
router.get('/enrollment-trend', dashboardController.getEnrollmentTrend);

export default router;
