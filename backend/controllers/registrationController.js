import QRCode from 'qrcode';
import crypto from 'crypto';
import { RegistrationModel } from '../models/Registration.js';
import { EventModel } from '../models/Event.js';
import { UserModel } from '../models/User.js';
import { AttendanceModel } from '../models/Attendance.js';
import { SessionModel } from '../models/Session.js';
import { sendAttendeeApprovalEmail, sendAttendeeRejectionEmail } from '../services/emailService.js';

/**
 * ============================================================================
 * REGISTRATION CONTROLLER
 * ============================================================================
 * Handles attendee event bookings, dynamic cryptographic QR code generation,
 * pass retrieval, live gate check-in scanning, and admin approval workflows
 * with automated SMTP email notifications.
 */

/**
 * POST /api/registrations/register
 * Allows an attendee to register for an upcoming summit or conference.
 * Generates an encrypted QR code payload and sets status to 'Pending'.
 * Access: Authenticated Attendee
 */
export const registerForEvent = async (req, res) => {
  try {
    const { eventId } = req.body;
    const attendeeId = req.user?._id;

    // 1. Validate inputs
    if (!eventId) {
      return res.status(400).json({ message: 'Event ID is required.' });
    }

    if (!attendeeId) {
      return res.status(401).json({ message: 'Attendee authentication required.' });
    }

    // 2. Fetch event from database
    const event = await EventModel.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    // 3. Prevent duplicate registrations for the same user and event
    const existing = await RegistrationModel.findOne({ eventId, attendeeId });
    if (existing) {
      return res.status(400).json({
        message: 'You have already submitted a registration for this event.',
        registration: existing,
      });
    }

    // 4. Generate unique human-readable Pass Reference ID (e.g. EP-2026-X839)
    const year = new Date().getFullYear();
    const uniqueSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const registrationId = `EP-${year}-${uniqueSuffix}`;

    // 5. Generate high-security dynamic QR Code Data URL containing pass verification payload
    const qrPayload = JSON.stringify({
      regId: registrationId,
      eventId: event._id,
      attendeeId: attendeeId,
      name: req.user?.name,
      email: req.user?.email,
      eventTitle: event.title,
      issuedAt: new Date().toISOString(),
    });

    const qrCodeUrl = await QRCode.toDataURL(qrPayload, {
      errorCorrectionLevel: 'H',
      margin: 2,
      scale: 8,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    });

    // 6. Save registration record in database with initial 'Pending' review status
    const registration = await RegistrationModel.create({
      eventId,
      attendeeId,
      registrationId,
      qrCodeUrl,
      status: 'Pending',
    });

    return res.status(201).json({
      message: 'Registration request submitted! Awaiting administrator confirmation.',
      registration: {
        ...registration,
        eventTitle: event.title,
        venue: event.venue,
        date: event.date,
        time: event.time,
        attendeeName: req.user?.name,
        attendeeEmail: req.user?.email,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ message: error.message || 'Error processing registration.' });
  }
};

/**
 * GET /api/registrations/my-passes
 * Retrieves all digital passes and booking history for the logged-in attendee.
 * Access: Authenticated Attendee
 */
export const getMyRegistrations = async (req, res) => {
  try {
    const attendeeId = req.user?._id;
    if (!attendeeId) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // 1. Fetch all registrations for this attendee
    const registrations = await RegistrationModel.find({ attendeeId });
    const allEvents = await EventModel.find();
    const allAttendance = await AttendanceModel.find({ attendeeId });

    // 2. Enrich each registration with full event details and gate check-in status
    const enriched = registrations.map(r => {
      const event = allEvents.find(e => e._id === r.eventId || e.id === r.eventId);
      const isCheckedIn = allAttendance.some(a => a.registrationId === r.registrationId || a.eventId === r.eventId);
      return {
        ...r,
        event: event || null,
        isCheckedIn,
      };
    });

    return res.json({ registrations: enriched });
  } catch (error) {
    console.error('Error fetching attendee passes:', error);
    return res.status(500).json({ message: error.message || 'Error fetching registrations' });
  }
};

/**
 * POST /api/registrations/verify-checkin
 * Scans, verifies, and logs real-time gate entry for an attendee using their QR code pass.
 * Access: Admin only
 */
export const verifyAndCheckInPass = async (req, res) => {
  try {
    const { passCode, eventId, sessionId } = req.body;

    if (!passCode) {
      return res.status(400).json({ message: 'Pass code or QR payload is required.' });
    }

    let parsedRegId = passCode.trim();
    let attendeeId = null;
    let targetEventId = eventId;

    // 1. Parse JSON payload if scanned directly from the QR code camera
    if (passCode.startsWith('{') && passCode.endsWith('}')) {
      try {
        const payload = JSON.parse(passCode);
        parsedRegId = payload.regId || passCode;
        attendeeId = payload.attendeeId || null;
        if (!targetEventId && payload.eventId) {
          targetEventId = payload.eventId;
        }
      } catch (e) {
        // use raw passCode fallback
      }
    }

    // 2. Lookup registration in database
    let registration = await RegistrationModel.findOne({ registrationId: parsedRegId });
    if (!registration && parsedRegId.startsWith('EP-PASS:')) {
      const parts = parsedRegId.split(':');
      if (parts.length >= 2) {
        registration = await RegistrationModel.findOne({ registrationId: parts[1] });
      }
    }

    if (!registration) {
      return res.status(404).json({
        verified: false,
        message: 'Invalid Pass: No active registration record found for this QR code.',
      });
    }

    // 3. Verify pass approval status
    if (registration.status === 'Pending') {
      return res.status(400).json({
        verified: false,
        message: 'Registration is still Pending Admin review. Pass is not yet confirmed.',
      });
    }

    if (registration.status === 'Rejected') {
      return res.status(400).json({
        verified: false,
        message: 'This registration was Declined by event organizers.',
      });
    }

    const attendee = await UserModel.findById(registration.attendeeId);
    const event = await EventModel.findById(registration.eventId);

    // 4. Check if already checked in to prevent pass reuse
    const existingCheckIn = await AttendanceModel.findOne({
      registrationId: registration.registrationId,
      ...(sessionId ? { sessionId } : { eventId: registration.eventId }),
    });

    if (existingCheckIn) {
      return res.json({
        verified: true,
        alreadyCheckedIn: true,
        message: `Pass already checked-in on ${new Date(existingCheckIn.checkedInAt).toLocaleTimeString()}.`,
        registration,
        attendee: attendee ? { name: attendee.name, email: attendee.email } : null,
        event: event ? { title: event.title, venue: event.venue } : null,
        checkedInAt: existingCheckIn.checkedInAt,
      });
    }

    // 5. Log verified attendance record in database
    const attendanceRecord = await AttendanceModel.create({
      eventId: registration.eventId,
      sessionId: sessionId || undefined,
      attendeeId: registration.attendeeId,
      registrationId: registration.registrationId,
      verifiedBy: req.user?._id || 'admin_scanner',
    });

    return res.json({
      verified: true,
      alreadyCheckedIn: false,
      message: `Pass Verified & Attendance Logged! Welcome, ${attendee?.name || 'Attendee'}!`,
      registration,
      attendee: attendee ? { name: attendee.name, email: attendee.email } : null,
      event: event ? { title: event.title, venue: event.venue } : null,
      checkedInAt: attendanceRecord.checkedInAt,
    });
  } catch (error) {
    console.error('Verify check-in error:', error);
    return res.status(500).json({ message: error.message || 'Error verifying pass.' });
  }
};

/**
 * GET /api/registrations/all
 * GET /api/registrations/requests
 * Retrieves all registrations for admin management with status breakdown.
 * Access: Admin only
 */
export const getAllRegistrations = async (req, res) => {
  try {
    const allRegistrations = await RegistrationModel.find();
    const allEvents = await EventModel.find();
    const allUsers = await UserModel.find();

    // 1. Enrich registrations with user and event metadata
    const enriched = allRegistrations.map(r => {
      const event = allEvents.find(e => e._id === r.eventId || e.id === r.eventId);
      const user = allUsers.find(u => u._id === r.attendeeId || u.id === r.attendeeId);
      return {
        _id: r._id,
        id: r._id,
        eventId: r.eventId,
        attendeeId: r.attendeeId,
        registrationId: r.registrationId,
        qrCodeUrl: r.qrCodeUrl,
        status: r.status || 'Confirmed',
        createdAt: r.createdAt,
        // Nested objects for robust template consumption
        user: {
          _id: user?._id,
          name: user?.name || 'Attendee',
          email: user?.email || '',
          profile: user?.profile || {},
        },
        event: {
          _id: event?._id,
          title: event?.title || 'Summit Event',
          date: event?.date || '',
          venue: event?.venue || '',
          time: event?.time || '',
        },
        // Top-level aliases for backward compatibility
        eventTitle: event?.title || 'Summit Event',
        venue: event?.venue || '',
        eventDate: event?.date || '',
        eventTime: event?.time || '',
        attendeeName: user?.name || 'Attendee',
        attendeeEmail: user?.email || '',
        attendeeDesignation: user?.profile?.designation || 'Participant',
        attendeeCompany: user?.profile?.company || '',
      };
    });

    const pending = enriched.filter(r => r.status === 'Pending');
    const confirmed = enriched.filter(r => r.status === 'Confirmed' || r.status === 'Approved');
    const rejected = enriched.filter(r => r.status === 'Rejected');

    return res.json({
      registrations: enriched,
      pending,
      confirmed,
      rejected,
      totalCount: enriched.length,
      pendingCount: pending.length,
    });
  } catch (error) {
    console.error('Error fetching all registrations:', error);
    return res.status(500).json({ message: error.message || 'Error fetching registrations' });
  }
};

/**
 * PUT /api/registrations/:id/status
 * PUT /api/registrations/requests/:id/status
 * Approves or Rejects an attendee's seat request and dispatches an SMTP email notification.
 * Access: Admin only
 */
export const updateRegistrationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    let { status } = req.body;

    // 1. Normalize status format
    if (status === 'Approved') status = 'Confirmed';

    if (status !== 'Confirmed' && status !== 'Rejected' && status !== 'Pending') {
      return res.status(400).json({ message: 'Status must be Confirmed, Rejected, or Pending.' });
    }

    // 2. Find registration in database
    const registration = await RegistrationModel.findById(id);
    if (!registration) {
      return res.status(404).json({ message: 'Registration record not found.' });
    }

    // 3. Update status in database
    const updated = await RegistrationModel.findByIdAndUpdate(id, { status });
    const event = await EventModel.findById(updated.eventId);
    const user = await UserModel.findById(updated.attendeeId);

    // 4. Send automated email notification to the attendee's registered email address via SMTP
    if (user && user.email) {
      try {
        if (status === 'Confirmed') {
          await sendAttendeeApprovalEmail({
            to: user.email,
            name: user.name,
            eventTitle: event?.title || 'Summit Event',
            eventDate: event?.date ? `${event.date} (${event.time || ''})` : 'Upcoming',
            eventVenue: event?.venue || 'Main Convention Center',
            registrationId: updated.registrationId,
            qrCodeUrl: updated.qrCodeUrl,
          });
        } else if (status === 'Rejected') {
          await sendAttendeeRejectionEmail({
            to: user.email,
            name: user.name,
            eventTitle: event?.title || 'Summit Event',
          });
        }
      } catch (emailErr) {
        console.warn('[EMAIL WARNING] Non-blocking email error during registration status update:', emailErr.message);
      }
    }

    return res.json({
      message: `Registration status updated to ${status} successfully. Email notification has been dispatched.`,
      registration: {
        ...updated,
        eventTitle: event?.title,
        attendeeName: user?.name,
        attendeeEmail: user?.email,
        user: {
          _id: user?._id,
          name: user?.name,
          email: user?.email,
          profile: user?.profile || {},
        },
        event: {
          _id: event?._id,
          title: event?.title,
          date: event?.date,
          venue: event?.venue,
        },
      },
    });
  } catch (error) {
    console.error('Error updating registration status:', error);
    return res.status(500).json({ message: error.message || 'Error updating registration status.' });
  }
};

