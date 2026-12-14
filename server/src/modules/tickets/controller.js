import { z } from 'zod';
import { Appointment } from '../appointments/model.js';
import { Department } from '../departments/model.js';
import { notifyUser } from '../notifications/controller.js';
import { User } from '../users/user.model.js';
import { Ticket } from './model.js';

const createSchema = z.object({
  departmentId: z.string().min(1),
  category: z.string().min(1),
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(2000),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  isAnonymous: z.union([z.boolean(), z.string()]).optional().transform((v) => v === true || v === 'true'),
});

const feedbackSchema = z.object({ rating: z.number().int().min(1).max(5), feedback: z.string().trim().max(500).optional() });

const ownTicket = async (id, user) => {
  const ticket = await Ticket.findById(id).populate('departmentId', 'name').populate('assignedTo', 'name email').populate('studentId', 'name email phone enrollmentNo');
  if (!ticket) throw Object.assign(new Error('Ticket not found'), { status: 404 });
  if (user.role === 'student' && ticket.studentId?._id?.toString() !== user._id.toString()) throw Object.assign(new Error('Forbidden'), { status: 403 });
  if (['staff', 'hod'].includes(user.role)) {
    const deptId = user.department?._id || user.department;
    if (ticket.departmentId?._id?.toString() !== deptId?.toString()) throw Object.assign(new Error('Forbidden'), { status: 403 });
    if (ticket.isAnonymous) ticket.studentId = { name: 'Anonymous' };
  }
  return ticket;
};

export const createTicket = async (req, res, next) => {
  try {
    const data = createSchema.parse(req.body);
    const dept = await Department.findById(data.departmentId);
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    const cat = dept.categories.find((c) => c.name === data.category);
    const year = new Date().getFullYear();
    const last = await Ticket.findOne({ ticketNo: new RegExp(`^UD-${year}-`) }).sort('-ticketNo');
    const ticketNo = `UD-${year}-${String(last ? Number(last.ticketNo.split('-')[2]) + 1 : 1).padStart(5, '0')}`;
    const attachments = (req.files || []).map((f) => ({ name: f.originalname, url: `/uploads/${f.filename}`, mimeType: f.mimetype, size: f.size }));
    const ticket = await Ticket.create({
      ...data,
      ticketNo,
      studentId: req.user._id,
      dueAt: new Date(Date.now() + (cat?.slaHours || 48) * 3600000),
      attachments,
      timeline: [{ status: 'Open', action: 'Ticket submitted', by: data.isAnonymous ? 'Anonymous' : req.user.name }],
    });
    const io = req.app.get('io');
    const staffList = await User.find({ role: { $in: ['staff', 'hod'] }, department: data.departmentId, isActive: true }).select('_id');
    await Promise.all(staffList.map((s) => notifyUser(io, { userId: s._id, message: `New ticket ${ticketNo}: ${data.title}`, ticketId: ticket._id })));
    io?.to(req.user._id.toString()).emit('ticket-updated', { ticketId: ticket._id });
    res.status(201).json({ ticket });
  } catch (err) { next(err); }
};

export const getMyTickets = async (req, res, next) => {
  try {
    const { status, q, page = 1 } = req.query;
    const filter = { studentId: req.user._id };
    if (status && status !== 'All') filter.status = status;
    if (q) filter.$or = [{ ticketNo: new RegExp(q, 'i') }, { title: new RegExp(q, 'i') }];
    const limit = 10;
    const [tickets, total] = await Promise.all([
      Ticket.find(filter).populate('departmentId', 'name').sort('-createdAt').skip((Math.max(Number(page), 1) - 1) * limit).limit(limit),
      Ticket.countDocuments(filter),
    ]);
    res.json({ tickets, page: Number(page), totalPages: Math.max(Math.ceil(total / limit), 1), total });
  } catch (err) { next(err); }
};

export const getTicketById = async (req, res, next) => {
  try { res.json({ ticket: await ownTicket(req.params.id, req.user) }); } catch (err) { next(err); }
};

export const submitFeedback = async (req, res, next) => {
  try {
    const { rating, feedback } = feedbackSchema.parse(req.body);
    const ticket = await ownTicket(req.params.id, req.user);
    if (ticket.status !== 'Resolved') return res.status(400).json({ message: 'Feedback allowed only when resolved' });
    Object.assign(ticket, { rating, feedback, status: 'Closed' });
    ticket.timeline.push({ status: 'Closed', action: `Rated ${rating}/5 and closed`, by: req.user.name });
    await ticket.save();
    req.app.get('io')?.to(req.user._id.toString()).emit('ticket-updated', { ticketId: ticket._id });
    res.json({ ticket });
  } catch (err) { next(err); }
};

export const reopenTicket = async (req, res, next) => {
  try {
    const ticket = await ownTicket(req.params.id, req.user);
    if (!['Resolved', 'Closed'].includes(ticket.status)) return res.status(400).json({ message: 'Only resolved or closed tickets can be reopened' });
    ticket.status = 'Open';
    ticket.timeline.push({ status: 'Open', action: 'Ticket reopened by student', by: req.user.name });
    await ticket.save();
    req.app.get('io')?.to(req.user._id.toString()).emit('ticket-updated', { ticketId: ticket._id });
    res.json({ ticket });
  } catch (err) { next(err); }
};

export const getStudentSummary = async (req, res, next) => {
  try {
    const sid = req.user._id;
    const [total, open, inProgress, waitingForMe, resolved, actionNeeded, upcomingAppointment, recentTickets] = await Promise.all([
      Ticket.countDocuments({ studentId: sid }),
      Ticket.countDocuments({ studentId: sid, status: 'Open' }),
      Ticket.countDocuments({ studentId: sid, status: { $in: ['Assigned', 'In Progress'] } }),
      Ticket.countDocuments({ studentId: sid, status: { $in: ['Waiting for Student', 'Visit Required'] } }),
      Ticket.countDocuments({ studentId: sid, status: { $in: ['Resolved', 'Closed'] } }),
      Ticket.find({ studentId: sid, status: { $in: ['Waiting for Student', 'Visit Required'] } }).populate('departmentId', 'name').sort('-updatedAt').limit(5),
      Appointment.findOne({ studentId: sid, status: { $in: ['proposed', 'confirmed'] } }).sort('date').populate('ticketId', 'ticketNo title').populate('staffId', 'name'),
      Ticket.find({ studentId: sid }).populate('departmentId', 'name').sort('-createdAt').limit(5),
    ]);
    res.json({ total, open, inProgress, waitingForMe, resolved, actionNeeded, upcomingAppointment, recentTickets });
  } catch (err) { next(err); }
};
