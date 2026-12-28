const pool = require('../config/db');

/**
 * GET /api/doctors?specialization=...
 * Searches doctors by specialization (returns all doctors if no filter is given).
 */
async function searchDoctors(req, res, next) {
  try {
    const specialization = req.query.specialization
      ? String(req.query.specialization).trim()
      : '';

    let query = `
      SELECT u.id, u.name, u.email, d.specialization, u.created_at AS createdAt
      FROM users u
      INNER JOIN doctor_profiles d ON d.user_id = u.id
      WHERE u.role = 'DOCTOR'
    `;
    const params = [];

    if (specialization) {
      query += ' AND LOWER(d.specialization) LIKE LOWER(?)';
      params.push(`%${specialization}%`);
    }

    query += ' ORDER BY u.name ASC';

    const [doctors] = await pool.query(query, params);
    return res.json({ success: true, doctors });
  } catch (err) {
    return next(err);
  }
}

module.exports = { searchDoctors };
