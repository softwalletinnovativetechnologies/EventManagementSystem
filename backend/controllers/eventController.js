import { EventModel } from '../models/Event.js';
import { SessionModel } from '../models/Session.js';
import { UserModel } from '../models/User.js';
import { RegistrationModel } from '../models/Registration.js';
import { AttendanceModel } from '../models/Attendance.js';

/**
 * ============================================================================
 * EVENT CONTROLLER
 * ============================================================================
 * Handles conference and summit discovery, category filtering, search queries,
 * capacity management, and full multi-Admin event lifecycle operations (CRUD).
 */

/**
 * GET /api/events
 * Retrieves all published events with category filters, keyword search, and live registration counts.
 * Access: Public (Available without logging in)
 */
export const getEvents = async (req, res) => {
  try {
    const { category, search } = req.query;
    let events = await EventModel.find();
    const allUsers = await UserModel.find();

    // 1. Filter by category if specified (e.g. Artificial Intelligence, Cloud, Security)
    if (category && category !== 'All') {
      events = events.filter(e => e.category?.toLowerCase() === category.toLowerCase());
    }

    // 2. Keyword search matching title, description, or venue location
    if (search) {
      const s = search.toLowerCase();
      events = events.filter(e =>
        e.title?.toLowerCase().includes(s) ||
        e.description?.toLowerCase().includes(s) ||
        e.venue?.toLowerCase().includes(s)
      );
    }

    // 3. Attach live registration count and organizer information to each event
    const allRegs = await RegistrationModel.find();
    const enriched = events.map(e => {
      const creator = allUsers.find(u => u._id === e.createdBy || u.id === e.createdBy);
      return {
        ...e,
        creatorName: creator ? creator.name : 'Event Organizer',
        creatorEmail: creator ? creator.email : '',
        registeredCount: allRegs.filter(r => r.eventId === e._id || r.eventId === e.id).length,
      };
    });

    return res.json({ events: enriched });
  } catch (error) {
    console.error('Error fetching events:', error);
    return res.status(500).json({ message: error.message || 'Error fetching events' });
  }
};

/**
 * GET /api/events/:id
 * Retrieves full details for a specific event including scheduled sessions, speakers, and seat capacity.
 * Access: Public
 */
export const getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await EventModel.findById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    // 1. Fetch agenda sessions, speakers, and attendance for this event
    const sessions = await SessionModel.find({ eventId: id });
    const allSpeakers = await UserModel.find({ role: 'Speaker' });
    const allUsers = await UserModel.find();
    const registrations = await RegistrationModel.find({ eventId: id });
    const attendance = await AttendanceModel.find({ eventId: id });

    const creator = allUsers.find(u => u._id === event.createdBy || u.id === event.createdBy);

    // 2. Enrich sessions with assigned faculty speaker profile
    const enrichedSessions = sessions.map(s => {
      const speaker = allSpeakers.find(sp => sp._id === s.speakerId || sp.id === s.speakerId);
      return {
        ...s,
        speaker: speaker ? {
          _id: speaker._id,
          id: speaker._id,
          name: speaker.name,
          email: speaker.email,
          profile: speaker.profile || {},
        } : null,
      };
    });

    return res.json({
      event: {
        ...event,
        creatorName: creator ? creator.name : 'Event Organizer',
        registeredCount: registrations.length,
        checkedInCount: attendance.length,
      },
      sessions: enrichedSessions,
    });
  } catch (error) {
    console.error('Error fetching event by ID:', error);
    return res.status(500).json({ message: error.message || 'Error fetching event details' });
  }
};

/**
 * POST /api/events
 * Creates and publishes a new conference or summit by any registered Admin.
 * Access: Admin only
 */
export const createEvent = async (req, res) => {
  try {
    const { title, description, venue, date, time, category, capacity, banner } = req.body;

    // 1. Validation
    if (!title || !description || !venue || !date || !time) {
      return res.status(400).json({ message: 'Please provide all required event details (title, description, venue, date, time).' });
    }

    // 2. Create event record in database
    const newEvent = await EventModel.create({
      title: title.trim(),
      description: description.trim(),
      venue: venue.trim(),
      date,
      time,
      category: category || 'Technology',
      capacity: Number(capacity) || 500,
      banner: banner || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80',
      createdBy: req.user?._id || 'admin',
      status: 'Published',
    });

    return res.status(201).json({
      message: 'Event created and published successfully!',
      event: newEvent,
    });
  } catch (error) {
    console.error('Error creating event:', error);
    return res.status(500).json({ message: error.message || 'Error creating event.' });
  }
};

/**
 * PUT /api/events/:id
 * Updates event details, venue, dates, or seat capacity.
 * Access: Admin only
 */
export const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const updated = await EventModel.findByIdAndUpdate(id, updateData);
    if (!updated) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    return res.json({
      message: 'Event updated successfully!',
      event: updated,
    });
  } catch (error) {
    console.error('Error updating event:', error);
    return res.status(500).json({ message: error.message || 'Error updating event.' });
  }
};

/**
 * DELETE /api/events/:id
 * Removes an event from the database.
 * Access: Admin only
 */
export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await EventModel.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    return res.json({ message: 'Event deleted successfully.' });
  } catch (error) {
    console.error('Error deleting event:', error);
    return res.status(500).json({ message: error.message || 'Error deleting event.' });
  }
};

export default { getEvents, getEventById, createEvent, updateEvent, deleteEvent };
