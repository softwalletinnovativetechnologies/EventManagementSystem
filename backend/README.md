# EventPulse AI - Backend Architecture & API Documentation

EventPulse AI's backend is a robust RESTful API built on **Node.js**, **Express**, **Nodemailer (SMTP)**, **JWT Authentication**, and the **Google GenAI SDK (@google/genai)**.

---

## 📁 Directory Structure

```text
backend/
├── config/
│   └── db.js                       # Schema-compliant database store (clean on startup)
├── controllers/
│   ├── authController.js           # Registration, bcrypt login, JWT issuing, profiles
│   ├── eventController.js          # Conference CRUD, category filters & capacity tracking
│   ├── sessionController.js        # Agenda scheduling, room allocation, slides
│   ├── speakerController.js        # Speaker applications, Admin approval & SMTP email dispatch
│   ├── registrationController.js   # Attendee bookings, QR code generation & SMTP email dispatch
│   ├── attendanceController.js     # Live gate check-in verification & turnout statistics
│   ├── feedbackController.js       # Star ratings, reviews & sentiment aggregation
│   └── aiController.js             # Grounded Gemini AI concierge & attendee recommendations
├── middleware/
│   └── authMiddleware.js           # JWT verification & role-based access control (RBAC)
├── models/
│   ├── User.js                     # User schema (Attendee, Speaker, Admin)
│   ├── Event.js                    # Event schema
│   ├── Session.js                  # Keynote & workshop session schema
│   ├── Registration.js             # Attendee registration pass schema with QR payload
│   ├── Attendance.js               # Gate entry check-in log schema
│   └── Feedback.js                 # Session review & rating schema
├── routes/
│   ├── authRoutes.js               # /api/auth
│   ├── eventRoutes.js              # /api/events
│   ├── sessionRoutes.js            # /api/sessions
│   ├── speakerRoutes.js            # /api/speakers
│   ├── registrationRoutes.js       # /api/registrations
│   ├── attendanceRoutes.js         # /api/attendance
│   ├── feedbackRoutes.js           # /api/feedback
│   └── aiRoutes.js                 # /api/ai
├── services/
│   └── emailService.js             # Nodemailer SMTP transport & automated HTML templates
├── .env.example                    # Environment variable template including SMTP configuration
└── README.md                       # Backend documentation
```

---

## 📧 Automated SMTP Email Notification System

When an Administrator reviews and approves or declines an application, `emailService.js` automatically sends an email to the user's registered email address:

1. **Attendee Registration Approved (`sendAttendeeApprovalEmail`)**:
   - Sends confirmation containing Event Title, Date, Time, Venue, and Pass Reference ID.
   - Embeds the encrypted 256-bit QR access pass for venue check-in.
2. **Attendee Registration Declined (`sendAttendeeRejectionEmail`)**:
   - Informs the attendee politely that capacity limits or eligibility criteria were not met.
3. **Speaker Application Approved (`sendSpeakerApprovalEmail`)**:
   - Welcomes the speaker to the conference faculty.
   - Provides instructions to log in, view assigned keynotes, and attach presentation slides.
4. **Speaker Application Declined (`sendSpeakerRejectionEmail`)**:
   - Informs the applicant of the review outcome.

### ⚙️ SMTP Environment Configuration

Add the following to your `.env` file (e.g., using Gmail or any custom SMTP server):

```env
# Gmail SMTP Setup (Use a 16-digit Google App Password)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_16_character_app_password
SMTP_FROM="EventPulse AI" <your_email@gmail.com>
```

> **Note:** If SMTP credentials are not configured in `.env`, the system automatically operates in **Safe Simulation Mode**, logging simulated email dispatches to the server console without throwing runtime errors.

---

## 🗄️ Clean Database Architecture

As requested, the database starts in a **completely clean and empty state** on fresh machine starts:
- No mock or hardcoded events, sessions, or registrations exist until created through the user interface.
- Real crypto IDs and high-resolution dynamic QR codes are generated dynamically for all new records.

---

## 🔌 API Endpoints Summary

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Registers a new user account (Attendee, Speaker, Admin) |
| `POST` | `/api/auth/login` | Public | Authenticates credentials and returns JWT Bearer token |
| `GET` | `/api/auth/me` | Protected | Retrieves current user session |
| `PUT` | `/api/auth/profile` | Protected | Updates bio, company, and expertise tags |

### Events (`/api/events`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/events` | Public | Lists all published summits with track/search filtering |
| `GET` | `/api/events/:id` | Public | Retrieves event details, agenda sessions, and speakers |
| `POST` | `/api/events` | Admin | Creates and publishes a new conference summit |
| `PUT` | `/api/events/:id` | Admin | Updates event information |
| `DELETE` | `/api/events/:id` | Admin | Deletes an event and associated agenda |

### Speaker Management (`/api/speakers`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/speakers/approved` | Public | Directory of approved faculty speakers |
| `GET` | `/api/speakers/requests` | Admin | Fetches pending, approved, and rejected applications |
| `PUT` | `/api/speakers/:id/status` | Admin | Approves or declines speaker + **sends SMTP email** |

### Registrations & Gate Passes (`/api/registrations`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/registrations/register` | Attendee | Submits seat booking & generates dynamic QR pass |
| `GET` | `/api/registrations/my-passes` | Attendee | Fetches all digital passes for the logged-in attendee |
| `GET` | `/api/registrations/all` | Admin | Lists all registration requests for admin review |
| `PUT` | `/api/registrations/:id/status` | Admin | Approves/declines pass + **sends SMTP email with QR** |
| `POST` | `/api/registrations/verify-checkin` | Admin | Real-time camera QR scan gate check-in |

### Sessions & Keynotes (`/api/sessions`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/sessions/event/:eventId` | Public | Retrieves agenda sessions for a summit |
| `POST` | `/api/sessions` | Admin | Schedules a keynote and assigns a faculty speaker |
| `GET` | `/api/sessions/speaker/me` | Speaker | Lists sessions assigned to logged-in speaker |
| `PUT` | `/api/sessions/:id/resources` | Speaker/Admin | Attaches presentation slides and links |
| `DELETE` | `/api/sessions/:id` | Admin | Deletes a session |

### AI Concierge & Analytics (`/api/ai`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/ai/chat` | Public | Live grounded conversational concierge (Gemini 2.5 Flash) |
| `POST` | `/api/ai/recommendations` | Attendee | Personalized session recommendations based on attendee profile |
| `GET` | `/api/ai/feedback-analytics` | Admin | AI sentiment analysis and qualitative insights from reviews |

---

## 🚀 Running the Backend Server

```bash
# Start server using tsx
npm run dev

# Production Build
npm run build
npm start
```
