const app = require('./app');
const config = require('./config/env');
const pool = require('./config/db');

async function startServer() {
  try {
    // Verify MySQL connectivity before accepting traffic
    await pool.query('SELECT 1');
    console.log('MySQL connection pool established.');
  } catch (err) {
    console.warn('Warning: Could not verify MySQL connection at startup:', err.message);
  }

  app.listen(config.port, () => {
    console.log(`Clinic Management API listening on http://localhost:${config.port}`);
    console.log(`Swagger UI available at http://localhost:${config.port}/api-docs`);
  });
}

startServer();
