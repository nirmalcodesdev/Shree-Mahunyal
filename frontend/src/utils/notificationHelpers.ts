import { AppDispatch } from '@/store';
import { fetchUnreadCount } from '@/store/slices/notificationsSlice';
import notificationService from './notificationService';

/**
 * Helper functions to trigger notifications for various system events
 */

export const notificationHelpers = {
  /**
   * Trigger notification when admission status is updated
   */
  onAdmissionStatusUpdate: async (
    dispatch: AppDispatch,
    status: string,
    applicantName: string
  ) => {
    // Backend will create notification via service
    // Just refresh the count
    setTimeout(() => {
      dispatch(fetchUnreadCount());
    }, 1000);
  },

  /**
   * Trigger notification when new notice is published
   */
  onNoticePublished: async (
    dispatch: AppDispatch,
    title: string,
    priority: string
  ) => {
    setTimeout(() => {
      dispatch(fetchUnreadCount());
    }, 1000);
  },

  /**
   * Trigger notification when contact message is received
   */
  onContactMessageReceived: async (
    dispatch: AppDispatch,
    name: string,
    subject: string
  ) => {
    setTimeout(() => {
      dispatch(fetchUnreadCount());
    }, 1000);
  },

  /**
   * Trigger notification when fee payment is received
   */
  onFeePaymentReceived: async (
    dispatch: AppDispatch,
    studentName: string,
    amount: number
  ) => {
    setTimeout(() => {
      dispatch(fetchUnreadCount());
    }, 1000);
  },

  /**
   * Trigger notification when results are published
   */
  onResultsPublished: async (
    dispatch: AppDispatch,
    examType: string,
    className: string
  ) => {
    setTimeout(() => {
      dispatch(fetchUnreadCount());
    }, 1000);
  },

  /**
   * Generic refresh notification count
   */
  refreshNotifications: (dispatch: AppDispatch) => {
    dispatch(fetchUnreadCount());
  },
};

export default notificationHelpers;
