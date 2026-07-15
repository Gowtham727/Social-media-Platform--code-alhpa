const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// Create a post
router.post('/', auth, async (req, res) => {
  const { content } = req.body;
  try {
    const [result] = await db.query('INSERT INTO posts (user_id, content) VALUES (?, ?)', [req.user.id, content]);
    const [newPost] = await db.query('SELECT * FROM posts WHERE id = ?', [result.insertId]);
    res.json(newPost[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Get all posts (Feed)
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT p.id, p.content, p.created_at, u.username, u.id as user_id,
      (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as like_count
      FROM posts p
      JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
    `;
    const [posts] = await db.query(query);
    res.json(posts);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Like a post
router.post('/:id/like', auth, async (req, res) => {
  try {
    const [likes] = await db.query('SELECT * FROM likes WHERE post_id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (likes.length > 0) {
      await db.query('DELETE FROM likes WHERE post_id = ? AND user_id = ?', [req.params.id, req.user.id]);
      res.json({ msg: 'Post unliked' });
    } else {
      await db.query('INSERT INTO likes (post_id, user_id) VALUES (?, ?)', [req.params.id, req.user.id]);
      res.json({ msg: 'Post liked' });
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Comment on a post
router.post('/:id/comments', auth, async (req, res) => {
  const { content } = req.body;
  try {
    await db.query('INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)', [req.params.id, req.user.id, content]);
    res.json({ msg: 'Comment added' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Get comments for a post
router.get('/:id/comments', async (req, res) => {
  try {
    const [comments] = await db.query(`
      SELECT c.id, c.content, c.created_at, u.username, u.id as user_id
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.post_id = ?
      ORDER BY c.created_at ASC
    `, [req.params.id]);
    res.json(comments);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
