import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from '../db.js';
import User from '../models/User.js';

dotenv.config();

(async () => {
  try {
    await connectDB();
    const name = process.env.ADMIN_NAME || 'Admin';
    const email = process.env.ADMIN_EMAIL || 'admin@example.com';
    const password = process.env.ADMIN_PASSWORD || 'admin123';
    const existing = await User.findOne({ email });
    if (existing) {
      existing.role = 'admin';
      await existing.save();
      console.log('Existing user promoted to admin:', email);
    } else {
      const hashed = await bcrypt.hash(password, 10);
      await User.create({ name, email, password: hashed, role: 'admin' });
      console.log('Admin user created:', email);
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
