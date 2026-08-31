import { db } from '../config/db.js';
import crypto from 'crypto';

export class SessionModel {
  static async find(query = {}) {
    return db.sessions
      .filter(s => {
        for (const key in query) {
          if (s[key] !== query[key]) return false;
        }
        return true;
      })
      .sort((a, b) => (a.startTime > b.startTime ? 1 : -1));
  }

  static async findById(id) {
    return db.sessions.find(s => s._id === id || s.id === id) || null;
  }

  static async findOne(query) {
    const list = await this.find(query);
    return list.length > 0 ? list[0] : null;
  }

  static async create(data) {
    const newSession = {
      ...data,
      _id: 'session_' + crypto.randomBytes(6).toString('hex'),
      resources: data.resources || [],
      createdAt: new Date(),
    };
    db.sessions.push(newSession);
    db.save();
    return newSession;
  }

  static async findByIdAndUpdate(id, update) {
    const idx = db.sessions.findIndex(s => s._id === id || s.id === id);
    if (idx === -1) return null;
    db.sessions[idx] = { ...db.sessions[idx], ...update };
    db.save();
    return db.sessions[idx];
  }

  static async findByIdAndDelete(id) {
    const initialLen = db.sessions.length;
    db.sessions = db.sessions.filter(s => s._id !== id && s.id !== id);
    db.save();
    return db.sessions.length < initialLen;
  }

  static async countDocuments(query = {}) {
    const list = await this.find(query);
    return list.length;
  }
}

export default SessionModel;
