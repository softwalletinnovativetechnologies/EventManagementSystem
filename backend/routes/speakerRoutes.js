import express from 'express';
import {
  getSpeakerRequests,
  updateSpeakerStatus,
  getApprovedSpeakers,
} from '../controllers/speakerController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

/**
 * ============================================================================
 * SPEAKER ROUTES (/api/speakers)
 * ============================================================================
 * Defines public and protected endpoints for speaker faculty browsing,
 * admin review workflows, and status approvals with SMTP notifications.
 */

const router = express.Router();

// 1. Public speaker directory (shows only approved faculty speakers)
router.get('/approved', getApprovedSpeakers);

// 2. Admin speaker application review hub (fetches pending, approved, rejected candidates)
router.get('/requests', protect, authorize('Admin'), getSpeakerRequests);

// 3. Admin speaker status modification (Approve / Reject with SMTP email dispatch)
router.put('/requests/:id/status', protect, authorize('Admin'), updateSpeakerStatus);
router.put('/:id/status', protect, authorize('Admin'), updateSpeakerStatus);

export default router;
