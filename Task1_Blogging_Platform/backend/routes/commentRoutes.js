const express = require('express');
const Comment = require('../models/Comment');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// @route GET /api/comments/post/:postId  (public - list comments for a post)
router.get('/post/:postId', async (req, res) => {
  const comments = await Comment.find({ post: req.params.postId, approved: true }).sort({ createdAt: -1 });
  res.json(comments);
});

// @route POST /api/comments  (public - anyone can comment)
router.post('/', async (req, res) => {
  try {
    const { post, name, email, message } = req.body;
    if (!post || !name || !message) return res.status(400).json({ message: 'Post, name and message are required' });
    const comment = await Comment.create({ post, name, email, message });
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/comments  (admin - all comments across all posts, for moderation)
router.get('/', protect, adminOnly, async (req, res) => {
  const comments = await Comment.find().populate('post', 'title').sort({ createdAt: -1 });
  res.json(comments);
});

// @route DELETE /api/comments/:id  (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  const comment = await Comment.findByIdAndDelete(req.params.id);
  if (!comment) return res.status(404).json({ message: 'Comment not found' });
  res.json({ message: 'Comment deleted' });
});

module.exports = router;
