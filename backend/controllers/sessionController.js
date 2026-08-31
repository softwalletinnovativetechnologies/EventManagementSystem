import { SessionModel } from '../models/Session.js';
import { EventModel } from '../models/Event.js';
import { UserModel } from '../models/User.js';

/**
 * ============================================================================
 * SESSION CONTROLLER
 * ============================================================================
 * Handles agenda scheduling, faculty speaker keynote assignment, slide resource
 * distribution, and speaker workshop management.
 */

/**
 * GET /api/sessions/event/:eventId
 * Retrieves all sessions for a specific event with assigned speaker faculty data.
 * Access: Public
 */
export const getSessionsByEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const sessions = await SessionModel.find({ eventId });
    const allSpeakers = await UserModel.find({ role: 'Speaker' });

    // 1. Enrich each session with speaker profile details
    const enriched = sessions.map(s => {
      const sp = allSpeakers.find(u => u._id === s.speakerId || u.id === s.speakerId);
      return {
        ...s,
        speaker: sp ? {
          _id: sp._id,
          id: sp._id,
          name: sp.name,
          email: sp.email,
          profile: sp.profile || {},
        } : null,
      };
    });

    return res.json({ sessions: enriched });
  } catch (error) {
    console.error('Error fetching sessions by event:', error);
    return res.status(500).json({ message: error.message || 'Error fetching sessions' });
  }
};

/**
 * POST /api/sessions
 * Creates a new keynote/workshop session in an event and assigns an approved speaker.
 * Access: Admin only
 */
export const createSession = async (req, res) => {
  try {
    const { eventId, title, speakerId, date, startTime, endTime, room, description, resources } = req.body;

    // 1. Input validation
    if (!eventId || !title || !speakerId || !startTime || !endTime || !room) {
      return res.status(400).json({ message: 'Missing required session parameters (eventId, title, speakerId, startTime, endTime, room).' });
    }

    // 2. Verify event exists
    const event = await EventModel.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event does not exist.' });
    }

    // 3. Verify speaker exists and is approved
    const speaker = await UserModel.findById(speakerId);
    if (!speaker || speaker.role !== 'Speaker') {
      return res.status(400).json({ message: 'Assigned speaker must be a registered and approved Speaker.' });
    }

    // 4. Create session in database
    const session = await SessionModel.create({
      eventId,
      title: title.trim(),
      speakerId,
      date: date || event.date,
      startTime: startTime.trim(),
      endTime: endTime.trim(),
      room: room.trim(),
      description: description?.trim() || '',
      resources: resources || [],
    });

    return res.status(201).json({
      message: 'Session created and assigned successfully!',
      session,
    });
  } catch (error) {
    console.error('Error creating session:', error);
    return res.status(500).json({ message: error.message || 'Error creating session' });
  }
};

/**
 * GET /api/sessions/speaker/me
 * Retrieves all sessions assigned to the logged-in speaker.
 * Access: Authenticated Speaker
 */
export const getSpeakerSessions = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'Speaker') {
      return res.status(403).json({ message: 'Speaker access only' });
    }

    const sessions = await SessionModel.find({ speakerId: req.user._id });
    const allEvents = await EventModel.find();

    // Attach event metadata to each session
    const enriched = sessions.map(s => {
      const event = allEvents.find(e => e._id === s.eventId || e.id === s.eventId);
      return {
        ...s,
        event: event ? {
          _id: event._id,
          title: event.title,
          venue: event.venue,
          date: event.date,
          banner: event.banner,
        } : null,
      };
    });

    return res.json({ sessions: enriched });
  } catch (error) {
    console.error('Error fetching speaker sessions:', error);
    return res.status(500).json({ message: error.message || 'Error fetching speaker sessions' });
  }
};

/**
 * PUT /api/sessions/:id/resources
 * Updates presentation slide links, code repositories, and session descriptions.
 * Access: Assigned Speaker or Admin
 */
export const updateSessionResources = async (req, res) => {
  try {
    const { id } = req.params;
    const { resources, description, title, room } = req.body;

    const session = await SessionModel.findById(id);
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Check ownership if user is a speaker
    if (req.user?.role === 'Speaker' && session.speakerId !== req.user._id) {
      return res.status(403).json({ message: 'You can only manage resources for your own sessions.' });
    }

    const updated = await SessionModel.findByIdAndUpdate(id, {
      ...(resources && { resources }),
      ...(description && { description }),
      ...(title && { title }),
      ...(room && { room }),
    });

    return res.json({
      message: 'Session resources updated successfully!',
      session: updated,
    });
  } catch (error) {
    console.error('Error updating session resources:', error);
    return res.status(500).json({ message: error.message || 'Error updating session' });
  }
};

/**
 * DELETE /api/sessions/:id
 * Removes a session from the agenda schedule.
 * Access: Admin only
 */
export const deleteSession = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await SessionModel.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Session not found.' });
    }

    return res.json({ message: 'Session deleted successfully.' });
  } catch (error) {
    console.error('Error deleting session:', error);
    return res.status(500).json({ message: error.message || 'Error deleting session.' });
  }
};

export default { getSessionsByEvent, createSession, getSpeakerSessions, updateSessionResources, deleteSession };
