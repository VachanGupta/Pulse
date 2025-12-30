const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/db');
const AppError = require('../utils/AppError');

const extractTags = (text) => {
  const regex = /#(\w+)/g;
  const matches = text.match(regex) || [];
  return [...new Set(matches.map(t => t.substring(1).toLowerCase()))];
};

exports.createPost = async (userId, text, providedTags = []) => {
  const postId = uuidv4();
  let finalTags = providedTags.length > 0 ? providedTags : extractTags(text);
  finalTags = finalTags.slice(0, 8);

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    await conn.query(
      'INSERT INTO posts (id, author_id, text) VALUES (?, ?, ?)',
      [postId, userId, text]
    );

    for (const tag of finalTags) {
      const tagId = uuidv4();
      await conn.query(
        'INSERT IGNORE INTO post_tags (id, post_id, tag) VALUES (?, ?, ?)',
        [tagId, postId, tag]
      );
    }

    await conn.commit();

    return { id: postId, author_id: userId, text, tags: finalTags, status: 'published' };

  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};

exports.getFeed = async (userId, page = 1, limit = 20) => {
  const offset = (page - 1) * limit;

  const query = `
    SELECT 
      p.id, p.author_id, u.name as author_name, p.text, p.created_at,
      (SELECT COUNT(*) FROM interactions WHERE post_id = p.id AND type = 'like') as like_count,
      CASE WHEN f.followee_id IS NOT NULL THEN 1 ELSE 0 END as is_following
    FROM posts p
    JOIN users u ON p.author_id = u.id
    LEFT JOIN follows f ON p.author_id = f.followee_id AND f.follower_id = ?
    ORDER BY is_following DESC, p.created_at DESC
    LIMIT ? OFFSET ?
  `;

  const [rows] = await pool.query(query, [userId, parseInt(limit), parseInt(offset)]);

  for (let post of rows) {
    const [tags] = await pool.query('SELECT tag FROM post_tags WHERE post_id = ?', [post.id]);
    post.tags = tags.map(t => t.tag);
  }

  return rows;
};

exports.followUser = async (followerId, targetId) => {
  if (followerId === targetId) throw new AppError('VALIDATION_ERROR', 'Cannot follow self', 400);

  const [users] = await pool.query('SELECT id FROM users WHERE id = ?', [targetId]);
  if (users.length === 0) throw new AppError('NOT_FOUND', 'User not found', 404);

  await pool.query(
    'INSERT IGNORE INTO follows (follower_id, followee_id) VALUES (?, ?)',
    [followerId, targetId]
  );

  return { following: true };
};

exports.likePost = async (userId, postId) => {
  const [posts] = await pool.query('SELECT id FROM posts WHERE id = ?', [postId]);
  if (posts.length === 0) throw new AppError('NOT_FOUND', 'Post not found', 404);

  const interactionId = uuidv4();

  await pool.query(
    'INSERT IGNORE INTO interactions (id, user_id, post_id, type) VALUES (?, ?, ?, ?)',
    [interactionId, userId, postId, 'like']
  );

  const [result] = await pool.query(
    'SELECT COUNT(*) as count FROM interactions WHERE post_id = ? AND type = "like"',
    [postId]
  );
  return { like_count: result[0].count };
};