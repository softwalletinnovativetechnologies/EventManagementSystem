import express from 'express';
import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} from '../controllers/eventController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Publicly viewable events (or filtered)
router.get('/', getEvents);
router.get('/:id', getEventById);

// Admin-only event mutations
router.post('/', protect, authorize('Admin'), createEvent);
router.put('/:id', protect, authorize('Admin'), updateEvent);
router.delete('/:id', protect, authorize('Admin'), deleteEvent);

export default router;
