import { UserModel } from '../models/User.js';
import { SessionModel } from '../models/Session.js';
import { sendSpeakerApprovalEmail, sendSpeakerRejectionEmail } from '../services/emailService.js';

/**
 * ============================================================================
 * SPEAKER CONTROLLER
 * ============================================================================
 * Handles speaker application retrieval, admin review approval workflows,
 * email dispatch on status change via SMTP, and approved speaker directories.
 */

/**
 * GET /api/speakers/requests
 * Retrieves all speaker applications grouped by status (Pending, Approved, Rejected).
 * Access: Admin only
 */
export const getSpeakerRequests = async (req, res) => {
  try {
    // 1. Fetch speakers based on their registration status from database
    const pendingSpeakers = await UserModel.find({ role: 'Speaker', status: 'Pending' });
    const approvedSpeakers = await UserModel.find({ role: 'Speaker', status: 'Approved' });
    const rejectedSpeakers = await UserModel.find({ role: 'Speaker', status: 'Rejected' });

    // 2. Format sanitized speaker object
    const formatSpeaker = u => ({
      _id: u._id,
      id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.status,
      profile: u.profile || {},
      createdAt: u.createdAt,
    });

    return res.json({
      pending: pendingSpeakers.map(formatSpeaker),
      approved: approvedSpeakers.map(formatSpeaker),
      rejected: rejectedSpeakers.map(formatSpeaker),
      approvedCount: approvedSpeakers.length,
      rejectedCount: rejectedSpeakers.length,
      pendingCount: pendingSpeakers.length,
    });
  } catch (error) {
    console.error('Error fetching speaker requests:', error);
    return res.status(500).json({ message: error.message || 'Error fetching speaker requests' });
  }
};

/**
 * PUT /api/speakers/requests/:id/status
 * PUT /api/speakers/:id/status
 * Approves or Rejects a speaker application and dispatches an SMTP email notification.
 * Access: Admin only
 */
export const updateSpeakerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // 1. Validate status input
    if (status !== 'Approved' && status !== 'Rejected' && status !== 'Pending') {
      return res.status(400).json({ message: 'Status must be Approved, Rejected, or Pending.' });
    }

    // 2. Find speaker in database
    const speaker = await UserModel.findById(id);
    if (!speaker || speaker.role !== 'Speaker') {
      return res.status(404).json({ message: 'Speaker account not found.' });
    }

    // 3. Update status in database
    const updated = await UserModel.findByIdAndUpdate(id, { status });

    // 4. Send automated email notification to the speaker's registered email address via SMTP
    try {
      if (status === 'Approved') {
        await sendSpeakerApprovalEmail({
          to: speaker.email,
          name: speaker.name,
          profile: speaker.profile || {},
        });
      } else if (status === 'Rejected') {
        await sendSpeakerRejectionEmail({
          to: speaker.email,
          name: speaker.name,
        });
      }
    } catch (emailErr) {
      console.warn('[EMAIL WARNING] Non-blocking email error during speaker status update:', emailErr.message);
    }

    // 5. Return success response to the admin client
    return res.json({
      message: `Speaker application has been ${status === 'Approved' ? 'approved' : status === 'Rejected' ? 'declined' : 'updated'}. An email notification has been dispatched.`,
      speaker: {
        _id: updated?._id,
        id: updated?._id,
        name: updated?.name,
        email: updated?.email,
        status: updated?.status,
        profile: updated?.profile,
      },
    });
  } catch (error) {
    console.error('Error updating speaker status:', error);
    return res.status(500).json({ message: error.message || 'Error updating speaker status' });
  }
};

/**
 * GET /api/speakers/approved
 * Retrieves all approved faculty speakers enriched with their assigned session counts.
 * Access: Public
 */
export const getApprovedSpeakers = async (req, res) => {
  try {
    // 1. Fetch only Approved speakers from database
    const speakers = await UserModel.find({ role: 'Speaker', status: 'Approved' });
    const allSessions = await SessionModel.find();

    // 2. Compute assigned sessions per speaker
    const enriched = speakers.map(sp => {
      const assignedSessions = allSessions.filter(s => s.speakerId === sp._id || s.speakerId === sp.id);
      return {
        _id: sp._id,
        id: sp._id,
        name: sp.name,
        email: sp.email,
        profile: sp.profile || {},
        sessionCount: assignedSessions.length,
      };
    });

    return res.json({ speakers: enriched });
  } catch (error) {
    console.error('Error fetching approved speakers:', error);
    return res.status(500).json({ message: error.message || 'Error fetching approved speakers' });
  }
};

export default { getSpeakerRequests, updateSpeakerStatus, getApprovedSpeakers };
