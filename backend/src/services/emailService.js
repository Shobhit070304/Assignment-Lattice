const { Resend } = require('resend');
const config = require('../config/env');

const resend = config.resend.apiKey ? new Resend(config.resend.apiKey) : null;

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Sends an email via Resend safely.
 * Failures are logged and swallowed so they never roll back or break core clinic operations.
 */
async function sendEmailSafely({ to, subject, html }) {
  if (!resend) {
    console.info(`[Email skipped - RESEND_API_KEY not configured] To: ${to} | Subject: ${subject}`);
    return { sent: false, skipped: true };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: config.resend.from,
      to,
      subject,
      html,
    });

    if (error) {
      console.error(`[Email error] To: ${to} | Subject: ${subject} |`, error.message || error);
      return { sent: false, error };
    }

    return { sent: true, id: data?.id };
  } catch (err) {
    console.error(`[Email exception] To: ${to} | Subject: ${subject} |`, err.message);
    return { sent: false, error: err };
  }
}

/**
 * Sends an onboarding welcome email when a user registers as a PATIENT or DOCTOR.
 */
async function sendOnboardingEmail({ to, name, role, specialization }) {
  const safeName = escapeHtml(name);
  const safeSpec = escapeHtml(specialization);
  const isDoctor = role === 'DOCTOR';
  const roleCopy = isDoctor
    ? `Your doctor account (${safeSpec}) is ready. You can now review incoming appointment requests, inspect authorized patient profiles, and add consultation notes.`
    : 'Your patient account is ready. Complete your health profile, search doctors by specialization, book appointments, and store your medical reports securely.';

  return sendEmailSafely({
    to,
    subject: `Welcome to CarePin Clinic, ${name}`,
    html: `
      <div style="font-family: Arial, sans-serif; color: #1a1a1a; max-width: 560px; margin: 0 auto; padding: 24px; border: 2px solid #1a1a1a; border-radius: 16px; background: #fffbf2;">
        <h2 style="margin-top: 0; color: #0d9488;">Welcome to CarePin Clinic</h2>
        <p>Hi ${safeName},</p>
        <p>${roleCopy}</p>
        <p style="margin-top: 24px; font-size: 13px; color: #4a4a4a;">Thank you for joining CarePin Clinic Management.</p>
      </div>
    `,
  });
}

/**
 * Notifies a doctor when a patient requests a new appointment.
 */
async function sendNewAppointmentEmail({ doctorEmail, doctorName, patientName, appointmentDate, reason }) {
  const safeDoctor = escapeHtml(doctorName);
  const safePatient = escapeHtml(patientName);
  const safeReason = escapeHtml(reason);

  return sendEmailSafely({
    to: doctorEmail,
    subject: `New Appointment Request from ${patientName}`,
    html: `
      <div style="font-family: Arial, sans-serif; color: #1a1a1a; max-width: 560px; margin: 0 auto; padding: 24px; border: 2px solid #1a1a1a; border-radius: 16px; background: #fffbf2;">
        <h2 style="margin-top: 0; color: #0d9488;">New Appointment Request</h2>
        <p>Dr. ${safeDoctor},</p>
        <p><strong>${safePatient}</strong> has requested an appointment with you.</p>
        <ul>
          <li><strong>Date & Time:</strong> ${new Date(appointmentDate).toUTCString()}</li>
          <li><strong>Reason:</strong> ${safeReason}</li>
        </ul>
        <p>Please sign in to your CarePin dashboard to accept or reject this request.</p>
      </div>
    `,
  });
}

/**
 * Notifies a patient when their appointment is ACCEPTED or REJECTED.
 */
async function sendAppointmentStatusEmail({ patientEmail, patientName, doctorName, appointmentDate, status }) {
  const safePatient = escapeHtml(patientName);
  const safeDoctor = escapeHtml(doctorName);
  const isAccepted = status === 'ACCEPTED';
  const badgeColor = isAccepted ? '#0d9488' : '#e11d48';
  const statusLabel = isAccepted ? 'Accepted' : 'Rejected';

  return sendEmailSafely({
    to: patientEmail,
    subject: `Appointment ${statusLabel} by Dr. ${doctorName}`,
    html: `
      <div style="font-family: Arial, sans-serif; color: #1a1a1a; max-width: 560px; margin: 0 auto; padding: 24px; border: 2px solid #1a1a1a; border-radius: 16px; background: #fffbf2;">
        <h2 style="margin-top: 0; color: ${badgeColor};">Appointment ${statusLabel}</h2>
        <p>Hi ${safePatient},</p>
        <p>Your appointment with <strong>Dr. ${safeDoctor}</strong> scheduled for <strong>${new Date(appointmentDate).toUTCString()}</strong> has been <strong>${status}</strong>.</p>
        <p>${isAccepted ? 'Dr. ' + safeDoctor + ' can now review your health profile and uploaded reports ahead of your visit.' : 'You may book a new appointment with another available doctor from your dashboard.'}</p>
      </div>
    `,
  });
}

module.exports = {
  sendOnboardingEmail,
  sendNewAppointmentEmail,
  sendAppointmentStatusEmail,
};
