import fs from 'node:fs';
import { Router } from 'express';
import multer from 'multer';
import { authenticate } from '../../middlewares/authenticate.js';
import commentRoutes from '../comments/routes.js';
import {
  createTicket,
  getMyTickets,
  getTicketById,
  reopenTicket,
  submitFeedback,
} from './controller.js';

fs.mkdirSync('uploads', { recursive: true });

const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = ['application/pdf', 'image/jpeg', 'image/png'].includes(file.mimetype);
    cb(ok ? null : Object.assign(new Error('Only PDF, JPG, PNG files allowed'), { status: 400 }), ok);
  },
});

const router = Router();
router.use(authenticate);
router.post('/', upload.array('attachments', 3), createTicket);
router.get('/my', getMyTickets);
router.get('/:id', getTicketById);
router.post('/:id/feedback', submitFeedback);
router.post('/:id/reopen', reopenTicket);
router.use('/:id/comments', commentRoutes);

export default router;
