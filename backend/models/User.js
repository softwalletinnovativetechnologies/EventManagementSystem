import { db } from '../config/db.js';
import crypto from 'crypto';

export class UserModel {
  static async find(query = {}) {
    return db.users.filter(u => {
      for (const key in query) {
        if (u[key] !== query[key]) return false;
      }
      return true;
    });
  }

  static async findById(id) {
    return db.users.find(u => u._id === id || u.id === id) || null;
  }

  static async findOne(query) {
    const list = await this.find(query);
    return list.length > 0 ? list[0] : null;
  }

  static async create(data) {
    const newUser = {
      ...data,
      _id: 'user_' + crypto.randomBytes(6).toString('hex'),
      createdAt: new Date(),
    };
    db.users.push(newUser);
    db.save();
    return newUser;
  }

  static async findByIdAndUpdate(id, update) {
    const idx = db.users.findIndex(u => u._id === id || u.id === id);
    if (idx === -1) return null;
    db.users[idx] = { ...db.users[idx], ...update };
    db.save();
    return db.users[idx];
  }

  static async countDocuments(query = {}) {
    const list = await this.find(query);
    return list.length;
  }
}

export default UserModel;
