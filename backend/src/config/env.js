// backend/src/config/env.js
// Validate and export required environment variables.
// The application will exit immediately if any required variable is missing.
// Set env vars via your platform (system env, docker, k8s secrets, systemd, etc.)


const required = [
  'PORT',
  'MONGO_URI',
  'JWT_SECRET'
];

const missing = required.filter(k => !process.env[k]);

if (missing.length) {
  console.error('Missing required environment variables:', missing.join(', '));
  process.exit(1);
}

module.exports = {
  PORT: process.env.PORT,
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  ALLOW_ADMIN_OVERRIDE: process.env.ALLOW_ADMIN_OVERRIDE === 'true'
};