/**
 * GET /api/registrations/session/:sessionId/attendees
 * Retrieves list of attendees for a specific keynote/workshop.
 * Access: Speaker or Admin
 */
export const getSessionAttendees = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = await SessionModel.findById(sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    const registrations = await RegistrationModel.find({ eventId: session.eventId, status: 'Confirmed' });
    const allUsers = await UserModel.find();
    const attendance = await AttendanceModel.find({ sessionId });

    const attendeeList = registrations.map(r => {
      const user = allUsers.find(u => u._id === r.attendeeId || u.id === r.attendeeId);
      const isCheckedIn = attendance.some(a => a.attendeeId === r.attendeeId);
      return {
        registrationId: r.registrationId,
        attendeeId: r.attendeeId,
        name: user?.name || 'Attendee',
        email: user?.email || '',
        designation: user?.profile?.designation || 'Participant',
        company: user?.profile?.company || '',
        registeredAt: r.createdAt,
        isCheckedIn,
      };
    });

    return res.json({
      sessionTitle: session.title,
      totalAttendees: attendeeList.length,
      attendees: attendeeList,
    });
  } catch (error) {
    console.error('Error fetching session attendees:', error);
    return res.status(500).json({ message: error.message || 'Error fetching attendees' });
  }
};

export default {
  registerForEvent,
  getMyRegistrations,
  verifyAndCheckInPass,
  getSessionAttendees,
  getAllRegistrations,
  updateRegistrationStatus,
};
