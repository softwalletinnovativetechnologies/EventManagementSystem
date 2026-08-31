import { db } from '../config/db.js';
import crypto from 'crypto';

export class EventModel {
  static async find(query = {}) {
    return db.events
      .filter(e => {
        for (const key in query) {
          if (e[key] !== query[key]) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  static async findById(id) {
    return db.events.find(e => e._id === id || e.id === id) || null;
  }

  static async findOne(query) {
    const list = await this.find(query);
    return list.length > 0 ? list[0] : null;
  }

  static async create(data) {
    const newEvent = {
      ...data,
      _id: 'event_' + crypto.randomBytes(6).toString('hex'),
      createdAt: new Date(),
    };
    db.events.push(newEvent);
    db.save();
    return newEvent;
  }

  static async findByIdAndUpdate(id, update) {
    const idx = db.events.findIndex(e => e._id === id || e.id === id);
    if (idx === -1) return null;
    db.events[idx] = { ...db.events[idx], ...update };
    db.save();
    return db.events[idx];
  }

  static async findByIdAndDelete(id) {
    const initialLen = db.events.length;
    db.events = db.events.filter(e => e._id !== id && e.id !== id);
    // Also cascade cleanup related sessions and registrations
    db.sessions = db.sessions.filter(s => s.eventId !== id);
    db.registrations = db.registrations.filter(r => r.eventId !== id);
    db.feedbacks = db.feedbacks.filter(f => f.eventId !== id);
    db.save();
    return db.events.length < initialLen;
  }

  static async countDocuments(query = {}) {
    const list = await this.find(query);
    return list.length;
  }
}

export default EventModel;
