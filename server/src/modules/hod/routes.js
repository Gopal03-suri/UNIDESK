import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate.js';
import {
  exportHodCsv,
  getEscalatedTickets,
  getHodStaff,
  getHodSummary,
  nudgeTicket,
  reassignDeptTicket,
  suggestAssignee,
  updateHodSettings,
} from './controller.js';

const router = Router();
router.use(authenticate, authorize('hod'));

router.get('/summary', getHodSummary);
router.get('/staff', getHodStaff);
router.get('/escalated', getEscalatedTickets);
router.get('/suggest-assignee', suggestAssignee);
router.patch('/tickets/:id/reassign', reassignDeptTicket);
router.post('/tickets/:id/nudge', nudgeTicket);
router.patch('/settings', updateHodSettings);
router.get('/reports/tickets.csv', exportHodCsv);

export default router;
