import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate.js';
import announcementRoutes from '../announcements/routes.js';
import auditLogRoutes from '../auditLogs/routes.js';
import faqRoutes from '../faqs/routes.js';
import {
  assignUserDepartment,
  createDepartment,
  createUser,
  deleteDepartment,
  exportTicketsCsv,
  getSummary,
  listDepartments,
  listTickets,
  listUsers,
  reassignTicket,
  resetUserPassword,
  toggleUserActive,
  updateDepartment,
} from './controller.js';

const router = Router();
router.use(authenticate, authorize('admin'));

router.get('/summary', getSummary);
router.get('/departments', listDepartments);
router.post('/departments', createDepartment);
router.patch('/departments/:id', updateDepartment);
router.delete('/departments/:id', deleteDepartment);
router.get('/users', listUsers);
router.post('/users', createUser);
router.patch('/users/:id/department', assignUserDepartment);
router.patch('/users/:id/active', toggleUserActive);
router.post('/users/:id/reset-password', resetUserPassword);
router.get('/tickets', listTickets);
router.patch('/tickets/:id/reassign', reassignTicket);
router.get('/reports/tickets.csv', exportTicketsCsv);
router.use('/faqs', faqRoutes);
router.use('/announcements', announcementRoutes);
router.use('/audit-logs', auditLogRoutes);

export default router;
