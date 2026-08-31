import { db } from '../config/db.js';
import crypto from 'crypto';

export class RegistrationModel {
  static async find(query = {}) {
    return db.registrations
      .filter(r => {
        for (const key in query) {
          if (r[key] !== query[key]) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  static async findById(id) {
    return db.registrations.find(r => r._id === id || r.id === id) || null;
  }

  static async findOne(query) {
    const list = await this.find(query);
    return list.length > 0 ? list[0] : null;
  }

  static async create(data) {
    const newReg = {
      ...data,
      _id: 'reg_' + crypto.randomBytes(6).toString('hex'),
      createdAt: new Date(),
    };
    db.registrations.push(newReg);
    db.save();
    return newReg;
  }

  static async findByIdAndUpdate(id, update) {
    const idx = db.registrations.findIndex(r => r._id === id || r.id === id);
    if (idx === -1) return null;
    db.registrations[idx] = { ...db.registrations[idx], ...update };
    db.save();
    return db.registrations[idx];
  }

  static async countDocuments(query = {}) {
    const list = await this.find(query);
    return list.length;
  }
}

export default RegistrationModel;
