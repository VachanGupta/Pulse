const express = require('express');
const router = express.Router();
const authService = require('../services/authService');
const AppError = require('../utils/AppError');

const catchAsync = (fn) => (req, res, next) => {
  fn(req, res, next).catch(next);
};

router.post('/register', catchAsync(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    throw new AppError('VALIDATION_ERROR', 'Missing required fields', 400);
  }
  if (password.length < 8) {
    throw new AppError('VALIDATION_ERROR', 'Password must be at least 8 chars', 400);
  }

  const result = await authService.register(name, email.toLowerCase(), password);

  res.status(201).json({
    status: 'success',
    data: result
  });
}));

router.post('/login', catchAsync(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError('VALIDATION_ERROR', 'Missing email or password', 400);
  }

  const result = await authService.login(email.toLowerCase(), password);

  res.status(200).json({
    status: 'success',
    data: result
  });
}));

module.exports = router;