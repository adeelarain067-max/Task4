// Creates the default admin account + a few sample menu items
require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const MenuItem = require('./models/MenuItem');

(async () => {
  await connectDB();
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  const existingAdmin = await User.findOne({ email });
  if (!existingAdmin) {
    const hashed = await bcrypt.hash(password, 10);
    await User.create({ name: 'Admin', email, password: hashed, role: 'admin' });
    console.log('Admin account created ->', email, '/', password);
  } else {
    console.log('Admin already exists:', email);
  }

  const count = await MenuItem.countDocuments();
  if (count === 0) {
    await MenuItem.insertMany([
      { name: 'Margherita Pizza', description: 'Classic cheese and tomato pizza', price: 850, category: 'Main Course' },
      { name: 'Chicken Burger', description: 'Grilled chicken patty with lettuce and mayo', price: 550, category: 'Main Course' },
      { name: 'Spring Rolls', description: 'Crispy vegetable spring rolls', price: 350, category: 'Starters' },
      { name: 'Chocolate Brownie', description: 'Warm brownie with chocolate sauce', price: 400, category: 'Desserts' },
      { name: 'Fresh Lemonade', description: 'Chilled homemade lemonade', price: 200, category: 'Beverages' }
    ]);
    console.log('Sample menu items added.');
  }

  process.exit();
})();
