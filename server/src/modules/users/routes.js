import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { changePassword } from '../auth/controller.js';
import { getProfile, updateProfile } from './controller.js';

const router = Router();
router.use(authenticate);

router.get('/me', getProfile);
router.patch('/me', updateProfile);
router.patch('/me/password', changePassword);

export default router;
