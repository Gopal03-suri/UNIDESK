import mongoose from 'mongoose';
import { z } from 'zod';
import { logAction } from '../auditLogs/model.js';
import { Department } from '../departments/model.js';
import { Proposal } from '../proposals/model.js';
import { User } from './user.model.js';

const fail = (status, message) => Object.assign(new Error(message), { status });
const deptLabel = (d) => (d ? (d.program ? `${d.program} - ${d.name}` : d.name) : 'None');

export const formatUser = (user) => {
  const dept = user.departmentId || user.department || null;
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    enrollmentNo: user.enrollmentNo,
    year: user.year || '',
    role: user.role,
    department: dept,
    departmentId: dept,
    officeHours: user.officeHours,
    mustChangePassword: Boolean(user.mustChangePassword),
    isVerified: user.isVerified,
  };
};

const updateMeSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').optional(),
  phone: z.string().trim().optional(),
  enrollmentNo: z.string().trim().optional(),
  year: z.string().trim().max(40).optional(),
  semester: z.string().trim().max(40).optional(),
  departmentId: z.string().trim().optional(),
});

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('departmentId', 'name program')
      .populate('department', 'name program');
    if (!user) throw fail(404, 'User not found');
    res.json({ user: formatUser(user) });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const data = updateMeSchema.parse(req.body);
    const user = await User.findById(req.user._id)
      .populate('departmentId', 'name program')
      .populate('department', 'name program');
    if (!user) throw fail(404, 'User not found');

    if (data.name !== undefined) user.name = data.name;
    if (data.phone) {
      if (data.phone.length < 8) throw fail(400, 'Valid phone number is required');
      user.phone = data.phone;
    }
    if (data.enrollmentNo) {
      if (data.enrollmentNo.length < 3) throw fail(400, 'Enrollment number must be at least 3 characters');
      user.enrollmentNo = data.enrollmentNo;
    }
    const nextYear = data.year !== undefined ? data.year : data.semester;
    if (nextYear !== undefined) user.year = nextYear;

    const currentDept = user.departmentId || user.department;
    const currentDeptId = currentDept?._id?.toString() || currentDept?.toString() || '';

    if (data.departmentId && data.departmentId !== currentDeptId) {
      if (user.role === 'hod') throw fail(403, 'Only admin can change HOD department');
      if (user.role === 'student') {
        if (!mongoose.isValidObjectId(data.departmentId)) throw fail(400, 'Invalid departmentId');
        const nextDept = await Department.findById(data.departmentId).select('name program');
        if (!nextDept) throw fail(400, 'Department not found');

        const hasActive = await Proposal.exists({
          createdBy: user._id,
          status: { $in: ['Submitted', 'NeedInfo', 'Approved', 'VotingOpen'] },
        });
        if (hasActive) {
          throw fail(400, 'You have an active proposal, resolve it before changing department');
        }

        const oldLabel = deptLabel(currentDept);
        const newLabel = deptLabel(nextDept);
        user.departmentId = nextDept._id;
        user.department = nextDept._id;
        await logAction(user._id, `CHANGE_DEPARTMENT (${oldLabel} -> ${newLabel})`, 'User', user._id);
      }
    }

    await user.save();
    const updated = await User.findById(user._id)
      .populate('departmentId', 'name program')
      .populate('department', 'name program');
    res.json({ user: formatUser(updated) });
  } catch (err) {
    next(err);
  }
};
