import { Router } from 'express';
import { z } from 'zod';
import { logAction } from '../auditLogs/model.js';
import { Faq } from './model.js';

const schema = z.object({
  question: z.string().trim().min(3),
  answer: z.string().trim().min(3),
  departmentId: z.string().optional().nullable().transform((v) => v || undefined),
  tags: z.array(z.string().trim()).optional().default([]),
});

const listFaqs = async (req, res, next) => {
  try {
    const q = req.query.q?.trim();
    const filter = q
      ? { $or: [{ question: new RegExp(q, 'i') }, { answer: new RegExp(q, 'i') }, { tags: new RegExp(q, 'i') }] }
      : {};
    const faqs = await Faq.find(filter).populate('departmentId', 'name').sort('-createdAt');
    res.json({ faqs });
  } catch (err) {
    next(err);
  }
};

export const publicFaqRoutes = Router().get('/', listFaqs);

const router = Router();
router.get('/', listFaqs);

router.post('/', async (req, res, next) => {
  try {
    const data = schema.parse(req.body);
    const faq = await Faq.create(data);
    await logAction(req.user._id, 'CREATE_FAQ', 'Faq', faq._id);
    res.status(201).json({ faq: await faq.populate('departmentId', 'name') });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const data = schema.partial().parse(req.body);
    const faq = await Faq.findByIdAndUpdate(req.params.id, data, { new: true }).populate('departmentId', 'name');
    if (!faq) return res.status(404).json({ message: 'FAQ not found' });
    await logAction(req.user._id, 'UPDATE_FAQ', 'Faq', faq._id);
    res.json({ faq });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const faq = await Faq.findByIdAndDelete(req.params.id);
    if (!faq) return res.status(404).json({ message: 'FAQ not found' });
    await logAction(req.user._id, 'DELETE_FAQ', 'Faq', req.params.id);
    res.json({ message: 'FAQ deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
