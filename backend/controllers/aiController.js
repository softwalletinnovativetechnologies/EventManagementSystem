import {
  getAiAssistantResponse,
  getAiRecommendations,
  getAiFeedbackAnalytics,
  detectAiIssues,
  generateAiEventReport,
} from '../services/aiService.js';

/**
 * POST /api/ai/event-assistant & POST /api/ai/chat
 * Answers questions grounded in the event descriptions, sessions, venues, and timings.
 */
export const handleAiChat = async (req, res) => {
  try {
    const { question, eventId, history } = req.body;
    if (!question) {
      return res.status(400).json({ message: 'Question parameter is required.' });
    }

    const response = await getAiAssistantResponse({
      question,
      eventId: eventId || null,
      history: history || [],
    });

    return res.json(response);
  } catch (error) {
    console.error('AI chat error:', error);
    return res.status(500).json({ message: error.message || 'Error communicating with AI assistant' });
  }
};

/**
 * POST /api/ai/recommend-sessions & POST /api/ai/recommendations
 * Recommends relevant sessions based on attendee interests and available sessions.
 */
export const handleAiRecommendations = async (req, res) => {
  try {
    const { interests, bio } = req.body;
    const recommendations = await getAiRecommendations({
      interests: interests || [],
      bio: bio || '',
    });

    return res.json(recommendations);
  } catch (error) {
    console.error('AI recommendations error:', error);
    return res.status(500).json({ message: error.message || 'Error generating recommendations' });
  }
};

/**
 * POST /api/ai/analyze-feedback & GET /api/ai/feedback-analytics
 * Analyzes feedback for sentiment, recurring topics, and organizer summary.
 */
export const handleAiFeedbackAnalytics = async (req, res) => {
  try {
    const eventId = req.query?.eventId || req.body?.eventId;
    const analytics = await getAiFeedbackAnalytics({
      eventId: eventId ? String(eventId) : null,
    });

    return res.json(analytics);
  } catch (error) {
    console.error('AI feedback analytics error:', error);
    return res.status(500).json({ message: error.message || 'Error generating feedback analytics' });
  }
};

/**
 * POST /api/ai/detect-issues & GET /api/ai/detect-issues
 * Groups feedback into recurring issue categories with count and suggested action.
 */
export const handleAiIssueDetection = async (req, res) => {
  try {
    const eventId = req.query?.eventId || req.body?.eventId;
    const issues = await detectAiIssues({
      eventId: eventId ? String(eventId) : null,
    });

    return res.json(issues);
  } catch (error) {
    console.error('AI issue detection error:', error);
    return res.status(500).json({ message: error.message || 'Error detecting issues' });
  }
};

/**
 * POST /api/ai/generate-event-report
 * Generates an executive organizer post-event summary report.
 */
export const handleAiEventReport = async (req, res) => {
  try {
    const eventId = req.body?.eventId || req.query?.eventId;
    const report = await generateAiEventReport({
      eventId: eventId ? String(eventId) : null,
    });

    return res.json(report);
  } catch (error) {
    console.error('AI event report error:', error);
    return res.status(500).json({ message: error.message || 'Error generating AI event report' });
  }
};

export default {
  handleAiChat,
  handleAiRecommendations,
  handleAiFeedbackAnalytics,
  handleAiIssueDetection,
  handleAiEventReport,
};
