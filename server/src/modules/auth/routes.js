import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate } from '../../middlewares/authenticate.js';
import {
  changePassword,
  getMe,
  login,
  register,
  sendEmailOtp,
  verifyEmailOtp,
  verifyPhone,
} from './controller.js';

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many OTP requests, please try again later' },
});

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/phone/verify', otpLimiter, verifyPhone);
router.post('/email/send-otp', otpLimiter, sendEmailOtp);
router.post('/email/verify-otp', otpLimiter, verifyEmailOtp);
router.get('/me', authenticate, getMe);
router.post('/change-password', authenticate, changePassword);

export default router;
