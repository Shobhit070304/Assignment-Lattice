const mysql = require('mysql2/promise');
const config = require('./env');

// Shared MySQL connection pool for efficient query execution across requests
const pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: 'Z',
});

module.exports = pool;
