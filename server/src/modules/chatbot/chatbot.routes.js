import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate, authorize } from '../../middlewares/authenticate.js';
import { getCategorySuggestion, sendMessage } from './chatbot.controller.js';

const chatLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 20,
  keyGenerator: (req) => req.user._id.toString(),
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Rate limit reached (20 messages per 10 minutes)' },
});

const router = Router();
router.use(authenticate, authorize('student'));

router.post('/message', chatLimiter, sendMessage);
router.post('/suggest-category', getCategorySuggestion);

export default router;
