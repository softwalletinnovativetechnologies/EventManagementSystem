import express from 'express';
import {
  checkInAttendee,
  getEventAttendance,
  getAttendanceStats,
} from '../controllers/attendanceController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Real-time attendance check-in & gate verification (Page 3 API: POST /api/attendance/check-in)
router.post('/check-in', protect, authorize('Admin'), checkInAttendee);

// Event attendance roster (Page 3 API: GET /api/attendance/event/:id)
router.get('/event/:id', protect, authorize('Admin', 'Speaker'), getEventAttendance);

// Real-time attendance monitoring & gate telemetry
router.get('/stats', protect, authorize('Admin'), getAttendanceStats);

export default router;
