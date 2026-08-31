import nodemailer from 'nodemailer';

/**
 * ============================================================================
 * EVENTPULSE AI - SMTP EMAIL NOTIFICATION SERVICE
 * ============================================================================
 * This service handles all automated transactional emails sent through SMTP.
 * 
 * When configured with SMTP credentials (e.g., Gmail, Outlook, AWS SES, Mailtrap,
 * SendGrid, or any custom SMTP server), it sends real HTML emails to attendees
 * and speakers when their requests are approved or rejected by the Event Administrator.
 *
 * Environment Variables Required for SMTP:
 * - SMTP_HOST: e.g. smtp.gmail.com or smtp.mailtrap.io
 * - SMTP_PORT: e.g. 587 (TLS) or 465 (SSL)
 * - SMTP_SECURE: true for 465, false for 587
 * - SMTP_USER: SMTP account username or email
 * - SMTP_PASS: SMTP password or Gmail App Password
 * - SMTP_FROM: Default sender address, e.g. "EventPulse AI <noreply@eventpulse.ai>"
 */

/**
 * Creates and initializes the Nodemailer transport instance.
 * If credentials are missing in process.env, returns null so the system
 * logs the dispatch gracefully without crashing.
 */
function createTransporter() {
  if (!nodemailer) return null;
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    return nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });
  }

  return null;
}

/**
 * Helper function to send an email with fallback logging.
 * @param {Object} mailOptions - Options passed to nodemailer (from, to, subject, html, text)
 */
async function dispatchEmail(mailOptions) {
  const defaultFrom = process.env.SMTP_FROM || '"EventPulse AI Management" <notifications@eventpulse.ai>';
  const finalOptions = {
    from: mailOptions.from || defaultFrom,
    ...mailOptions,
  };

  const transporter = createTransporter();

  if (transporter) {
    try {
      const info = await transporter.sendMail(finalOptions);
      console.log(`[SMTP EMAIL SENT] Message ID: ${info.messageId} | Sent to: ${finalOptions.to}`);
      return { success: true, messageId: info.messageId, mode: 'live_smtp' };
    } catch (error) {
      console.error(`[SMTP ERROR] Failed to send email to ${finalOptions.to}:`, error.message);
      return { success: false, error: error.message, mode: 'smtp_failed' };
    }
  } else {
    // If SMTP is not yet configured in .env, log simulated email details
    console.log(`\n================== [SIMULATED SMTP EMAIL DISPATCH] ==================`);
    console.log(`To:      ${finalOptions.to}`);
    console.log(`Subject: ${finalOptions.subject}`);
    console.log(`Notice:  Configure SMTP_HOST, SMTP_USER, SMTP_PASS in .env for real inbox delivery.`);
    console.log(`=====================================================================\n`);
    return { success: true, messageId: 'simulated_' + Date.now(), mode: 'simulated_log' };
  }
}

/**
 * 1. SEND ATTENDEE APPROVAL & DIGITAL PASS EMAIL
 * Triggered when the Admin clicks "Accept & Issue Pass" for an Attendee.
 */
