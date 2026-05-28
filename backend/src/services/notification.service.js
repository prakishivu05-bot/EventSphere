import Notification from '../models/notification.model.js';

export class NotificationService {
  static async createNotification(data) {
    return await Notification.create(data);
  }

  static async getUserNotifications(userId) {
    return await Notification.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });
  }

  static async markAsRead(id) {
    const notification = await Notification.findByPk(id);
    if (!notification) return null;
    return await notification.update({ isRead: true });
  }

  static async markAllAsRead(userId) {
    return await Notification.update(
      { isRead: true },
      { where: { userId, isRead: false } }
    );
  }
}

export default NotificationService;
