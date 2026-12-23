import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const required = ['MONGO_URI', 'JWT_SECRET'];
const missing = required.filter((name) => !process.env[name]);

if (missing.length > 0) {
  console.error(`Missing environment variables: ${missing.join(', ')}`);
  console.error('Copy .env.example to .env in the server folder and fill it in.');
  process.exit(1);
}

const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && (process.env.JWT_SECRET.startsWith('change-me') || process.env.JWT_SECRET.length < 32)) {
  console.error('JWT_SECRET must be your own random string of at least 32 characters in production.');
  process.exit(1);
}

export const env = {
  isProduction,
  port: Number(process.env.PORT) || 5050,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((url) => url.trim()),
  adminEmail: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || '',
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
};
