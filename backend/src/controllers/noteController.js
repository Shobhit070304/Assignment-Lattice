const pool = require('../config/db');
const AppError = require('../utils/AppError');

/**
 * POST /api/appointments/:appointmentId/notes
 * Allows the assigned doctor to add a note to an ACCEPTED or COMPLETED appointment.
 */
async function addDoctorNote(req, res, next) {
  try {
    const appointmentId = Number(req.params.appointmentId);
    if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
      return next(new AppError('Invalid appointment ID.', 400));
    }

    const noteText = req.body.note ? String(req.body.note).trim() : '';
    if (!noteText) {
      return next(new AppError('Note content is required.', 400));
    }

    const { rows: apptRows } = await pool.query('SELECT * FROM appointments WHERE id = $1', [appointmentId]);
    if (apptRows.length === 0) {
      return next(new AppError('Appointment not found.', 404));
    }

    const appointment = apptRows[0];
    if (appointment.doctor_id !== req.user.id) {
      return next(new AppError('Only the assigned doctor can add notes to this appointment.', 403));
    }

    if (!['ACCEPTED', 'COMPLETED'].includes(appointment.status)) {
      return next(
        new AppError('Doctor notes can only be added to ACCEPTED or COMPLETED appointments.', 400)
      );
    }

    const inserted = await pool.query(
      'INSERT INTO doctor_notes (appointment_id, doctor_id, note) VALUES ($1, $2, $3) RETURNING id',
      [appointmentId, req.user.id, noteText]
    );

    const { rows } = await pool.query(
      `SELECT dn.id, dn.appointment_id AS "appointmentId", dn.doctor_id AS "doctorId",
              dn.note, dn.created_at AS "createdAt", dn.updated_at AS "updatedAt",
              u.name AS "doctorName"
       FROM doctor_notes dn
       INNER JOIN users u ON u.id = dn.doctor_id
       WHERE dn.id = $1`,
      [inserted.rows[0].id]
    );

    return res.status(201).json({
      success: true,
      message: 'Doctor note added.',
      note: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/appointments/:appointmentId/notes
 * Allows the appointment's patient or assigned doctor to read consultation notes.
 */
async function getAppointmentNotes(req, res, next) {
  try {
    const appointmentId = Number(req.params.appointmentId);
    if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
      return next(new AppError('Invalid appointment ID.', 400));
    }

    const { rows: apptRows } = await pool.query('SELECT * FROM appointments WHERE id = $1', [appointmentId]);
    if (apptRows.length === 0) {
      return next(new AppError('Appointment not found.', 404));
    }

    const appointment = apptRows[0];
    const isPatient = req.user.role === 'PATIENT' && appointment.patient_id === req.user.id;
    const isAssignedDoctor = req.user.role === 'DOCTOR' && appointment.doctor_id === req.user.id;

    if (!isPatient && !isAssignedDoctor) {
      return next(new AppError('You are not authorized to view notes for this appointment.', 403));
    }

    const { rows: notes } = await pool.query(
      `SELECT dn.id, dn.appointment_id AS "appointmentId", dn.doctor_id AS "doctorId",
              dn.note, dn.created_at AS "createdAt", dn.updated_at AS "updatedAt",
              u.name AS "doctorName"
       FROM doctor_notes dn
       INNER JOIN users u ON u.id = dn.doctor_id
       WHERE dn.appointment_id = $1
       ORDER BY dn.created_at ASC`,
      [appointmentId]
    );

    return res.json({ success: true, notes });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/notes/:noteId
 * Allows only the authoring doctor to edit a note. Patients are blocked (403).
 */
async function updateDoctorNote(req, res, next) {
  try {
    const noteId = Number(req.params.noteId);
    if (!Number.isInteger(noteId) || noteId <= 0) {
      return next(new AppError('Invalid note ID.', 400));
    }

    const noteText = req.body.note ? String(req.body.note).trim() : '';
    if (!noteText) {
      return next(new AppError('Note content is required.', 400));
    }

    const { rows } = await pool.query('SELECT * FROM doctor_notes WHERE id = $1', [noteId]);
    if (rows.length === 0) {
      return next(new AppError('Doctor note not found.', 404));
    }

    if (rows[0].doctor_id !== req.user.id) {
      return next(new AppError('Only the authoring doctor can edit this note.', 403));
    }

    await pool.query(
      'UPDATE doctor_notes SET note = $1, updated_at = NOW() WHERE id = $2',
      [noteText, noteId]
    );

    const { rows: updated } = await pool.query(
      `SELECT dn.id, dn.appointment_id AS "appointmentId", dn.doctor_id AS "doctorId",
              dn.note, dn.created_at AS "createdAt", dn.updated_at AS "updatedAt",
              u.name AS "doctorName"
       FROM doctor_notes dn
       INNER JOIN users u ON u.id = dn.doctor_id
       WHERE dn.id = $1`,
      [noteId]
    );

    return res.json({ success: true, message: 'Doctor note updated.', note: updated[0] });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/notes/:noteId
 * Allows only the authoring doctor to delete a note (unless it is the sole note on a COMPLETED appointment).
 */
async function deleteDoctorNote(req, res, next) {
  try {
    const noteId = Number(req.params.noteId);
    if (!Number.isInteger(noteId) || noteId <= 0) {
      return next(new AppError('Invalid note ID.', 400));
    }

    const { rows } = await pool.query(
      `SELECT dn.*, a.status AS "appointmentStatus"
       FROM doctor_notes dn
       INNER JOIN appointments a ON a.id = dn.appointment_id
       WHERE dn.id = $1`,
      [noteId]
    );

    if (rows.length === 0) {
      return next(new AppError('Doctor note not found.', 404));
    }

    const note = rows[0];
    if (note.doctor_id !== req.user.id) {
      return next(new AppError('Only the authoring doctor can delete this note.', 403));
    }

    if (note.appointmentStatus === 'COMPLETED') {
      const { rows: countRows } = await pool.query(
        'SELECT COUNT(*)::int AS count FROM doctor_notes WHERE appointment_id = $1',
        [note.appointment_id]
      );
      if (Number(countRows[0].count) <= 1) {
        return next(
          new AppError('Cannot delete the only note on a COMPLETED appointment.', 400)
        );
      }
    }

    await pool.query('DELETE FROM doctor_notes WHERE id = $1', [noteId]);
    return res.json({ success: true, message: 'Doctor note deleted.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  addDoctorNote,
  getAppointmentNotes,
  updateDoctorNote,
  deleteDoctorNote,
};
