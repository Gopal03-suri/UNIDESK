import bcrypt from 'bcrypt';
import { connectDB } from './config/db.js';
import { Department } from './modules/departments/model.js';
import { Ticket } from './modules/tickets/model.js';
import { User } from './modules/users/user.model.js';

const departments = [
  { key: 'academics', name: 'Academics & Exams', categories: [{ name: 'Grade Correction', slaHours: 48 }, { name: 'Admit Card / Hall Ticket', slaHours: 12 }, { name: 'Transcript & Bonafide', slaHours: 72 }] },
  { key: 'hostel', name: 'Hostel & Mess', categories: [{ name: 'Room Maintenance', slaHours: 24 }, { name: 'Mess Feedback & Rebate', slaHours: 48 }, { name: 'Allotment & Room Change', slaHours: 72 }] },
  { key: 'it', name: 'IT & Wi-Fi', categories: [{ name: 'Campus Wi-Fi Access', slaHours: 12 }, { name: 'LMS / Portal Login', slaHours: 24 }, { name: 'ID Card & Biometric', slaHours: 48 }] },
  { key: 'finance', name: 'Finance & Scholarships', categories: [{ name: 'Fee Receipt & Refund', slaHours: 72 }, { name: 'Scholarship Disbursement', slaHours: 96 }, { name: 'No Dues Clearance', slaHours: 48 }] },
];

const seed = async () => {
  await connectDB();
  const pw = await bcrypt.hash('Staff@123', 10);
  const studentPw = await bcrypt.hash('Student@123', 10);
  const student = await User.findOneAndUpdate(
    { email: 'student@unidesk.edu' },
    { name: 'Demo Student', email: 'student@unidesk.edu', phone: '+919999999999', enrollmentNo: 'UD2025001', passwordHash: studentPw, role: 'student', isVerified: true, isActive: true },
    { upsert: true, new: true }
  );

  const deptDocs = [];
  for (const d of departments) {
    const dept = await Department.findOneAndUpdate({ name: d.name }, { name: d.name, categories: d.categories }, { upsert: true, new: true });
    const staff = await User.findOneAndUpdate(
      { email: `staff.${d.key}@unidesk.edu` },
      { name: `${d.name.split(' ')[0]} Staff`, email: `staff.${d.key}@unidesk.edu`, passwordHash: pw, role: 'staff', department: dept._id, isVerified: true, isActive: true },
      { upsert: true, new: true }
    );
    await User.findOneAndUpdate(
      { email: `hod.${d.key}@unidesk.edu` },
      { name: `${d.name.split(' ')[0]} HOD`, email: `hod.${d.key}@unidesk.edu`, passwordHash: pw, role: 'hod', department: dept._id, isVerified: true, isActive: true },
      { upsert: true, new: true }
    );
    deptDocs.push({ dept, staff });
  }

  const statuses = ['Open', 'Assigned', 'In Progress', 'Waiting for Student', 'Resolved'];
  const priorities = ['low', 'medium', 'high'];
  const year = new Date().getFullYear();
  for (let i = 0; i < 10; i++) {
    const { dept, staff } = deptDocs[i % deptDocs.length];
    const cat = dept.categories[i % dept.categories.length];
    const status = statuses[i % statuses.length];
    const ticketNo = `UD-${year}-S${String(i + 1).padStart(4, '0')}`;
    const dueAt = new Date(Date.now() + (i < 3 ? -6 : 24 + i * 6) * 3600000);
    await Ticket.findOneAndUpdate(
      { ticketNo },
      {
        ticketNo,
        studentId: student._id,
        departmentId: dept._id,
        category: cat.name,
        title: `${cat.name} request #${i + 1}`,
        description: `Sample ${cat.name.toLowerCase()} issue submitted for ${dept.name}.`,
        priority: priorities[i % priorities.length],
        status,
        assignedTo: status === 'Open' ? undefined : staff._id,
        dueAt,
        timeline: [{ status: 'Open', action: 'Ticket submitted', by: student.name }],
      },
      { upsert: true, new: true }
    );
  }
  console.log('Seeded 4 departments, 4 staff, 4 HODs, and 10 sample tickets');
  process.exit(0);
};

seed().catch((err) => { console.error(err.message); process.exit(1); });
