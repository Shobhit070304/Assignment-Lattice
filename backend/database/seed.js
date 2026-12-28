const path = require('path');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const DEMO_DOCTORS = [
  {
    name: 'Dr. Ananya Rao',
    email: 'ananya.rao@carepin.clinic',
    specialization: 'Cardiology',
  },
  {
    name: 'Dr. Vikram Mehta',
    email: 'vikram.mehta@carepin.clinic',
    specialization: 'Dermatology',
  },
  {
    name: 'Dr. Meera Iyer',
    email: 'meera.iyer@carepin.clinic',
    specialization: 'Pediatrics',
  },
];

const DEMO_PASSWORD = process.env.SEED_DOCTOR_PASSWORD || 'Doctor@123';

/**
 * Seeds 3 dummy doctor accounts idempotently (safe to run multiple times).
 */
async function seedDoctors() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'clinic_management',
    allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== 'false',
    ...(process.env.DB_SSL === 'true' ? { ssl: { rejectUnauthorized: false } } : {}),
  });

  try {
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

    for (const doc of DEMO_DOCTORS) {
      await connection.beginTransaction();
      try {
        const [existing] = await connection.query('SELECT id FROM users WHERE email = ?', [
          doc.email,
        ]);

        let userId;
        if (existing.length > 0) {
          userId = existing[0].id;
        } else {
          const [result] = await connection.query(
            'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [doc.name, doc.email, passwordHash, 'DOCTOR']
          );
          userId = result.insertId;
        }

        await connection.query(
          `INSERT INTO doctor_profiles (user_id, specialization)
           VALUES (?, ?)
           ON DUPLICATE KEY UPDATE specialization = VALUES(specialization)`,
          [userId, doc.specialization]
        );

        await connection.commit();
        console.log(`Seeded doctor: ${doc.name} (${doc.specialization}) -> ${doc.email}`);
      } catch (err) {
        await connection.rollback();
        throw err;
      }
    }

    console.log(`Demo doctors ready. Default password: ${DEMO_PASSWORD}`);
  } finally {
    await connection.end();
  }
}

seedDoctors().catch((err) => {
  console.error('Seed failed:', err.message || err.code || err);
  process.exit(1);
});
