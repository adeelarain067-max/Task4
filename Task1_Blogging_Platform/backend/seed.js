// Creates the default admin account defined in .env
require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');

(async () => {
  await connectDB();
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  const existing = await User.findOne({ email });
  if (existing) {
    console.log('Admin already exists:', email);
    process.exit();
  }

  const hashed = await bcrypt.hash(password, 10);
  await User.create({ name: 'Admin', email, password: hashed, role: 'admin' });
  console.log('Admin account created ->', email, '/', password);
  process.exit();
})();
