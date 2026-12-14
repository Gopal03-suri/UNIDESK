import { Router } from 'express';
import { listDepartments } from './controller.js';

const router = Router();
router.get('/', listDepartments);

export default router;
