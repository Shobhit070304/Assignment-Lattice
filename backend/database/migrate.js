const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

/**
 * Runs database/schema.sql against MySQL to create the database and tables.
 * Safe to re-run (uses CREATE DATABASE/TABLE IF NOT EXISTS).
 */
async function runMigration() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== 'false',
    ...(process.env.DB_SSL === 'true' ? { ssl: { rejectUnauthorized: false } } : {}),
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
