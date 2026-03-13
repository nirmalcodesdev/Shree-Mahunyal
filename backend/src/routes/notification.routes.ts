import { Router } from 'express';
import notificationController from '../controllers/notification.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all notifications for authenticated user
router.get('/', notificationController.getAllNotifications);

// Get unread count
router.get('/unread-count', notificationController.getUnreadCount);

// Mark all as read
router.put('/mark-all-read', notificationController.markAllAsRead);

// Clear all read notifications
router.delete('/clear-read', notificationController.clearAllRead);

// Mark specific notification as read
router.put('/:id/read', notificationController.markAsRead);

// Delete specific notification
router.delete('/:id', notificationController.deleteNotification);

// Create notification (admin only or system use)
router.post('/', notificationController.createNotification);

export default router;
