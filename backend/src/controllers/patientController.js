const pool = require('../config/db');
const AppError = require('../utils/AppError');

const VALID_BLOOD_GROUPS = new Set(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']);

/**
 * GET /api/patients/me
 * Returns the authenticated patient's health profile.
 */
async function getMyProfile(req, res, next) {
  try {
    const { rows } = await pool.query(
      `SELECT u.id, u.name, u.email,
              TO_CHAR(p.date_of_birth, 'YYYY-MM-DD') AS "dateOfBirth",
              p.blood_group AS "bloodGroup",
              p.allergies,
              p.updated_at AS "updatedAt"
       FROM users u
       LEFT JOIN patient_profiles p ON p.user_id = u.id
       WHERE u.id = $1 AND u.role = 'PATIENT'`,
      [req.user.id]
    );

    if (rows.length === 0) {
      return next(new AppError('Patient profile not found.', 404));
    }

    return res.json({ success: true, profile: rows[0] });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/patients/me
 * Updates the authenticated patient's date of birth, blood group, and allergies.
 */
async function updateMyProfile(req, res, next) {
  try {
    const { dateOfBirth, bloodGroup, allergies } = req.body;

    let normalizedDob = null;
    if (dateOfBirth !== undefined && dateOfBirth !== null && dateOfBirth !== '') {
      const parsed = new Date(dateOfBirth);
      if (Number.isNaN(parsed.getTime())) {
        return next(new AppError('Invalid dateOfBirth format. Use YYYY-MM-DD.', 400));
      }
      normalizedDob = parsed.toISOString().slice(0, 10);
    }

    let normalizedBlood = null;
    if (bloodGroup !== undefined && bloodGroup !== null && String(bloodGroup).trim() !== '') {
      normalizedBlood = String(bloodGroup).trim().toUpperCase();
      if (!VALID_BLOOD_GROUPS.has(normalizedBlood)) {
        return next(new AppError('Invalid blood group. Expected A+, A-, B+, B-, AB+, AB-, O+, or O-.', 400));
      }
    }

    const normalizedAllergies =
      allergies !== undefined && allergies !== null ? String(allergies).trim() : null;

    await pool.query(
      `INSERT INTO patient_profiles (user_id, date_of_birth, blood_group, allergies)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id) DO UPDATE SET
         date_of_birth = EXCLUDED.date_of_birth,
         blood_group = EXCLUDED.blood_group,
         allergies = EXCLUDED.allergies,
         updated_at = NOW()`,
      [req.user.id, normalizedDob, normalizedBlood, normalizedAllergies]
    );

    const { rows } = await pool.query(
      `SELECT u.id, u.name, u.email,
              TO_CHAR(p.date_of_birth, 'YYYY-MM-DD') AS "dateOfBirth",
              p.blood_group AS "bloodGroup",
              p.allergies,
              p.updated_at AS "updatedAt"
       FROM users u
       LEFT JOIN patient_profiles p ON p.user_id = u.id
       WHERE u.id = $1`,
      [req.user.id]
    );

    return res.json({
      success: true,
      message: 'Health profile updated.',
      profile: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/patients/:patientId
 * Allows a patient to view their own profile, or a doctor to view a patient's profile
 * ONLY if the doctor has an ACCEPTED or COMPLETED appointment with that patient.
 */
async function getPatientProfileById(req, res, next) {
  try {
    const patientId = Number(req.params.patientId);
    if (!Number.isInteger(patientId) || patientId <= 0) {
      return next(new AppError('Invalid patient ID.', 400));
    }

    if (req.user.role === 'PATIENT' && req.user.id !== patientId) {
      return next(new AppError('Patients can only view their own profile.', 403));
    }

    if (req.user.role === 'DOCTOR') {
      // Enforce strict doctor access rule: at least one ACCEPTED or COMPLETED appointment
      const { rows: authorizedAppts } = await pool.query(
        `SELECT id FROM appointments
         WHERE doctor_id = $1 AND patient_id = $2 AND status IN ('ACCEPTED', 'COMPLETED')
         LIMIT 1`,
        [req.user.id, patientId]
      );

      if (authorizedAppts.length === 0) {
        return next(
          new AppError(
            'Access denied. Doctors can view a patient profile only with an accepted or completed appointment.',
            403
          )
        );
      }
    }

    const { rows } = await pool.query(
      `SELECT u.id, u.name, u.email,
              TO_CHAR(p.date_of_birth, 'YYYY-MM-DD') AS "dateOfBirth",
              p.blood_group AS "bloodGroup",
              p.allergies,
              p.updated_at AS "updatedAt"
       FROM users u
       LEFT JOIN patient_profiles p ON p.user_id = u.id
       WHERE u.id = $1 AND u.role = 'PATIENT'`,
      [patientId]
    );

    if (rows.length === 0) {
      return next(new AppError('Patient not found.', 404));
    }

    return res.json({ success: true, profile: rows[0] });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getMyProfile, updateMyProfile, getPatientProfileById };
