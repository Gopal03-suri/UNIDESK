import bcrypt from 'bcrypt';
import { connectDB } from './config/db.js';
import { User } from './modules/users/user.model.js';

const DEMO_EMAIL = 'student@unidesk.edu';

const run = async () => {
  await connectDB();
  if (process.argv.includes('--delete')) {
    await User.deleteOne({ email: DEMO_EMAIL });
    console.log(`Deleted demo student: ${DEMO_EMAIL}`);
    process.exit(0);
  }
  const passwordHash = await bcrypt.hash('Student@123', 10);
  await User.findOneAndUpdate(
    { email: DEMO_EMAIL },
    {
      name: 'Demo Student',
      email: DEMO_EMAIL,
      phone: '+919999999999',
      enrollmentNo: 'UD2025001',
      passwordHash,
      role: 'student',
      isVerified: true,
      isActive: true,
    },
    { upsert: true, new: true }
  );
  console.log('Demo student ready -> Email: student@unidesk.edu | Password: Student@123');
  process.exit(0);
};

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