export async function sendAttendeeApprovalEmail({
  to,
  name = 'Valued Attendee',
  eventTitle = 'Global Tech Summit',
  eventDate = 'Upcoming',
  eventVenue = 'Main Convention Center',
  registrationId = 'EP-PASS-PENDING',
}) {
  const subject = `Confirmed: Your Digital Entry Pass for ${eventTitle} (Ref: ${registrationId})`;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #0f172a; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }
          .header { background: #0f172a; padding: 32px 24px; text-align: center; color: #ffffff; }
          .header h1 { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
          .header p { margin: 6px 0 0 0; font-size: 13px; color: #94a3b8; }
          .badge { display: inline-block; background: #10b981; color: #ffffff; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 4px 12px; border-radius: 9999px; margin-bottom: 12px; }
          .content { padding: 32px 24px; }
          .greeting { font-size: 16px; font-weight: 600; color: #1e293b; margin-bottom: 12px; }
          .message { font-size: 14px; line-height: 1.6; color: #475569; margin-bottom: 24px; }
          .pass-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 24px; }
          .pass-title { font-size: 16px; font-weight: 700; color: #0f172a; margin: 0 0 12px 0; }
          .pass-detail { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 8px; color: #334155; }
          .pass-detail strong { color: #64748b; font-weight: 500; }
          .ref-box { background: #e0e7ff; border: 1px dashed #6366f1; border-radius: 8px; padding: 12px; text-align: center; margin-top: 16px; }
          .ref-label { font-size: 11px; font-weight: 700; color: #4338ca; text-transform: uppercase; }
          .ref-code { font-size: 18px; font-family: monospace; font-weight: 800; color: #312e81; margin-top: 4px; }
          .footer { background: #f1f5f9; padding: 20px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <span class="badge">Registration Approved</span>
            <h1>Digital Entry Pass Confirmed</h1>
            <p>EventPulse AI Experience & Access Management</p>
          </div>
          
          <div class="content">
            <div class="greeting">Hello, ${name}!</div>
            <div class="message">
              Great news! Your attendee registration request for <strong>${eventTitle}</strong> has been officially approved by the summit organizing committee. Your digital QR access pass is now active in your dashboard.
            </div>

            <div class="pass-card">
              <div class="pass-title">${eventTitle}</div>
              <div class="pass-detail">
                <span><strong>Date & Time:</strong></span>
                <span>${eventDate}</span>
              </div>
              <div class="pass-detail">
                <span><strong>Venue Location:</strong></span>
                <span>${eventVenue}</span>
              </div>
              <div class="pass-detail">
                <span><strong>Status:</strong></span>
                <span style="color: #059669; font-weight: 700;">Confirmed & Valid</span>
              </div>

              <div class="ref-box">
                <div class="ref-label">Official Pass Reference ID</div>
                <div class="ref-code">${registrationId}</div>
              </div>
            </div>

            <div class="message">
              <strong>Check-In Instructions:</strong><br/>
              1. Log in to your EventPulse AI account.<br/>
              2. Open the <strong>My Digital Passes</strong> tab to view your high-resolution dynamic QR code.<br/>
              3. Present this QR code at the main registration gate for instant automated entry.
            </div>
          </div>

          <div class="footer">
            © 2026 EventPulse AI. All rights reserved.<br/>
            This is an automated notification. Please do not reply directly to this email.
          </div>
        </div>
      </body>
    </html>
  `;

  return await dispatchEmail({
    to,
    subject,
    html,
    text: `Hello ${name}, your registration for ${eventTitle} has been APPROVED! Your Pass Reference ID is ${registrationId}. Log in to view your QR pass.`,
  });
}

/**
 * 2. SEND ATTENDEE REJECTION / WAITLIST EMAIL
 * Triggered when Admin declines an attendee registration.
 */
export async function sendAttendeeRejectionEmail({
  to,
  name = 'Valued Attendee',
  eventTitle = 'Global Tech Summit',
}) {
  const subject = `Update Regarding Your Registration for ${eventTitle}`;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #0f172a; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; }
          .header { background: #1e293b; padding: 28px 24px; text-align: center; color: #ffffff; }
          .content { padding: 28px 24px; }
          .message { font-size: 14px; line-height: 1.6; color: #475569; }
          .footer { background: #f1f5f9; padding: 18px; text-align: center; font-size: 12px; color: #64748b; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2 style="margin:0;">Registration Status Update</h2>
            <p style="margin:6px 0 0 0; color:#94a3b8; font-size:13px;">${eventTitle}</p>
          </div>
          <div class="content">
            <p>Hello <strong>${name}</strong>,</p>
            <p class="message">
              Thank you for your interest in attending <strong>${eventTitle}</strong>. Due to venue capacity limits and overwhelming demand, we are currently unable to confirm your seat for this specific session.
            </p>
            <p class="message">
              You have been placed on the priority waitlist. Should additional capacity open up, we will notify you immediately. You are also welcome to browse our upcoming public conferences and summits.
            </p>
          </div>
          <div class="footer">
            © 2026 EventPulse AI Operations Team.
          </div>
        </div>
      </body>
    </html>
  `;

  return await dispatchEmail({
    to,
    subject,
    html,
    text: `Hello ${name}, thank you for your interest in ${eventTitle}. We are currently unable to confirm your registration due to venue capacity. You have been placed on the priority waitlist.`,
  });
}

/**
 * 3. SEND SPEAKER APPROVAL EMAIL
 * Triggered when Admin approves a speaker candidate application.
 */
export async function sendSpeakerApprovalEmail({
  to,
  name = 'Faculty Speaker',
  profile = {},
}) {
  const subject = `Welcome to Faculty: Your Speaker Application has been Approved - EventPulse AI`;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #0f172a; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }
          .header { background: #4338ca; padding: 32px 24px; text-align: center; color: #ffffff; }
          .header h1 { margin: 0; font-size: 22px; font-weight: 800; }
          .badge { display: inline-block; background: #fbbf24; color: #78350f; font-size: 11px; font-weight: 800; text-transform: uppercase; padding: 4px 12px; border-radius: 9999px; margin-bottom: 12px; }
          .content { padding: 32px 24px; }
          .greeting { font-size: 16px; font-weight: 600; color: #1e293b; margin-bottom: 12px; }
          .message { font-size: 14px; line-height: 1.6; color: #475569; margin-bottom: 20px; }
          .action-box { background: #eef2ff; border: 1px solid #c7d2fe; border-radius: 12px; padding: 18px; margin-bottom: 20px; }
          .action-box h4 { margin: 0 0 8px 0; color: #3730a3; font-size: 14px; }
          .action-box p { margin: 0; font-size: 13px; color: #4338ca; line-height: 1.5; }
          .footer { background: #f1f5f9; padding: 20px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <span class="badge">Faculty Verified</span>
            <h1>Speaker Application Approved</h1>
            <p style="margin:6px 0 0 0; color:#e0e7ff; font-size:13px;">EventPulse AI Speaker Faculty</p>
          </div>
          
          <div class="content">
            <div class="greeting">Dear ${name},</div>
            <div class="message">
              Congratulations! Your application to join the distinguished speaker faculty has been <strong>approved</strong> by the EventPulse AI Executive Review Board.
            </div>

            <div class="action-box">
              <h4>Next Steps in Your Speaker Portal:</h4>
              <p>
                1. Log in with your registered email (<strong>${to}</strong>).<br/>
                2. Access your dedicated <strong>Speaker Portal</strong> to view your scheduled keynotes, assigned tracks, and workshop rooms.<br/>
                3. Upload presentation slides, session handouts, and code repository links directly to your attendees.
              </p>
            </div>

            <div class="message">
              Our summit operations team is excited to have your expertise on stage. If you have any audio/visual requirements or scheduling preferences, please feel free to reach out directly.
            </div>
          </div>

          <div class="footer">
            © 2026 EventPulse AI Faculty Relations.<br/>
            This is an automated notification.
          </div>
        </div>
      </body>
    </html>
  `;

  return await dispatchEmail({
    to,
    subject,
    html,
    text: `Congratulations ${name}! Your speaker application has been APPROVED. Log in to EventPulse AI to access your Speaker Portal and view your assigned sessions.`,
  });
}

/**
 * 4. SEND SPEAKER REJECTION EMAIL
 * Triggered when Admin declines a speaker application.
 */
export async function sendSpeakerRejectionEmail({
  to,
  name = 'Applicant',
}) {
  const subject = `Update Regarding Your Speaker Application - EventPulse AI`;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #0f172a; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; }
          .header { background: #1e293b; padding: 28px 24px; text-align: center; color: #ffffff; }
          .content { padding: 28px 24px; }
          .message { font-size: 14px; line-height: 1.6; color: #475569; }
          .footer { background: #f1f5f9; padding: 18px; text-align: center; font-size: 12px; color: #64748b; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2 style="margin:0;">Speaker Application Status</h2>
            <p style="margin:6px 0 0 0; color:#94a3b8; font-size:13px;">EventPulse AI Review Board</p>
          </div>
          <div class="content">
            <p>Dear <strong>${name}</strong>,</p>
            <p class="message">
              Thank you for submitting your proposal to speak at our upcoming summit. After careful review by the program committee, we regret to inform you that we are unable to accept your proposal for the upcoming cycle due to limited agenda slots.
            </p>
            <p class="message">
              We highly value your expertise and encourage you to apply again for future summit tracks and call-for-papers.
            </p>
          </div>
          <div class="footer">
            © 2026 EventPulse AI Program Committee.
          </div>
        </div>
      </body>
    </html>
  `;

  return await dispatchEmail({
    to,
    subject,
    html,
    text: `Dear ${name}, thank you for your speaker submission. We are unable to accept your proposal for this cycle due to limited slots. We encourage you to submit for future tracks.`,
  });
}

export default {
  sendAttendeeApprovalEmail,
  sendAttendeeRejectionEmail,
  sendSpeakerApprovalEmail,
  sendSpeakerRejectionEmail,
};
