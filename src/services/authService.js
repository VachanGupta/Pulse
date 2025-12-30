const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/db');
const config = require('../config/env');
const AppError = require('../utils/AppError');

const signToken = (userId) => {
  return jwt.sign({ sub: userId }, config.jwt.secret, {
    expiresIn: parseInt(config.jwt.expiresIn, 10)
  });
};

exports.register = async (name, email, password) => {
  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) {
    throw new AppError('CONFLICT', 'Email already registered', 409);
  }

  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);

  const userId = uuidv4();
  const conn = await pool.getConnection();

  try {
    await conn.query(
      'INSERT INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?)',
      [userId, name, email, hash]
    );
  } finally {
    conn.release();
  }

  const token = signToken(userId);

  return {
    token,
    user: { id: userId, name, email }
  };
};

exports.login = async (email, password) => {
  const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  const user = users[0];

  if (!user) {
    throw new AppError('AUTH_ERROR', 'Invalid credentials', 401);
  }

  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) {
    throw new AppError('AUTH_ERROR', 'Invalid credentials', 401);
  }

  const token = signToken(user.id);

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email }
  };
};