const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  category: { type: String, default: 'Main Course' }, // e.g. Starters, Main Course, Desserts, Beverages
  image: { type: String, default: '' },
  available: { type: Boolean, default: true }
}, { timestamps: true });

menuItemSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('MenuItem', menuItemSchema);
