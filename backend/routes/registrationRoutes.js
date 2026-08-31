import express from 'express';
import {
  registerForEvent,
  getMyRegistrations,
  verifyAndCheckInPass,
  getSessionAttendees,
  getAllRegistrations,
  updateRegistrationStatus,
} from '../controllers/registrationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Attendee self-registration & pass retrieval
router.post('/register', protect, registerForEvent);
router.get('/my-passes', protect, getMyRegistrations);

// Admin live gate QR check-in & verification
router.post('/verify-checkin', protect, authorize('Admin'), verifyAndCheckInPass);

// Admin all registrations & approval workflow
router.get('/all', protect, authorize('Admin'), getAllRegistrations);
router.get('/requests', protect, authorize('Admin'), getAllRegistrations);
router.put('/:id/status', protect, authorize('Admin'), updateRegistrationStatus);
router.put('/requests/:id/status', protect, authorize('Admin'), updateRegistrationStatus);

// Speaker session attendee list
router.get('/session/:sessionId/attendees', protect, authorize('Speaker', 'Admin'), getSessionAttendees);

export default router;
