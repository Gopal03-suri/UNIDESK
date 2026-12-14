import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { authenticate } from './middlewares/authenticate.js';
import { errorHandler } from './middlewares/errorHandler.js';
import adminRoutes from './modules/admin/routes.js';
import { publicAnnouncementRoutes } from './modules/announcements/routes.js';
import appointmentRoutes from './modules/appointments/routes.js';
import authRoutes from './modules/auth/routes.js';
import cannedReplyRoutes from './modules/cannedReplies/routes.js';
import chatbotRoutes from './modules/chatbot/chatbot.routes.js';
import departmentRoutes from './modules/departments/routes.js';
import { publicFaqRoutes } from './modules/faqs/routes.js';
import hodRoutes from './modules/hod/routes.js';
import notificationRoutes from './modules/notifications/routes.js';
import { pollRoutes, proposalRoutes } from './modules/proposals/routes.js';
import staffRoutes from './modules/staff/routes.js';
import { getStudentSummary } from './modules/tickets/controller.js';
import ticketRoutes from './modules/tickets/routes.js';
import userRoutes from './modules/users/routes.js';

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/hod', hodRoutes);
app.use('/api/canned-replies', cannedReplyRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/faqs', publicFaqRoutes);
app.use('/api/announcements', publicAnnouncementRoutes);
app.use('/api/proposals', proposalRoutes);
app.use('/api/polls', pollRoutes);
app.get('/api/student/summary', authenticate, getStudentSummary);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use(errorHandler);

export default app;
