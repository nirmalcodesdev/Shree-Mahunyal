import api from './api';

/**
 * Service to interact with notification backend APIs
 */
class NotificationService {
  /**
   * Get all notifications with optional filters
   */
  async getNotifications(params?: { page?: number; limit?: number; read?: boolean }) {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.read !== undefined) queryParams.append('read', params.read.toString());

    const response = await api.get(`/notifications?${queryParams.toString()}`);
    return response.data;
  }

  /**
   * Get unread notification count
   */
  async getUnreadCount() {
    const response = await api.get('/notifications/unread-count');
    return response.data.data.count;
  }

  /**
   * Mark notification as read
   */
  async markAsRead(id: string) {
    const response = await api.put(`/notifications/${id}/read`);
    return response.data.data;
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead() {
    const response = await api.put('/notifications/mark-all-read');
    return response.data.data;
  }

  /**
   * Delete a notification
   */
  async deleteNotification(id: string) {
    await api.delete(`/notifications/${id}`);
  }

  /**
   * Clear all read notifications
   */
  async clearReadNotifications() {
    const response = await api.delete('/notifications/clear-read');
    return response.data.data.deletedCount;
  }

  /**
   * Create a notification (typically for admin/testing)
   */
  async createNotification(data: {
    title: string;
    message: string;
    type?: 'info' | 'success' | 'warning' | 'error';
    link?: string;
  }) {
    const response = await api.post('/notifications', data);
    return response.data.data;
  }
}

export default new NotificationService();
