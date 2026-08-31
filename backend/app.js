import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import sessionRoutes from './routes/sessionRoutes.js';
import registrationRoutes from './routes/registrationRoutes.js';
import speakerRoutes from './routes/speakerRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import { db } from './config/db.js';

export function createBackendApp() {
  const app = express();

  // If database is completely empty on fresh startup, seed sample summits and users
  if (db.events.length === 0 && db.users.length === 0) {
    console.log('[DATABASE] Initializing default summits and demo accounts...');
    db.seedInitialData();
  }

  // Enable CORS for local laptop development & external origins
  app.use(cors({
    origin: '*',
    credentials: true,
  }));

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // API Routes (Matching Section 8 REST APIs)
  app.use('/api/auth', authRoutes);
  app.use('/api/events', eventRoutes);
  app.use('/api/sessions', sessionRoutes);
  app.use('/api/registrations', registrationRoutes);
  app.use('/api/speakers', speakerRoutes);
  app.use('/api/attendance', attendanceRoutes);
  app.use('/api/feedback', feedbackRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/notifications', notificationRoutes);

  // Health and quick DB summary endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'online',
      platform: 'EventPulse AI Platform (JavaScript)',
      version: '3.0.0',
      geminiConfigured: !!process.env.GEMINI_API_KEY,
      counts: {
        users: db.users.length,
        events: db.events.length,
        sessions: db.sessions.length,
        registrations: db.registrations.length,
        attendance: db.attendance.length,
        feedbacks: db.feedbacks.length,
        notifications: db.notifications ? db.notifications.length : 0,
      },
    });
  });

  // DB Seed Load & Reset endpoints for testing
  app.post('/api/seed/load', (req, res) => {
    db.seedInitialData();
    res.json({
      message: 'Sample summit data loaded successfully with demo accounts, agendas, and QR passes.',
      counts: {
        events: db.events.length,
        sessions: db.sessions.length,
        users: db.users.length,
      },
    });
  });

  app.post('/api/seed/reset', (req, res) => {
    db.seedInitialData();
    res.json({ message: 'Database reset to initial demo state successfully.' });
  });

  return app;
}

export default createBackendApp;
