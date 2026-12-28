const pool = require('../config/db');
const AppError = require('../utils/AppError');
const {
  sendNewAppointmentEmail,
  sendAppointmentStatusEmail,
} = require('../services/emailService');

const VALID_STATUSES = new Set(['REQUESTED', 'ACCEPTED', 'REJECTED', 'COMPLETED']);

/**
 * Validates and normalizes an input date to an ISO timestamp string.
 */
function toIsoTimestamp(input) {
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date.toISOString();
}

/**
 * POST /api/appointments
 * Patient requests an appointment with a doctor (defaults to REQUESTED).
 */
async function createAppointment(req, res, next) {
  try {
    const { doctorId, appointmentDate, reason } = req.body;

    const parsedDoctorId = Number(doctorId);
    if (!Number.isInteger(parsedDoctorId) || parsedDoctorId <= 0) {
      return next(new AppError('Valid doctorId is required.', 400));
    }

    const formattedDate = toIsoTimestamp(appointmentDate);
    if (!formattedDate) {
      return next(new AppError('Valid appointmentDate is required.', 400));
    }

    if (!reason || !String(reason).trim()) {
      return next(new AppError('Appointment reason is required.', 400));
    }
    const cleanReason = String(reason).trim().slice(0, 500);

    // Ensure the target user exists and is a DOCTOR
    const { rows: doctors } = await pool.query(
      `SELECT u.id, u.name, u.email, d.specialization
       FROM users u
       INNER JOIN doctor_profiles d ON d.user_id = u.id
       WHERE u.id = $1 AND u.role = 'DOCTOR'`,
      [parsedDoctorId]
    );

    if (doctors.length === 0) {
      return next(new AppError('Doctor not found.', 404));
    }
    const doctor = doctors[0];

    const inserted = await pool.query(
      `INSERT INTO appointments (patient_id, doctor_id, appointment_date, reason, status)
       VALUES ($1, $2, $3, $4, 'REQUESTED')
       RETURNING id`,
      [req.user.id, parsedDoctorId, formattedDate, cleanReason]
    );

    const { rows } = await pool.query(
      `SELECT a.id, a.patient_id AS "patientId", a.doctor_id AS "doctorId",
              a.appointment_date AS "appointmentDate", a.reason, a.status,
              a.created_at AS "createdAt", a.updated_at AS "updatedAt",
              p.name AS "patientName", p.email AS "patientEmail",
              doc.name AS "doctorName", doc.email AS "doctorEmail",
              dp.specialization AS "doctorSpecialization",
              0::int AS "noteCount"
       FROM appointments a
       INNER JOIN users p ON p.id = a.patient_id
       INNER JOIN users doc ON doc.id = a.doctor_id
       LEFT JOIN doctor_profiles dp ON dp.user_id = doc.id
       WHERE a.id = $1`,
      [inserted.rows[0].id]
    );

    // Send email notification safely; failures do not affect appointment creation
    await sendNewAppointmentEmail({
      doctorEmail: doctor.email,
      doctorName: doctor.name,
      patientName: req.user.name,
      appointmentDate: formattedDate,
      reason: cleanReason,
    });

    return res.status(201).json({
      success: true,
      message: 'Appointment requested successfully.',
      appointment: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/appointments
 * Lists appointments belonging to the authenticated patient or doctor.
 */
async function listAppointments(req, res, next) {
  try {
    const statusFilter = req.query.status ? String(req.query.status).toUpperCase() : '';
    if (statusFilter && !VALID_STATUSES.has(statusFilter)) {
      return next(new AppError('Invalid status filter.', 400));
    }

    const ownerColumn = req.user.role === 'DOCTOR' ? 'a.doctor_id' : 'a.patient_id';
    const params = [req.user.id];

    let query = `
      SELECT a.id, a.patient_id AS "patientId", a.doctor_id AS "doctorId",
             a.appointment_date AS "appointmentDate", a.reason, a.status,
             a.created_at AS "createdAt", a.updated_at AS "updatedAt",
             p.name AS "patientName", p.email AS "patientEmail",
             doc.name AS "doctorName", doc.email AS "doctorEmail",
             dp.specialization AS "doctorSpecialization",
             COUNT(dn.id)::int AS "noteCount"
      FROM appointments a
      INNER JOIN users p ON p.id = a.patient_id
      INNER JOIN users doc ON doc.id = a.doctor_id
      LEFT JOIN doctor_profiles dp ON dp.user_id = doc.id
      LEFT JOIN doctor_notes dn ON dn.appointment_id = a.id
      WHERE ${ownerColumn} = $1
    `;

    if (statusFilter) {
      query += ' AND a.status = $2';
      params.push(statusFilter);
    }

    query += `
      GROUP BY a.id, p.name, p.email, doc.name, doc.email, dp.specialization
      ORDER BY a.appointment_date DESC, a.created_at DESC
    `;

    const { rows: appointments } = await pool.query(query, params);
    return res.json({ success: true, appointments });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/appointments/:id/status
 * Allows the assigned doctor to transition:
 *   REQUESTED -> ACCEPTED | REJECTED
 *   ACCEPTED  -> COMPLETED (only if at least one doctor note exists)
 */
async function updateAppointmentStatus(req, res, next) {
  try {
    const appointmentId = Number(req.params.id);
    if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
      return next(new AppError('Invalid appointment ID.', 400));
    }

    const nextStatus = req.body.status ? String(req.body.status).toUpperCase() : '';
    if (!['ACCEPTED', 'REJECTED', 'COMPLETED'].includes(nextStatus)) {
      return next(new AppError('Status must be ACCEPTED, REJECTED, or COMPLETED.', 400));
    }

    const { rows } = await pool.query(
      `SELECT a.*, p.name AS "patientName", p.email AS "patientEmail",
              doc.name AS "doctorName", doc.email AS "doctorEmail"
       FROM appointments a
       INNER JOIN users p ON p.id = a.patient_id
       INNER JOIN users doc ON doc.id = a.doctor_id
       WHERE a.id = $1`,
      [appointmentId]
    );

    if (rows.length === 0) {
      return next(new AppError('Appointment not found.', 404));
    }

    const appointment = rows[0];

    // Only the assigned doctor can manage the appointment
    if (appointment.doctor_id !== req.user.id) {
      return next(new AppError('Only the assigned doctor can update this appointment status.', 403));
    }

    // Validate status state machine transitions
    if (appointment.status === 'REQUESTED') {
      if (!['ACCEPTED', 'REJECTED'].includes(nextStatus)) {
        return next(new AppError('A REQUESTED appointment can only be ACCEPTED or REJECTED.', 400));
      }
    } else if (appointment.status === 'ACCEPTED') {
      if (nextStatus !== 'COMPLETED') {
        return next(new AppError('An ACCEPTED appointment can only be marked COMPLETED.', 400));
      }

      // Enforce business rule: doctor notes are required before marking COMPLETED
      const { rows: noteCountRows } = await pool.query(
        'SELECT COUNT(*)::int AS count FROM doctor_notes WHERE appointment_id = $1',
        [appointmentId]
      );
      if (Number(noteCountRows[0].count) === 0) {
        return next(
          new AppError('An appointment can only be marked COMPLETED once you have added doctor notes.', 400)
        );
      }
    } else {
      return next(
        new AppError(`Cannot change status from ${appointment.status} to ${nextStatus}.`, 400)
      );
    }

    await pool.query(
      'UPDATE appointments SET status = $1, updated_at = NOW() WHERE id = $2',
      [nextStatus, appointmentId]
    );

    // Email failures must never undo a successful appointment status update
    if (nextStatus === 'ACCEPTED' || nextStatus === 'REJECTED') {
      await sendAppointmentStatusEmail({
        patientEmail: appointment.patientEmail,
        patientName: appointment.patientName,
        doctorName: appointment.doctorName,
        appointmentDate: appointment.appointment_date,
        status: nextStatus,
      });
    }

    const { rows: updatedRows } = await pool.query(
      `SELECT a.id, a.patient_id AS "patientId", a.doctor_id AS "doctorId",
              a.appointment_date AS "appointmentDate", a.reason, a.status,
              a.created_at AS "createdAt", a.updated_at AS "updatedAt",
              p.name AS "patientName", p.email AS "patientEmail",
              doc.name AS "doctorName", doc.email AS "doctorEmail",
              dp.specialization AS "doctorSpecialization",
              (SELECT COUNT(*)::int FROM doctor_notes dn WHERE dn.appointment_id = a.id) AS "noteCount"
       FROM appointments a
       INNER JOIN users p ON p.id = a.patient_id
       INNER JOIN users doc ON doc.id = a.doctor_id
       LEFT JOIN doctor_profiles dp ON dp.user_id = doc.id
       WHERE a.id = $1`,
      [appointmentId]
    );

    return res.json({
      success: true,
      message: `Appointment marked as ${nextStatus}.`,
      appointment: updatedRows[0],
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createAppointment,
  listAppointments,
  updateAppointmentStatus,
};
