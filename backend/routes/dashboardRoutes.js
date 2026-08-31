import express from 'express';
import { getDashboardStats, getDashboardAnalytics } from '../controllers/dashboardController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Dashboard Stats & Analytics (Open to admins and organizers, or public for platform metrics)
router.get('/stats', getDashboardStats);
router.get('/analytics', getDashboardAnalytics);

export default router;
