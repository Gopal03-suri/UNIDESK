import http from 'node:http';
import jwt from 'jsonwebtoken';
import cron from 'node-cron';
import { Server } from 'socket.io';
import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { notifyUser } from './modules/notifications/controller.js';
import { Proposal } from './modules/proposals/model.js';
import { Ticket } from './modules/tickets/model.js';
import { User } from './modules/users/user.model.js';

const port = Number(env.PORT) || 5000;

const start = async () => {
  await connectDB();
  const server = http.createServer(app);
  const io = new Server(server, { cors: { origin: env.CLIENT_URL, credentials: true } });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Unauthorized'));
      socket.userId = jwt.verify(token, env.JWT_SECRET).sub;
      next();
    } catch { next(new Error('Unauthorized')); }
  });
  io.on('connection', (socket) => {
    socket.join(socket.userId.toString());
    socket.on('poll:join', (proposalId) => proposalId && socket.join(`poll:${proposalId}`));
    socket.on('poll:leave', (proposalId) => proposalId && socket.leave(`poll:${proposalId}`));
  });
  app.set('io', io);

  cron.schedule('*/15 * * * *', async () => {
    try {
      const overdue = await Ticket.find({ dueAt: { $lt: new Date() }, status: { $nin: ['Resolved', 'Closed'] }, escalated: { $ne: true } });
      for (const t of overdue) {
        t.escalated = true;
        t.timeline.push({ status: t.status, action: 'SLA breached — escalated to HOD', by: 'System' });
        await t.save();
        const hod = await User.findOne({ role: 'hod', department: t.departmentId, isActive: true });
        if (hod) await notifyUser(io, { userId: hod._id, message: `SLA Escalation: ${t.ticketNo} is overdue`, ticketId: t._id });
      }
    } catch (err) { console.error(err.message); }
  });

  cron.schedule('0 9 * * *', async () => {
    try {
      const now = new Date();
      const hods = await User.find({ role: 'hod', isActive: true, department: { $ne: null } });
      for (const hod of hods) {
        const [overdue, escalated] = await Promise.all([
          Ticket.countDocuments({ departmentId: hod.department, dueAt: { $lt: now }, status: { $nin: ['Resolved', 'Closed'] } }),
          Ticket.countDocuments({ departmentId: hod.department, escalated: true, status: { $nin: ['Resolved', 'Closed'] } }),
        ]);
        await notifyUser(io, { userId: hod._id, message: `Daily summary: ${overdue} overdue, ${escalated} escalated` });
      }
    } catch (err) { console.error(err.message); }
  });

  cron.schedule('0 * * * *', async () => {
    try {
      const expired = await Proposal.find({ status: 'VotingOpen', 'voting.endAt': { $lte: new Date() } });
      for (const p of expired) {
        p.status = 'VotingClosed';
        p.timeline.push({ status: 'VotingClosed', action: 'Voting closed automatically', by: 'System' });
        await p.save();
        const hod = await User.findOne({ role: 'hod', department: p.departmentId, isActive: true });
        if (hod) await notifyUser(io, { userId: hod._id, message: `Poll closed for ${p.proposalNo}: ${p.title}` });
      }
    } catch (err) { console.error(err.message); }
  });

  server.listen(port, () => console.log(`UniDesk server running on port ${port}`));
};

start().catch((err) => { console.error(err.message); process.exit(1); });
