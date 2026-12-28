const { Pool } = require('pg');
const config = require('./env');

// Shared PostgreSQL connection pool (configured for Neon serverless Postgres or local Postgres)
const pool = new Pool({
  ...(config.db.connectionString
    ? { connectionString: config.db.connectionString }
    : {
        host: config.db.host,
        port: config.db.port,
        user: config.db.user,
        password: config.db.password,
        database: config.db.database,
      }),
  ssl: config.db.ssl,
  max: 10,
});

module.exports = pool;
