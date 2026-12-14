import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { getMyAppointments, updateAppointment } from './controller.js';

const router = Router();
router.use(authenticate);
router.get('/my', getMyAppointments);
router.patch('/:id', updateAppointment);

export default router;
