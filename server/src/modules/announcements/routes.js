import { Router } from 'express';
import { z } from 'zod';
import { logAction } from '../auditLogs/model.js';
import { Announcement } from './model.js';

const schema = z.object({
  title: z.string().trim().min(2),
  body: z.string().trim().min(2),
  expiresAt: z.string().optional().nullable().transform((v) => (v ? new Date(v) : null)),
});

export const publicAnnouncementRoutes = Router().get('/', async (req, res, next) => {
  try {
    const now = new Date();
    const announcements = await Announcement.find({
      $or: [{ expiresAt: null }, { expiresAt: { $exists: false } }, { expiresAt: { $gt: now } }],
    }).sort('-createdAt');
    res.json({ announcements });
  } catch (err) {
    next(err);
  }
});

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const announcements = await Announcement.find().sort('-createdAt');
    res.json({ announcements });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const data = schema.parse(req.body);
    const announcement = await Announcement.create(data);
    req.app.get('io')?.emit('announcement', announcement);
    await logAction(req.user._id, 'CREATE_ANNOUNCEMENT', 'Announcement', announcement._id);
    res.status(201).json({ announcement });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const data = schema.partial().parse(req.body);
    const announcement = await Announcement.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!announcement) return res.status(404).json({ message: 'Announcement not found' });
    await logAction(req.user._id, 'UPDATE_ANNOUNCEMENT', 'Announcement', announcement._id);
    res.json({ announcement });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) return res.status(404).json({ message: 'Announcement not found' });
    await logAction(req.user._id, 'DELETE_ANNOUNCEMENT', 'Announcement', req.params.id);
    res.json({ message: 'Announcement deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
