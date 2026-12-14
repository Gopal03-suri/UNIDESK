import { Router } from 'express';
import { AuditLog } from './model.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = 20;
    const [logs, total] = await Promise.all([
      AuditLog.find().populate('userId', 'name email role').sort('-at').skip((page - 1) * limit).limit(limit),
      AuditLog.countDocuments(),
    ]);
    res.json({ logs, page, totalPages: Math.max(Math.ceil(total / limit), 1), total });
  } catch (err) {
    next(err);
  }
});

export default router;
