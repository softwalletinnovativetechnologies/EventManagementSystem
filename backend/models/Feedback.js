import { db } from '../config/db.js';
import crypto from 'crypto';

export class FeedbackModel {
  static async find(query = {}) {
    return db.feedbacks
      .filter(f => {
        for (const key in query) {
          if (f[key] !== query[key]) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  static async findById(id) {
    return db.feedbacks.find(f => f._id === id || f.id === id) || null;
  }

  static async findOne(query) {
    const list = await this.find(query);
    return list.length > 0 ? list[0] : null;
  }

  static async create(data) {
    const newFeedback = {
      ...data,
      _id: 'fb_' + crypto.randomBytes(6).toString('hex'),
      createdAt: new Date(),
    };
    db.feedbacks.push(newFeedback);
    db.save();
    return newFeedback;
  }

  static async countDocuments(query = {}) {
    const list = await this.find(query);
    return list.length;
  }
}

export default FeedbackModel;
