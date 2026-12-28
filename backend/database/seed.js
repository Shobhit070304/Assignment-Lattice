const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');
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
 * Seeds 3 dummy doctor accounts idempotently in Neon/PostgreSQL.
 */
async function seedDoctors() {
  console.log(
    `[${new Date().toISOString()}] Seeding demo doctors into ${config.db.host}:${config.db.port}/${config.db.database}...`
  );

  const client = await pool.connect();
  try {
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

    for (const doc of DEMO_DOCTORS) {
      await client.query('BEGIN');
      try {
        const existing = await client.query('SELECT id FROM users WHERE email = $1', [doc.email]);

        let userId;
        if (existing.rows.length > 0) {
          userId = existing.rows[0].id;
        } else {
          const inserted = await client.query(
            'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id',
            [doc.name, doc.email, passwordHash, 'DOCTOR']
          );
          userId = inserted.rows[0].id;
        }

        await client.query(
          `INSERT INTO doctor_profiles (user_id, specialization)
           VALUES ($1, $2)
           ON CONFLICT (user_id) DO UPDATE SET specialization = EXCLUDED.specialization`,
          [userId, doc.specialization]
        );

        await client.query('COMMIT');
        console.log(`Seeded doctor: ${doc.name} (${doc.specialization}) -> ${doc.email}`);
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      }
    }

    console.log(`Demo doctors ready. Default password: ${DEMO_PASSWORD}`);
  } finally {
    client.release();
    await pool.end();
  }
}

seedDoctors().catch((err) => {
  console.error('Seed failed:', err.message || err.code || err);
  process.exit(1);
});
