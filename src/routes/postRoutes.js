const express = require('express');
const router = express.Router();
const postService = require('../services/postService');
const { protect } = require('../middleware/authMiddleware');
const AppError = require('../utils/AppError');

const catchAsync = (fn) => (req, res, next) => {
  fn(req, res, next).catch(next);
};


router.post('/posts', protect, catchAsync(async (req, res) => {
  const { text, tags } = req.body;
  
  if (!text) {
    throw new AppError('VALIDATION_ERROR', 'Text is required', 400);
  }

  const post = await postService.createPost(req.user.id, text, tags);

  res.status(201).json({
    status: 'success',
    data: post
  });
}));

router.get('/feed', protect, catchAsync(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  
  const feed = await postService.getFeed(req.user.id, page, limit);

  res.status(200).json({
    status: 'success',
    data: feed
  });
}));

router.post('/follow', protect, catchAsync(async (req, res) => {
  const { targetUserId } = req.body;

  if (!targetUserId) {
    throw new AppError('VALIDATION_ERROR', 'targetUserId is required', 400);
  }

  const result = await postService.followUser(req.user.id, targetUserId);

  res.status(200).json({
    status: 'success',
    data: result
  });
}));

router.post('/posts/:id/like', protect, catchAsync(async (req, res) => {
  const postId = req.params.id;
  
  const result = await postService.likePost(req.user.id, postId);

  res.status(200).json({
    status: 'success',
    data: result
  });
}));

module.exports = router;