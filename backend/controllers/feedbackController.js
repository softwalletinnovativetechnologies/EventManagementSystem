import { FeedbackModel } from '../models/Feedback.js';
import { EventModel } from '../models/Event.js';
import { SessionModel } from '../models/Session.js';
import { UserModel } from '../models/User.js';

/**
 * ============================================================================
 * FEEDBACK CONTROLLER
 * ============================================================================
 * Handles attendee post-session reviews, star ratings (1-5), and sentiment
 * classification for session quality scoring and organizer insights.
 */

/**
 * POST /api/feedback
 * Submits an attendee review for a specific session or overall event experience.
 * Access: Authenticated Attendee
 */
export const submitFeedback = async (req, res) => {
  try {
    const { eventId, sessionId, rating, comment, category } = req.body;
    const attendeeId = req.user?._id;

    // 1. Validation
    if (!eventId || !rating) {
      return res.status(400).json({ message: 'Event ID and rating (1-5) are required.' });
    }

    if (!attendeeId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const numRating = Number(rating);
    if (numRating < 1 || numRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    // 2. Classify sentiment based on star rating
    let sentiment = 'Neutral';
    if (numRating >= 4) sentiment = 'Positive';
    else if (numRating <= 2) sentiment = 'Negative';

    // 3. Save feedback record to database
    const feedback = await FeedbackModel.create({
      eventId,
      sessionId: sessionId || undefined,
      attendeeId,
      rating: numRating,
      comment: comment?.trim() || '',
      category: category || 'General',
      sentiment,
    });

    return res.status(201).json({
      message: 'Thank you for your feedback! Your review helps improve future summit sessions.',
      feedback,
    });
  } catch (error) {
    console.error('Error submitting feedback:', error);
    return res.status(500).json({ message: error.message || 'Error submitting feedback.' });
  }
};

/**
 * GET /api/feedback/event/:eventId
 * Retrieves all attendee feedback records for an event.
 * Access: Authenticated User / Admin
 */
export const getEventFeedback = async (req, res) => {
  try {
    const { eventId } = req.params;
    const feedbacks = await FeedbackModel.find({ eventId });
    const allUsers = await UserModel.find();
    const allSessions = await SessionModel.find();

    // Enrich feedback with attendee name and session title
    const enriched = feedbacks.map(f => {
      const user = allUsers.find(u => u._id === f.attendeeId || u.id === f.attendeeId);
      const session = allSessions.find(s => s._id === f.sessionId || s.id === f.sessionId);
      return {
        ...f,
        attendeeName: user?.name || 'Attendee',
        sessionTitle: session?.title || 'General Event Experience',
      };
    });

    return res.json({ feedbacks: enriched });
  } catch (error) {
    console.error('Error fetching event feedback:', error);
    return res.status(500).json({ message: error.message || 'Error fetching feedback' });
  }
};

export default { submitFeedback, getEventFeedback };
