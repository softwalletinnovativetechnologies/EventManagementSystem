import { NotificationModel } from '../models/Notification.js';

export const getMyNotifications = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const notifications = await NotificationModel.find({ recipientId: userId });
    return res.json({ notifications });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return res.status(500).json({ message: error.message || 'Error fetching notifications' });
  }
};

export const markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await NotificationModel.findByIdAndUpdate(id, { read: true });
    return res.json({ message: 'Notification marked as read.', notification: updated });
  } catch (error) {
    console.error('Error updating notification:', error);
    return res.status(500).json({ message: error.message || 'Error updating notification' });
  }
};

export const markAllNotificationsAsRead = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    await NotificationModel.markAllAsRead(userId);
    return res.json({ message: 'All notifications marked as read.' });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    return res.status(500).json({ message: error.message || 'Error marking all notifications as read' });
  }
};

export const createNotification = async (req, res) => {
  try {
    const { recipientId, type, message } = req.body;
    if (!recipientId || !message) {
      return res.status(400).json({ message: 'Recipient and message are required.' });
    }
    const notif = await NotificationModel.create({
      recipientId,
      type: type || 'general',
      message,
      read: false,
    });
    return res.status(201).json({ notification: notif });
  } catch (error) {
    console.error('Error creating notification:', error);
    return res.status(500).json({ message: error.message || 'Error creating notification' });
  }
};

export default {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  createNotification,
};
