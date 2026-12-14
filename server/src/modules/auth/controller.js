import { z } from 'zod';
import { formatUser } from '../users/controller.js';
import {
  confirmEmailOtp,
  loginWithPassword,
  registerStudent,
  requestEmailOtp,
  updateUserPassword,
  verifyPhoneLogin,
} from './service.js';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name is required'),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().min(8, 'Valid phone number is required'),
  enrollmentNo: z.string().trim().min(3, 'Enrollment number is required'),
  departmentId: z.string().trim().min(1, 'Department is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

const phoneSchema = z.object({
  idToken: z.string().min(1, 'Firebase ID token is required'),
});

const sendOtpSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
});

const verifyOtpSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  otp: z.string().trim().regex(/^\d{6}$/, 'OTP must be 6 digits'),
});

export const register = async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const result = await registerStudent(data);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const result = await loginWithPassword(data);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const verifyPhone = async (req, res, next) => {
  try {
    const { idToken } = phoneSchema.parse(req.body);
    const result = await verifyPhoneLogin(idToken);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const sendEmailOtp = async (req, res, next) => {
  try {
    const { email } = sendOtpSchema.parse(req.body);
    await requestEmailOtp(email);
    res.json({ message: 'OTP sent to email' });
  } catch (err) {
    next(err);
  }
};

export const verifyEmailOtp = async (req, res, next) => {
  try {
    const data = verifyOtpSchema.parse(req.body);
    const result = await confirmEmailOtp(data);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const getMe = (req, res) => {
  res.json({ user: formatUser(req.user) });
};

export const changePassword = async (req, res, next) => {
  try {
    const data = z.object({
      currentPassword: z.string().optional(),
      newPassword: z.string().min(6, 'Password must be at least 6 characters'),
    }).parse(req.body);
    const result = await updateUserPassword(req.user._id, data);
    res.json(result);
  } catch (err) {
    next(err);
  }
};
