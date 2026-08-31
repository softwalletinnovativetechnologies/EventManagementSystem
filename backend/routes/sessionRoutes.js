import express from 'express';
import {
  getSessionsByEvent,
  createSession,
  getSpeakerSessions,
  updateSessionResources,
  deleteSession,
} from '../controllers/sessionController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/event/:eventId', getSessionsByEvent);
router.get('/my-sessions', protect, authorize('Speaker'), getSpeakerSessions);
router.post('/', protect, authorize('Admin'), createSession);
router.put('/:id', protect, authorize('Admin', 'Speaker'), updateSessionResources);
router.delete('/:id', protect, authorize('Admin'), deleteSession);

export default router;
