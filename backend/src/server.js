const app = require('./app');
const config = require('./config/env');
const pool = require('./config/db');

async function startServer() {
  try {
    // Verify PostgreSQL connectivity before accepting traffic
    await pool.query('SELECT 1');
    console.log(
      `[${new Date().toISOString()}] Neon/PostgreSQL connected (${config.db.host}:${config.db.port}/${config.db.database}, ssl=${Boolean(config.db.ssl)}).`
    );
  } catch (err) {
    console.warn(
      `[${new Date().toISOString()}] Warning: Could not verify PostgreSQL connection at startup:`,
      err.message || err.code || err
    );
  }

  app.listen(config.port, '0.0.0.0', () => {
    console.log(`Clinic Management API listening on http://localhost:${config.port}`);
    console.log(`Swagger UI available at http://localhost:${config.port}/api-docs`);
  });
}

startServer();
