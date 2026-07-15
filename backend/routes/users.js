const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// Get user profile
router.get('/:id', async (req, res) => {
  try {
    const [users] = await db.query('SELECT id, username, bio, created_at FROM users WHERE id = ?', [req.params.id]);
    if (users.length === 0) return res.status(404).json({ msg: 'User not found' });
    
    const [posts] = await db.query('SELECT * FROM posts WHERE user_id = ? ORDER BY created_at DESC', [req.params.id]);
    const [followers] = await db.query('SELECT COUNT(*) as count FROM follows WHERE following_id = ?', [req.params.id]);
    const [following] = await db.query('SELECT COUNT(*) as count FROM follows WHERE follower_id = ?', [req.params.id]);

    res.json({
      user: users[0],
      posts,
      followers: followers[0].count,
      following: following[0].count
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Follow / Unfollow user
router.post('/:id/follow', auth, async (req, res) => {
  if (req.user.id.toString() === req.params.id) {
    return res.status(400).json({ msg: 'You cannot follow yourself' });
  }
  try {
    const [follows] = await db.query('SELECT * FROM follows WHERE follower_id = ? AND following_id = ?', [req.user.id, req.params.id]);
    if (follows.length > 0) {
      await db.query('DELETE FROM follows WHERE follower_id = ? AND following_id = ?', [req.user.id, req.params.id]);
      res.json({ msg: 'User unfollowed' });
    } else {
      await db.query('INSERT INTO follows (follower_id, following_id) VALUES (?, ?)', [req.user.id, req.params.id]);
      res.json({ msg: 'User followed' });
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
