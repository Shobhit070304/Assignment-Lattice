const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const config = require('../src/config/env');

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
  console.log(
    `[${new Date().toISOString()}] Seeding demo doctors into ${config.db.host}:${config.db.port}/${config.db.database}...`
  );
  const connection = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    database: config.db.database,
    allowPublicKeyRetrieval: config.db.allowPublicKeyRetrieval,
    ...(config.db.ssl ? { ssl: config.db.ssl } : {}),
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
