const express = require('express');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// @route GET /api/posts?search=&category=&page=&limit=
router.get('/', async (req, res) => {
  try {
    const { search, category, page = 1, limit = 6 } = req.query;
    const query = { published: true };

    if (search) query.$text = { $search: search };
    if (category && category !== 'All') query.category = category;

    const posts = await Post.find(query)
      .populate('author', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Post.countDocuments(query);
    res.json({ posts, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/posts/categories  (distinct categories for filter dropdown)
router.get('/categories', async (req, res) => {
  const categories = await Post.distinct('category');
  res.json(categories);
});

// @route GET /api/posts/:id  (single post + increments views)
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true })
      .populate('author', 'name');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route POST /api/posts  (admin only, with optional cover image upload)
router.post('/', protect, adminOnly, upload.single('coverImage'), async (req, res) => {
  try {
    const { title, content, excerpt, category, tags } = req.body;
    const post = await Post.create({
      title,
      content,
      excerpt,
      category,
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      coverImage: req.file ? `/uploads/${req.file.filename}` : '',
      author: req.user.id
    });
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route PUT /api/posts/:id  (admin only)
router.put('/:id', protect, adminOnly, upload.single('coverImage'), async (req, res) => {
  try {
    const { title, content, excerpt, category, tags, published } = req.body;
    const updateData = { title, content, excerpt, category, published };
    if (tags) updateData.tags = tags.split(',').map(t => t.trim());
    if (req.file) updateData.coverImage = `/uploads/${req.file.filename}`;

    const post = await Post.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route DELETE /api/posts/:id  (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    await Comment.deleteMany({ post: req.params.id });
    res.json({ message: 'Post deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
