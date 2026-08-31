import express from 'express';
import {
  handleAiChat,
  handleAiRecommendations,
  handleAiFeedbackAnalytics,
  handleAiIssueDetection,
  handleAiEventReport,
} from '../controllers/aiController.js';

const router = express.Router();

// 5.1 AI Event Assistant (Page 3 API: POST /api/ai/event-assistant & POST /api/ai/chat)
router.post('/event-assistant', handleAiChat);
router.post('/chat', handleAiChat);

// 5.2 AI Session Recommendations (Page 3 API: POST /api/ai/recommend-sessions & POST /api/ai/recommendations)
router.post('/recommend-sessions', handleAiRecommendations);
router.post('/recommendations', handleAiRecommendations);

// 5.3 AI Feedback Analyzer (Page 3 API: POST /api/ai/analyze-feedback & GET /api/ai/feedback-analytics)
router.post('/analyze-feedback', handleAiFeedbackAnalytics);
router.get('/feedback-analytics', handleAiFeedbackAnalytics);

// 5.4 AI Issue Detection (Page 3 API: POST /api/ai/detect-issues & GET /api/ai/detect-issues)
router.post('/detect-issues', handleAiIssueDetection);
router.get('/detect-issues', handleAiIssueDetection);

// 5.5 AI Event Report (Page 2 & 4 Preferred Bonus Feature)
router.post('/generate-event-report', handleAiEventReport);
router.get('/generate-event-report', handleAiEventReport);

export default router;
