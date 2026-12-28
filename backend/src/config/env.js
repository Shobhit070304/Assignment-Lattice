const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Parses an optional DATABASE_URL (mysql://user:pass@host:port/db?ssl-mode=REQUIRED)
 * while falling back to discrete DB_* environment variables.
 */
function parseDbConfig() {
  const urlString = process.env.DATABASE_URL || process.env.DB_URL || '';
  if (urlString) {
    const parsed = new URL(urlString);
    const sslParam = parsed.searchParams.get('ssl-mode') || parsed.searchParams.get('ssl');
    const useSsl =
      process.env.DB_SSL === 'true' ||
      (sslParam && sslParam.toLowerCase() !== 'disabled' && sslParam.toLowerCase() !== 'false');

    return {
      host: parsed.hostname,
      port: Number(parsed.port || 3306),
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace(/^\//, '') || 'clinic_management',
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
      allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== 'false',
    };
  }

  return {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'clinic_management',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== 'false',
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
