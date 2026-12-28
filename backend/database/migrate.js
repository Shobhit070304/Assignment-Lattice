const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const config = require('../src/config/env');

/**
 * Runs database/schema.sql against MySQL to create the database and tables.
 * Safe to re-run (uses CREATE DATABASE/TABLE IF NOT EXISTS).
 */
async function runMigration() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  let sql = fs.readFileSync(schemaPath, 'utf8');
  const isDefaultDb = config.db.database === 'clinic_management';

  console.log(
    `[${new Date().toISOString()}] Running migration against ${config.db.host}:${config.db.port}/${config.db.database}...`
  );

  // Managed cloud MySQL providers (e.g. Aiven/Railway) often pre-create a named database
  // without granting CREATE DATABASE privileges, so adapt the header when DB_NAME differs.
  if (!isDefaultDb) {
    sql = sql
      .replace(/CREATE DATABASE IF NOT EXISTS[\s\S]*?;/i, '')
      .replace(/USE\s+clinic_management\s*;/i, '');
  }

  const connection = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    ...(isDefaultDb ? {} : { database: config.db.database }),
    allowPublicKeyRetrieval: config.db.allowPublicKeyRetrieval,
    ...(config.db.ssl ? { ssl: config.db.ssl } : {}),
    multipleStatements: true,
  });

  try {
    await connection.query(sql);
    console.log('Database schema migrated successfully.');
  } finally {
    await connection.end();
  }
}

runMigration().catch((err) => {
  console.error('Migration failed:', err.message || err.code || err);
  process.exit(1);
});
