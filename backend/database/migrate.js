const fs = require('fs');
const path = require('path');
const pool = require('../src/config/db');
const config = require('../src/config/env');

/**
 * Runs database/schema.pg.sql against Neon/PostgreSQL to create tables and seed demo doctors.
 */
async function runMigration() {
  const schemaPath = path.join(__dirname, 'schema.pg.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  console.log(
    `[${new Date().toISOString()}] Running PostgreSQL migration against ${config.db.host}:${config.db.port}/${config.db.database}...`
  );

  try {
    await pool.query(sql);
    console.log('PostgreSQL schema migrated successfully.');
  } finally {
    await pool.end();
  }
}

runMigration().catch((err) => {
  console.error('Migration failed:', err.message || err.code || err);
  process.exit(1);
});
