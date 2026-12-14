import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate.js';
import {
  acceptTicket,
  addInternalNote,
  checkInAppointment,
  createStaffAppointment,
  getStaffAppointments,
  getStaffSummary,
  getStaffTickets,
  requestDocument,
  transferTicket,
  updateStatus,
} from './controller.js';

const router = Router();
router.use(authenticate, authorize('staff', 'hod'));

router.get('/summary', getStaffSummary);
router.get('/tickets', getStaffTickets);
router.patch('/tickets/:id/accept', acceptTicket);
router.patch('/tickets/:id/status', updateStatus);
router.patch('/tickets/:id/transfer', transferTicket);
router.post('/tickets/:id/internal-note', addInternalNote);
router.post('/tickets/:id/request-document', requestDocument);
router.get('/appointments', getStaffAppointments);
router.post('/appointments', createStaffAppointment);
router.patch('/appointments/:id/check-in', checkInAppointment);

export default router;
