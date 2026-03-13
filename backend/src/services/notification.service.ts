import Notification from '../models/Notification.model';
import User from '../models/User.model';
import mongoose from 'mongoose';

interface CreateNotificationParams {
  userId: string | mongoose.Types.ObjectId;
  title: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error';
  link?: string;
  metadata?: any;
}

interface BulkNotificationParams {
  userIds: (string | mongoose.Types.ObjectId)[];
  title: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error';
  link?: string;
  metadata?: any;
}

class NotificationService {
  /**
   * Create a notification for a single user
   */
  async createNotification(params: CreateNotificationParams) {
    return await Notification.create({
      userId: params.userId,
      title: params.title,
      message: params.message,
      type: params.type || 'info',
      link: params.link,
      metadata: params.metadata,
    });
  }

  /**
   * Create notifications for multiple users
   */
  async createBulkNotifications(params: BulkNotificationParams) {
    const notifications = params.userIds.map(userId => ({
      userId,
      title: params.title,
      message: params.message,
      type: params.type || 'info',
      link: params.link,
      metadata: params.metadata,
    }));

    return await Notification.insertMany(notifications);
  }

  /**
   * Notify all admins
   */
  async notifyAllAdmins(title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info', link?: string) {
    const admins = await User.find({ role: 'admin' }).select('_id');
    const adminIds = admins.map(admin => admin._id);

    if (adminIds.length > 0) {
      return await this.createBulkNotifications({
        userIds: adminIds,
        title,
        message,
        type,
        link,
      });
    }

    return [];
  }

  /**
   * Notify specific user about admission status
   */
  async notifyAdmissionUpdate(userId: string, status: string, applicantName: string) {
    const statusMessages = {
      accepted: {
        title: '🎉 Admission Accepted!',
        message: `Congratulations! Application for ${applicantName} has been accepted.`,
        type: 'success' as const,
      },
      rejected: {
        title: 'Admission Update',
        message: `Application for ${applicantName} has been reviewed.`,
        type: 'info' as const,
      },
      waitlisted: {
        title: 'Application Waitlisted',
        message: `Application for ${applicantName} has been added to the waitlist.`,
        type: 'warning' as const,
      },
    };

    const config = statusMessages[status as keyof typeof statusMessages];
    if (config) {
      return await this.createNotification({
        userId,
        title: config.title,
        message: config.message,
        type: config.type,
        link: '/admin/admissions',
        metadata: { entityType: 'admission', status },
      });
    }
    return null;
  }

  /**
   * Notify when new notice is published
   */
  async notifyNewNotice(title: string, priority: string) {
    return await this.notifyAllAdmins(
      priority === 'urgent' ? '🚨 Urgent Notice Published' : '📢 New Notice Published',
      `A new ${priority} notice has been published: ${title}`,
      priority === 'urgent' ? 'warning' : 'info',
      `/admin/notices`
    );
  }

  /**
   * Notify when new contact message received
   */
  async notifyNewContactMessage(name: string, subject: string) {
    return await this.notifyAllAdmins(
      '📧 New Contact Message',
      `New message from ${name} regarding: ${subject}`,
      'info',
      '/admin/contacts'
    );
  }

  /**
   * Notify when fee payment is received
   */
  async notifyFeePayment(userId: string, studentName: string, amount: number, feeType: string) {
    return await this.createNotification({
      userId,
      title: '💰 Fee Payment Received',
      message: `Payment of Rs. ${amount} received for ${studentName} (${feeType})`,
      type: 'success',
      link: '/admin/fees',
      metadata: { entityType: 'fee', studentName, amount, feeType },
    });
  }

  /**
   * Notify when results are published
   */
  async notifyResultsPublished(examType: string, className: string) {
    return await this.notifyAllAdmins(
      '📊 Results Published',
      `${examType} results for Class ${className} have been published`,
      'success',
      '/admin/results'
    );
  }

  /**
   * Notify about low attendance
   */
  async notifyLowAttendance(userId: string, studentName: string, attendancePercentage: number) {
    return await this.createNotification({
      userId,
      title: '⚠️ Low Attendance Alert',
      message: `${studentName} has ${attendancePercentage}% attendance. Immediate attention required.`,
      type: 'warning',
      link: '/admin/attendance',
      metadata: { entityType: 'attendance', studentName, attendancePercentage },
    });
  }

  /**
   * Clean up old read notifications (called periodically)
   */
  async cleanupOldNotifications(daysOld: number = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await Notification.deleteMany({
      read: true,
      updatedAt: { $lt: cutoffDate },
    });

    return result.deletedCount;
  }
}

export default new NotificationService();
