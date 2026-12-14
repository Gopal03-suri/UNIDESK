import 'dotenv/config';
import bcrypt from 'bcrypt';
import { connectDB } from '../src/config/db.js';
import { User } from '../src/modules/users/user.model.js';

const seedAdmin = async () => {
  await connectDB();
  const existing = await User.findOne({ role: 'admin' });
  if (existing) {
    console.log('Admin already exists:', existing.email);
    process.exit(0);
  }
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || 'University Admin';
  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in env');
  }
  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({
    name,
    email,
    passwordHash,
    role: 'admin',
    isVerified: true,
    isActive: true,
    mustChangePassword: false,
  });
  console.log('Admin created:', email);
  process.exit(0);
};

seedAdmin().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
