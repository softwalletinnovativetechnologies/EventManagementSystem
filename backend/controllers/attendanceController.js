import { AttendanceModel } from '../models/Attendance.js';
import { RegistrationModel } from '../models/Registration.js';
import { EventModel } from '../models/Event.js';
import { UserModel } from '../models/User.js';
import { NotificationModel } from '../models/Notification.js';

/**
 * ============================================================================
 * ATTENDANCE CONTROLLER (Section 4.5 & 8 of Softwallet Assignment)
 * ============================================================================
 * Handles live gate scan logging, attendance statistics calculation,
 * session-level attendance, and real-time check-in stream telemetry.
 */

/**
 * POST /api/attendance/check-in
 * Scans, verifies, and logs real-time gate entry for an attendee using their QR code pass.
 * Access: Admin / Organizer
 */
export const checkInAttendee = async (req, res) => {
  try {
    const { passCode, eventId, sessionId } = req.body;

    if (!passCode) {
      return res.status(400).json({ message: 'Pass code or QR payload is required.' });
    }

    let parsedRegId = passCode.trim();
    let attendeeId = null;

    // 1. Parse JSON payload if scanned directly from the QR code camera
    if (passCode.startsWith('{') && passCode.endsWith('}')) {
      try {
        const payload = JSON.parse(passCode);
        parsedRegId = payload.regId || passCode;
        attendeeId = payload.attendeeId || null;
      } catch (e) {
        // fallback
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

    // 6. Create in-app notification for attendee
    if (registration.attendeeId) {
      try {
        await NotificationModel.create({
          recipientId: registration.attendeeId,
          type: 'checkin_confirmed',
          message: `Check-in verified for ${event?.title || 'Summit'}. Welcome!`,
        });
      } catch (err) {
        // non-blocking
      }
    }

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
 * GET /api/attendance/event/:id
 * Retrieves attendance roster and logs for a specific event.
 */
export const getEventAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const attendance = await AttendanceModel.find({ eventId: id });
    const allUsers = await UserModel.find();
    const allEvents = await EventModel.find();
    const event = allEvents.find(e => e._id === id || e.id === id);

    const enriched = attendance.map(a => {
      const u = allUsers.find(user => user._id === a.attendeeId || user.id === a.attendeeId);
      return {
        ...a,
        attendeeName: u?.name || 'Attendee',
        attendeeEmail: u?.email || '',
        designation: u?.profile?.designation || 'Participant',
        company: u?.profile?.company || '',
        eventTitle: event?.title || 'Summit',
      };
    });

    return res.json({
      eventId: id,
      eventTitle: event?.title || 'Summit',
      totalCheckedIn: enriched.length,
      attendance: enriched,
    });
  } catch (error) {
    console.error('Error fetching event attendance:', error);
    return res.status(500).json({ message: error.message || 'Error fetching event attendance' });
  }
};

/**
 * GET /api/attendance/stats
 * Computes live check-in percentage rates and returns recent gate scans.
 * Access: Admin only
 */
export const getAttendanceStats = async (req, res) => {
  try {
    const { eventId } = req.query;
    let attendance = await AttendanceModel.find();
    let registrations = await RegistrationModel.find();

    // 1. Filter by specific event if requested
    if (eventId) {
      attendance = attendance.filter(a => a.eventId === eventId);
      registrations = registrations.filter(r => r.eventId === eventId);
    }

    const allEvents = await EventModel.find();
    const allUsers = await UserModel.find();

    // 2. Calculate turn-out / check-in percentage
    const checkInRate = registrations.length > 0
      ? Math.round((attendance.length / registrations.length) * 100)
      : 0;

    // 3. Format recent 10 check-in stream entries
    const recentCheckIns = attendance.slice(0, 10).map(a => {
      const user = allUsers.find(u => u._id === a.attendeeId || u.id === a.attendeeId);
      const event = allEvents.find(e => e._id === a.eventId || e.id === a.eventId);
      return {
        _id: a._id,
        registrationId: a.registrationId,
        attendeeName: user?.name || 'Attendee',
        attendeeEmail: user?.email || '',
        eventTitle: event?.title || 'Summit',
        checkedInAt: a.checkedInAt,
      };
    });

    return res.json({
      totalRegistrations: registrations.length,
      totalCheckedIn: attendance.length,
      checkInRate,
      recentCheckIns,
    });
  } catch (error) {
    console.error('Error fetching attendance statistics:', error);
    return res.status(500).json({ message: error.message || 'Error fetching attendance stats' });
  }
};

export default {
  checkInAttendee,
  getEventAttendance,
  getAttendanceStats,
};
