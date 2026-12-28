const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Builds PostgreSQL connection config from DATABASE_URL (e.g. Neon) or discrete env vars.
 */
function parseDbConfig() {
  const connectionString = (process.env.DATABASE_URL || process.env.DB_URL || '').trim();
  if (connectionString) {
    const parsed = new URL(connectionString);
    const isLocal = ['localhost', '127.0.0.1'].includes(parsed.hostname);
    const useSsl = process.env.DB_SSL === 'true' || !isLocal;

    return {
      connectionString,
      host: parsed.hostname,
      port: Number(parsed.port || 5432),
      database: parsed.pathname.replace(/^\//, '') || 'neondb',
      ssl: useSsl ? { rejectUnauthorized: false } : false,
    };
  }

  const host = process.env.PGHOST || process.env.DB_HOST || 'localhost';
  const port = Number(process.env.PGPORT || process.env.DB_PORT || 5432);
  const user = process.env.PGUSER || process.env.DB_USER || 'postgres';
  const password = process.env.PGPASSWORD || process.env.DB_PASSWORD || '';
  const database = process.env.PGDATABASE || process.env.DB_NAME || 'clinic_management';
  const isLocal = ['localhost', '127.0.0.1'].includes(host);
  const useSsl = process.env.DB_SSL === 'true' || !isLocal;

  return {
    host,
    port,
    user,
    password,
    database,
    ssl: useSsl ? { rejectUnauthorized: false } : false,
  };
}

const config = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  db: parseDbConfig(),
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-clinic-secret-change-me-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  resend: {
    apiKey: process.env.RESEND_API_KEY || '',
    from: process.env.EMAIL_FROM || 'CarePin Clinic <onboarding@resend.dev>',
  },
  upload: {
    dir: path.resolve(__dirname, '../../', process.env.UPLOAD_DIR || 'uploads'),
    maxFileSizeBytes: Number(process.env.MAX_FILE_SIZE_MB || 5) * 1024 * 1024,
  },
};

module.exports = config;
