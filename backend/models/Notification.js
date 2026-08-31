import { db } from '../config/db.js';
import crypto from 'crypto';

export class NotificationModel {
  static async find(query = {}) {
    if (!db.notifications) db.notifications = [];
    return db.notifications
      .filter(n => {
        for (const key in query) {
          if (n[key] !== query[key]) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  static async findById(id) {
    if (!db.notifications) db.notifications = [];
    return db.notifications.find(n => n._id === id || n.id === id) || null;
  }

  static async create(data) {
    if (!db.notifications) db.notifications = [];
    const newNotif = {
      ...data,
      _id: 'notif_' + crypto.randomBytes(6).toString('hex'),
      read: data.read || false,
      createdAt: new Date(),
    };
    db.notifications.push(newNotif);
    db.save();
    return newNotif;
  }

  static async findByIdAndUpdate(id, update) {
    if (!db.notifications) db.notifications = [];
    const idx = db.notifications.findIndex(n => n._id === id || n.id === id);
    if (idx === -1) return null;
    db.notifications[idx] = { ...db.notifications[idx], ...update };
    db.save();
    return db.notifications[idx];
  }

  static async markAllAsRead(recipientId) {
    if (!db.notifications) db.notifications = [];
    db.notifications.forEach(n => {
      if (!recipientId || n.recipientId === recipientId) {
        n.read = true;
      }
    });
    db.save();
    return true;
  }

  static async countDocuments(query = {}) {
    const list = await this.find(query);
    return list.length;
  }
}

export default NotificationModel;
