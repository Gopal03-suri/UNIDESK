import fs from 'node:fs';
import { Router } from 'express';
import multer from 'multer';
import { authenticate } from '../../middlewares/authenticate.js';
import { addComment, getComments } from './controller.js';

fs.mkdirSync('uploads', { recursive: true });

const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = ['application/pdf', 'image/jpeg', 'image/png'].includes(file.mimetype);
    cb(ok ? null : Object.assign(new Error('Only PDF, JPG, PNG files allowed'), { status: 400 }), ok);
  },
});

const router = Router({ mergeParams: true });
router.use(authenticate);
router.get('/', getComments);
router.post('/', upload.array('attachments', 3), addComment);

export default router;
