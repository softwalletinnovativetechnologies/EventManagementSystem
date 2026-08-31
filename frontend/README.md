# EventPulse AI - Frontend Architecture & Component Documentation

EventPulse AI is a modern conference, summit, and event management platform built using **React 18**, **Vite**, **Tailwind CSS**, **Lucide Icons**, and the **Google Gemini API**.

---

## 📁 Directory Structure

```text
src/
├── api/
│   └── api.js                  # Axios client & centralized API service methods
├── context/
│   └── AuthContext.jsx         # Global authentication state, JWT storage & user roles
├── components/
│   ├── Navbar.jsx              # Navigation header with role badges & quick action triggers
│   ├── PublicEventsView.jsx    # Public summit directory, track filters & search
│   ├── AdminDashboard.jsx      # Admin control center (Event, Speaker & Attendee approvals)
│   ├── AttendeeDashboard.jsx   # Attendee seat bookings, digital QR wallet & AI recommendations
│   ├── SpeakerDashboard.jsx    # Speaker portal for keynote agendas, slides & attendee roster
│   ├── AuthModal.jsx           # Tabbed sign-in / registration modal with role selector
│   ├── QRScannerModal.jsx      # Live camera QR scanner & manual gate check-in verification
│   ├── AIAssistantModal.jsx    # Grounded Gemini AI event concierge with streaming responses
│   └── FeedbackModal.jsx       # 5-star session rating & sentiment review modal
├── App.jsx                     # Root application container & route switching
├── main.tsx                    # React DOM entry point
└── index.css                   # Global Tailwind CSS directives & custom utility classes
```

---

## 🧩 Component Breakdown & Responsibilities

### 1. `Navbar.jsx`
- **Role:** Global application header.
- **Functionality:**
  - Displays the EventPulse AI brand and system status.
  - Shows dynamic navigation buttons based on the user's role (`Admin`, `Speaker`, `Attendee`, or Guest).
  - Provides quick-access triggers for the **Grounded AI Concierge**, **Admin Gate QR Scanner**, and **Sign In / Sign Out**.
  - Displays the active user's name, email, and role badge.

### 2. `PublicEventsView.jsx`
- **Role:** Public event discovery portal for non-authenticated guests and prospective attendees.
- **Functionality:**
  - Fetches and displays all published summits from the database.
  - Filters by event category (e.g., *Artificial Intelligence*, *Cloud & Infrastructure*, *Cybersecurity*, *Technology*).
  - Keyword search bar across summit titles, descriptions, and venue locations.
  - Interactive **Session Agenda Drawer** allowing guests to preview scheduled keynotes and faculty speakers.
  - Direct booking call-to-action buttons that route to attendee registration.
  - Displays friendly onboarding states when the database is empty on fresh laptop setups.

### 3. `AdminDashboard.jsx`
- **Role:** Comprehensive management workspace for Event Administrators.
- **Functionality:**
  - **Analytics Tab:** Visualizes real-time registration stats, gate turnout check-in percentages, and Gemini AI sentiment analysis scores.
  - **Events Tab:** Create, edit, and delete conferences (with venue, capacity, banner image, and timings).
  - **Schedule Tab:** Add keynote and workshop sessions to events, assigning approved faculty speakers and conference halls.
  - **Speaker Approvals Hub:** Review pending faculty applications with full resumes, bios, and expertise tags. Single-click **"Approve Faculty"** or **"Decline"** buttons that immediately trigger automated SMTP notification emails.
  - **Attendee Registrations & Pass Hub:** Review pending attendee seat requests. Single-click **"Accept & Issue Pass"** or **"Decline"** buttons that immediately dispatch encrypted QR entry pass emails via SMTP.
  - **Live Gate Turnout Log:** Real-time stream of verified attendee check-ins scanned at the venue entrance.

### 4. `AttendeeDashboard.jsx`
- **Role:** Personal event command center for registered conference participants.
- **Functionality:**
  - **Digital Passes Wallet:** Displays confirmed passes with high-resolution, cryptographic 256-bit QR codes ready for gate check-in.
  - **Summit Booking:** Single-click seat reservation for upcoming summits.
  - **Session Agenda Explorer:** View detailed keynote schedules, room locations, and speaker bios.
  - **AI Recommendation Engine:** Analyzes attendee profile and interests using Gemini to suggest top sessions.
  - **Session Feedback Trigger:** Submit post-session star ratings and comments.

### 5. `SpeakerDashboard.jsx`
- **Role:** Dedicated portal for keynote speakers and workshop leaders.
- **Functionality:**
  - **Review Status Banner:** Informs pending speakers that their application is under admin review.
  - **Assigned Keynotes:** Displays all sessions where the speaker has been scheduled.
  - **Material Uploader:** Attach presentation slide decks (PDF, Google Slides), code repositories (GitHub), and documentation links.
  - **Attendee Roster:** View verified participant lists for assigned sessions in real time.
  - **Profile & Credentials Editor:** Update speaker designation, organization, bio, and expertise topics.

### 6. `AuthModal.jsx`
- **Role:** Authentication dialog supporting both Login and Sign Up flows.
- **Functionality:**
  - Role selection for **Attendee**, **Speaker (requires approval)**, or **Admin**.
  - Collects professional designations, company names, and expertise tags during registration.
  - Secure JWT authentication persistence in `localStorage`.

### 7. `QRScannerModal.jsx`
- **Role:** High-speed gate entry verification tool for Admins.
- **Functionality:**
  - Scans QR codes directly through the device camera (`html5-qrcode`).
  - Supports manual entry of pass reference codes (e.g., `EP-2026-X839`).
  - Verifies pass authenticity against the database in real time, preventing duplicate entry and flagging unconfirmed registrations.

### 8. `AIAssistantModal.jsx`
- **Role:** Interactive AI Event Concierge powered by Google Gemini.
- **Functionality:**
  - Grounded with live summit schedules, speaker directories, and venue locations.
  - Answers natural language questions (e.g., *"When is the GenAI keynote in Hall A?"*, *"Where is the registration desk?"*).
  - Generates personalized schedules and track recommendations.

### 9. `FeedbackModal.jsx`
- **Role:** Post-session review dialog for attendees.
- **Functionality:**
  - 1-to-5 star rating selector.
  - Written review comments and experience categorization.
  - Feeds into the Admin AI sentiment analysis pipeline.

---

## 🚀 Running the Frontend Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the Vite development server
npm run dev

# 3. Access the application in your browser
http://localhost:3000
```
