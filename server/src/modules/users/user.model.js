import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: 'Student' },
    email: { type: String, trim: true, lowercase: true, unique: true, sparse: true },
    phone: { type: String, trim: true, unique: true, sparse: true },
    enrollmentNo: { type: String, trim: true, uppercase: true, unique: true, sparse: true },
    passwordHash: { type: String, select: false },
    role: {
      type: String,
      enum: ['student', 'staff', 'hod', 'admin'],
      default: 'student',
    },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    year: { type: String, trim: true, default: '' },
    officeHours: { type: String, default: 'Mon–Fri, 9:00 AM – 5:00 PM' },
    mustChangePassword: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    emailOtp: {
      hash: { type: String, select: false },
      expiresAt: { type: Date, select: false },
      attempts: { type: Number, default: 0, select: false },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', function syncDepartment(next) {
  if (this.departmentId && !this.department) this.department = this.departmentId;
  if (this.department && !this.departmentId) this.departmentId = this.department;
  next();
});

export const User = mongoose.model('User', userSchema);
