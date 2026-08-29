const express = require('express');
const MenuItem = require('../models/MenuItem');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// @route GET /api/menu?search=&category=  (public - browse/search menu)
router.get('/', async (req, res) => {
  try {
    const { search, category } = req.query;
    const query = { available: true };
    if (search) query.$text = { $search: search };
    if (category && category !== 'All') query.category = category;

    const items = await MenuItem.find(query).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route GET /api/menu/categories
router.get('/categories', async (req, res) => {
  const categories = await MenuItem.distinct('category');
  res.json(categories);
});

// @route GET /api/menu/all  (admin - includes unavailable items)
router.get('/all', protect, adminOnly, async (req, res) => {
  const items = await MenuItem.find().sort({ createdAt: -1 });
  res.json(items);
});

// @route POST /api/menu  (admin only)
router.post('/', protect, adminOnly, upload.single('image'), async (req, res) => {
  try {
    const { name, description, price, category, available } = req.body;
    const item = await MenuItem.create({
      name, description, price, category,
      available: available !== 'false',
      image: req.file ? `/uploads/${req.file.filename}` : ''
    });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route PUT /api/menu/:id  (admin only)
router.put('/:id', protect, adminOnly, upload.single('image'), async (req, res) => {
  try {
    const { name, description, price, category, available } = req.body;
    const updateData = { name, description, price, category, available: available !== 'false' };
    if (req.file) updateData.image = `/uploads/${req.file.filename}`;

    const item = await MenuItem.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!item) return res.status(404).json({ message: 'Menu item not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route DELETE /api/menu/:id  (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  const item = await MenuItem.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: 'Menu item not found' });
  res.json({ message: 'Menu item deleted' });
});

module.exports = router;
