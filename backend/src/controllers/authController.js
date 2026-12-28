const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const config = require('../config/env');
const AppError = require('../utils/AppError');
const { sendOnboardingEmail } = require('../services/emailService');

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      email: user.email,
      name: user.name,
    },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
}

/**
 * POST /api/auth/register
 * Registers a new PATIENT or DOCTOR and sends an onboarding email via Resend.
 */
async function register(req, res, next) {
  const { name, email, password, role, specialization, dateOfBirth, bloodGroup, allergies } = req.body;

  if (!name || !String(name).trim()) {
    return next(new AppError('Name is required.', 400));
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    return next(new AppError('A valid email address is required.', 400));
  }
  if (!password || String(password).length < 6) {
    return next(new AppError('Password must be at least 6 characters long.', 400));
  }

  const normalizedRole = String(role || '').toUpperCase();
  if (!['PATIENT', 'DOCTOR'].includes(normalizedRole)) {
    return next(new AppError('Role must be either PATIENT or DOCTOR.', 400));
  }

  if (normalizedRole === 'DOCTOR' && (!specialization || !String(specialization).trim())) {
    return next(new AppError('Specialization is required for doctors.', 400));
  }

  const cleanEmail = String(email).trim().toLowerCase();
  const cleanName = String(name).trim();
  const cleanSpec = specialization ? String(specialization).trim() : null;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const existing = await client.query('SELECT id FROM users WHERE email = $1', [cleanEmail]);
    if (existing.rows.length > 0) {
      await client.query('ROLLBACK');
      return next(new AppError('An account with this email already exists.', 409));
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const userResult = await client.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id',
      [cleanName, cleanEmail, passwordHash, normalizedRole]
    );
    const userId = userResult.rows[0].id;

    if (normalizedRole === 'DOCTOR') {
      await client.query(
        'INSERT INTO doctor_profiles (user_id, specialization) VALUES ($1, $2)',
        [userId, cleanSpec]
      );
    } else {
      await client.query(
        'INSERT INTO patient_profiles (user_id, date_of_birth, blood_group, allergies) VALUES ($1, $2, $3, $4)',
        [
          userId,
          dateOfBirth || null,
          bloodGroup ? String(bloodGroup).trim() : null,
          allergies ? String(allergies).trim() : null,
        ]
      );
    }

    await client.query('COMMIT');

    const user = {
      id: userId,
      name: cleanName,
      email: cleanEmail,
      role: normalizedRole,
      ...(normalizedRole === 'DOCTOR' ? { specialization: cleanSpec } : {}),
    };

    const token = signToken(user);

    // Send onboarding email without blocking or failing registration on email errors
    await sendOnboardingEmail({
      to: cleanEmail,
      name: cleanName,
      role: normalizedRole,
      specialization: cleanSpec,
    });

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      user,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    return next(err);
  } finally {
    client.release();
  }
}

/**
 * POST /api/auth/login
 * Verifies user credentials and returns a signed JWT.
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return next(new AppError('Email and password are required.', 400));
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const { rows } = await pool.query(
      `SELECT u.id, u.name, u.email, u.password_hash, u.role, d.specialization
       FROM users u
       LEFT JOIN doctor_profiles d ON d.user_id = u.id
       WHERE u.email = $1`,
      [cleanEmail]
    );

    if (rows.length === 0) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const row = rows[0];
    const isMatch = await bcrypt.compare(String(password), row.password_hash);
    if (!isMatch) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const user = {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      ...(row.role === 'DOCTOR' ? { specialization: row.specialization } : {}),
    };

    const token = signToken(user);

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/auth/me
 * Returns the authenticated user's account and role profile details.
 */
async function getMe(req, res, next) {
  try {
    const { rows } = await pool.query(
      `SELECT u.id, u.name, u.email, u.role, u.created_at AS "createdAt",
              d.specialization,
              TO_CHAR(p.date_of_birth, 'YYYY-MM-DD') AS "dateOfBirth",
              p.blood_group AS "bloodGroup",
              p.allergies
       FROM users u
       LEFT JOIN doctor_profiles d ON d.user_id = u.id
       LEFT JOIN patient_profiles p ON p.user_id = u.id
       WHERE u.id = $1`,
      [req.user.id]
    );

    if (rows.length === 0) {
      return next(new AppError('User not found.', 404));
    }

    const row = rows[0];
    const user = {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      createdAt: row.createdAt,
      ...(row.role === 'DOCTOR'
        ? { specialization: row.specialization }
        : {
            dateOfBirth: row.dateOfBirth,
            bloodGroup: row.bloodGroup,
            allergies: row.allergies,
          }),
    };

    return res.json({ success: true, user });
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login, getMe };
