import { db } from '../config/db.js';
import crypto from 'crypto';

export class AttendanceModel {
  static async find(query = {}) {
    return db.attendance
      .filter(a => {
        for (const key in query) {
          if (a[key] !== query[key]) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.checkedInAt).getTime() - new Date(a.checkedInAt).getTime());
  }

  static async findById(id) {
    return db.attendance.find(a => a._id === id || a.id === id) || null;
  }

  static async findOne(query) {
    const list = await this.find(query);
    return list.length > 0 ? list[0] : null;
  }

  static async create(data) {
    const newAtt = {
      ...data,
      _id: 'att_' + crypto.randomBytes(6).toString('hex'),
      checkedInAt: new Date(),
    };
    db.attendance.push(newAtt);
    db.save();
    return newAtt;
  }

  static async countDocuments(query = {}) {
    const list = await this.find(query);
    return list.length;
  }
}

export default AttendanceModel;
