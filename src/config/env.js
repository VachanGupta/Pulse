const dotenv = require('dotenv');
dotenv.config();

const requiredVars = [
  'DB_HOST', 'DB_USER', 'DB_PASS', 'DB_NAME', 'JWT_SECRET'
];

const missingVars = requiredVars.filter((key) => !process.env[key]);

if (missingVars.length > 0) {
  console.error(`[FATAL] Missing required environment variables: ${missingVars.join(', ')}`);
  process.exit(1);
}

module.exports = {
  port: process.env.PORT || 8080,
  nodeEnv: process.env.NODE_ENV || 'development',
  db: {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || 900, // 15 mins
  },
  limits: {
    maxPostLength: 1000,
    maxTags: 8
  }
};