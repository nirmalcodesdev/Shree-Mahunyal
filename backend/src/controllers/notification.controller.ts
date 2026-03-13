import { Response } from 'express';
import { AuthRequest } from '../types';
import Notification from '../models/Notification.model';
import catchAsync from '../utils/catchAsync';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { getPaginationParams, getSkipValue } from '../utils/pagination';

class NotificationController {
  // Get all notifications for the authenticated user
  getAllNotifications = catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = getPaginationParams(req.query);
    const skip = getSkipValue(page, limit);

    const filters: any = { userId: req.user!.id };

    // Filter by read status if provided
    if (req.query.read !== undefined) {
      filters.read = req.query.read === 'true';
    }

    const notifications = await Notification.find(filters)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Notification.countDocuments(filters);

    sendPaginatedResponse(
      res,
      notifications,
      page,
      limit,
      total,
      'Notifications retrieved successfully'
    );
  });

  // Get unread notification count
  getUnreadCount = catchAsync(async (req: AuthRequest, res: Response) => {
    const count = await Notification.countDocuments({
      userId: req.user!.id,
      read: false,
    });

    sendSuccess(res, { count }, 'Unread count retrieved successfully');
  });

  // Mark a notification as read
  markAsRead = catchAsync(async (req: AuthRequest, res: Response) => {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!.id },
      { read: true },
      { new: true }
    );

    if (!notification) {
      res.status(404).json({
        success: false,
        message: 'Notification not found',
      });
      return;
    }

    sendSuccess(res, notification, 'Notification marked as read');
  });

  // Mark all notifications as read
  markAllAsRead = catchAsync(async (req: AuthRequest, res: Response) => {
    const result = await Notification.updateMany(
      { userId: req.user!.id, read: false },
      { read: true }
    );

    sendSuccess(
      res,
      { modifiedCount: result.modifiedCount },
      'All notifications marked as read'
    );
  });

  // Delete a notification
  deleteNotification = catchAsync(async (req: AuthRequest, res: Response) => {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      userId: req.user!.id,
    });

    if (!notification) {
      res.status(404).json({
        success: false,
        message: 'Notification not found',
      });
      return;
    }

    sendSuccess(res, null, 'Notification deleted successfully');
  });

  // Clear all read notifications
  clearAllRead = catchAsync(async (req: AuthRequest, res: Response) => {
    const result = await Notification.deleteMany({
      userId: req.user!.id,
      read: true,
    });

    sendSuccess(
      res,
      { deletedCount: result.deletedCount },
      'All read notifications cleared'
    );
  });

  // Create a notification (typically used internally by system)
  createNotification = catchAsync(async (req: AuthRequest, res: Response) => {
    const notification = await Notification.create({
      userId: req.body.userId || req.user!.id,
      title: req.body.title,
      message: req.body.message,
      type: req.body.type || 'info',
      link: req.body.link,
      metadata: req.body.metadata,
    });

    sendSuccess(res, notification, 'Notification created successfully', 201);
  });
}

export default new NotificationController();
