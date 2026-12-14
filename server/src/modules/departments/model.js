import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slaHours: { type: Number, required: true, default: 48 },
  },
  { _id: false }
);

export const PROGRAMS = ['BTech', 'MTech', 'MCA', 'BCA', 'BBA', 'MBA', 'Diploma'];

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    program: { type: String, enum: PROGRAMS, trim: true },
    hodId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    email: { type: String, trim: true, lowercase: true, default: '' },
    officeHours: { type: String, trim: true, default: 'Mon–Fri, 9:00 AM – 5:00 PM' },
    room: { type: String, trim: true, default: '' },
    categories: [categorySchema],
  },
  { timestamps: true }
);

departmentSchema.index({ program: 1, name: 1 }, { unique: true });

export const Department = mongoose.model('Department', departmentSchema);
