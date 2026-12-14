import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../../config/env.js';
import { verifyFirebaseIdToken } from '../../config/firebaseAdmin.js';
import { sendOtpEmail } from '../../config/mailer.js';
import { Department } from '../departments/model.js';
import { formatUser } from '../users/controller.js';
import { User } from '../users/user.model.js';

const fail = (status, message) => Object.assign(new Error(message), { status });

const signToken = (user) => {
  if (env.JWT_SECRET === 'PASTE_HERE') throw fail(500, 'JWT_SECRET is not configured');
  return jwt.sign({ sub: user._id.toString(), role: user.role }, env.JWT_SECRET, { expiresIn: '7d' });
};

export const registerStudent = async ({ name, email, phone, enrollmentNo, departmentId, password }) => {
  if (!mongoose.isValidObjectId(departmentId)) throw fail(400, 'Valid departmentId is required');
  const dept = await Department.findById(departmentId);
  if (!dept) throw fail(400, 'Department not found');
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    phone,
    enrollmentNo,
    departmentId: dept._id,
    department: dept._id,
    passwordHash,
    role: 'student',
  });
  await user.populate('departmentId', 'name program');
  await user.populate('department', 'name program');
  return { user: formatUser(user) };
};

export const loginWithPassword = async ({ email, password }) => {
  const user = await User.findOne({ email })
    .select('+passwordHash')
    .populate('department', 'name program')
    .populate('departmentId', 'name program');
  if (!user || !user.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
    throw fail(401, 'Invalid email or password');
  }
  if (!user.isActive) throw fail(403, 'Account is deactivated');
  return { token: signToken(user), user: formatUser(user) };
};

export const verifyPhoneLogin = async (idToken) => {
  const decoded = await verifyFirebaseIdToken(idToken);
  const phone = decoded.phone_number;
  if (!phone) throw fail(400, 'Phone number missing in token');
  let user = await User.findOne({ phone })
    .populate('department', 'name program')
    .populate('departmentId', 'name program');
  if (!user) {
    user = await User.create({ phone, role: 'student', isVerified: true });
  } else if (!user.isVerified) {
    user.isVerified = true;
    await user.save();
  }
  if (!user.isActive) throw fail(403, 'Account is deactivated');
  return { token: signToken(user), user: formatUser(user) };
};

export const requestEmailOtp = async (email) => {
  const user = await User.findOne({ email });
  if (!user) throw fail(404, 'No account found with this email');
  if (!user.isActive) throw fail(403, 'Account is deactivated');
  const otp = crypto.randomInt(100000, 1000000).toString();
  const hash = await bcrypt.hash(otp, 10);
  user.emailOtp = {
    hash,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    attempts: 0,
  };
  await user.save();
  await sendOtpEmail(user.email, otp);
};

export const confirmEmailOtp = async ({ email, otp }) => {
  const user = await User.findOne({ email })
    .select('+emailOtp.hash +emailOtp.expiresAt +emailOtp.attempts')
    .populate('department', 'name program')
    .populate('departmentId', 'name program');
  if (!user || !user.emailOtp?.hash) throw fail(400, 'No active OTP found for this email');
  if (user.emailOtp.attempts >= 5) throw fail(429, 'Too many attempts. Please request a new code');
  if (user.emailOtp.expiresAt < new Date()) throw fail(400, 'OTP expired. Please request a new code');
  const valid = await bcrypt.compare(otp, user.emailOtp.hash);
  if (!valid) {
    user.emailOtp.attempts += 1;
    await user.save();
    throw fail(400, 'Invalid OTP');
  }
  user.isVerified = true;
  user.emailOtp = undefined;
  await user.save();
  return { token: signToken(user), user: formatUser(user) };
};

export const updateUserPassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId)
    .select('+passwordHash')
    .populate('department', 'name program')
    .populate('departmentId', 'name program');
  if (!user) throw fail(404, 'User not found');
  if (!user.mustChangePassword) {
    if (!currentPassword || !user.passwordHash || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      throw fail(400, 'Current password is incorrect');
    }
  }
  user.passwordHash = await bcrypt.hash(newPassword, 10);
  user.mustChangePassword = false;
  await user.save();
  return { user: formatUser(user) };
};
