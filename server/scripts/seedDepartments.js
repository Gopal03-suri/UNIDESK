import 'dotenv/config';
import { connectDB } from '../src/config/db.js';
import { Department } from '../src/modules/departments/model.js';

const DEPARTMENTS = [
  { program: 'BTech', names: ['CSE', 'AI/ML', 'AI/DS', 'IT', 'ECE', 'Mechanical', 'Civil', 'Electrical'] },
  { program: 'MTech', names: ['CSE', 'AI/ML', 'AI/DS', 'IT', 'ECE', 'Mechanical', 'Civil', 'Electrical'] },
  { program: 'Diploma', names: ['CSE', 'IT', 'ECE', 'Mechanical', 'Civil', 'Electrical'] },
  { program: 'MCA', names: ['General'] },
  { program: 'BCA', names: ['General'] },
  { program: 'BBA', names: ['General'] },
  { program: 'MBA', names: ['General'] },
];

const seedDepartments = async () => {
  await connectDB();
  await Department.collection.dropIndex('name_1').catch(() => {});
  await Department.syncIndexes();

  let count = 0;
  for (const { program, names } of DEPARTMENTS) {
    for (const name of names) {
      await Department.findOneAndUpdate(
        { program, name },
        { $setOnInsert: { program, name } },
        { upsert: true, new: true }
      );
      count += 1;
    }
  }
  console.log(`Seeded ${count} departments`);
  process.exit(0);
};

seedDepartments().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
