import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize } from '../../middlewares/authenticate.js';
import { CannedReply } from './model.js';

const schema = z.object({ title: z.string().trim().min(2).max(80), text: z.string().trim().min(2).max(1000) });

const router = Router();
router.use(authenticate, authorize('staff', 'hod'));

router.get('/', async (req, res, next) => {
  try { res.json({ replies: await CannedReply.find({ userId: req.user._id }).sort('-createdAt') }); } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const data = schema.parse(req.body);
    const reply = await CannedReply.create({ ...data, userId: req.user._id });
    res.status(201).json({ reply });
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await CannedReply.deleteOne({ _id: req.params.id, userId: req.user._id });
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
});

export default router;
