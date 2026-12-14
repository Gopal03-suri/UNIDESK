import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { z } from 'zod';
import { sendTempPasswordEmail } from '../../config/mailer.js';
import { AuditLog, logAction } from '../auditLogs/model.js';
import { Department, PROGRAMS } from '../departments/model.js';
import { notifyUser } from '../notifications/controller.js';
import { Ticket } from '../tickets/model.js';
import { User } from '../users/user.model.js';

const fail = (status, message) => Object.assign(new Error(message), { status });
const csv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const deptSchema = z.object({
  name: z.string().trim().min(2),
  program: z.enum(PROGRAMS).optional().or(z.literal('')).transform((v) => v || undefined),
  email: z.string().trim().optional().default(''),
  officeHours: z.string().trim().optional().default('Mon–Fri, 9:00 AM – 5:00 PM'),
  room: z.string().trim().optional().default(''),
  categories: z.array(z.object({ name: z.string().trim().min(1), slaHours: z.coerce.number().min(1) })).default([]),
});
const ticketFilter = ({ departmentId, status, priority, overdue, q, from, to }) => {
  const f = {};
  if (departmentId && departmentId !== 'All') f.departmentId = departmentId;
  if (status && status !== 'All') f.status = status;
  if (priority && priority !== 'All') f.priority = priority;
  if (overdue === 'true') { f.dueAt = { $lt: new Date() }; f.status = { $nin: ['Resolved', 'Closed'] }; }
  if (q) f.$or = [{ ticketNo: new RegExp(q, 'i') }, { title: new RegExp(q, 'i') }];
  if (from || to) {
    f.createdAt = {};
    if (from) f.createdAt.$gte = new Date(from);
    if (to) f.createdAt.$lte = new Date(`${to}T23:59:59.999Z`);
  }
  return f;
};

export const getSummary = async (req, res, next) => {
  try {
    const days = Math.max(Number(req.query.days) || 30, 1);
    const now = new Date(), since = new Date(Date.now() - days * 86400000);
    const start14 = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 13));
    const [totalTickets, departments, staff, students, overdue, byDepartment, byStatus, perDayRaw, avgResolutionByDept, recentActivity, overdueList] = await Promise.all([
      Ticket.countDocuments({ createdAt: { $gte: since } }),
      Department.countDocuments(),
      User.countDocuments({ role: { $in: ['staff', 'hod'] } }),
      User.countDocuments({ role: 'student' }),
      Ticket.countDocuments({ dueAt: { $lt: now }, status: { $nin: ['Resolved', 'Closed'] } }),
      Ticket.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: '$departmentId', count: { $sum: 1 } } }, { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'd' } }, { $project: { _id: 0, name: { $ifNull: [{ $arrayElemAt: ['$d.name', 0] }, 'Unknown'] }, count: 1 } }, { $sort: { count: -1 } }]),
      Ticket.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: '$status', count: { $sum: 1 } } }, { $project: { _id: 0, status: '$_id', count: 1 } }]),
      Ticket.aggregate([{ $match: { createdAt: { $gte: start14 } } }, { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } }]),
      Ticket.aggregate([{ $match: { createdAt: { $gte: since }, status: { $in: ['Resolved', 'Closed'] } } }, { $project: { departmentId: 1, hours: { $divide: [{ $subtract: [{ $ifNull: ['$resolvedAt', '$updatedAt'] }, '$createdAt'] }, 3600000] } } }, { $group: { _id: '$departmentId', avg: { $avg: '$hours' } } }, { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'd' } }, { $project: { _id: 0, name: { $ifNull: [{ $arrayElemAt: ['$d.name', 0] }, 'Unknown'] }, hours: { $round: ['$avg', 1] } } }, { $sort: { hours: -1 } }]),
      AuditLog.find().populate('userId', 'name role').sort('-at').limit(10),
      Ticket.find({ dueAt: { $lt: now }, status: { $nin: ['Resolved', 'Closed'] } }).populate('departmentId', 'name').populate('studentId', 'name').sort('dueAt').limit(5),
    ]);
    const dayMap = Object.fromEntries(perDayRaw.map((d) => [d._id, d.count]));
    const perDay = Array.from({ length: 14 }, (_, i) => {
      const date = new Date(start14.getTime() + i * 86400000).toISOString().slice(0, 10);
      return { date, count: dayMap[date] || 0 };
    });
    res.json({ totalTickets, departments, staff, students, overdue, byDepartment, byStatus, perDay, avgResolutionByDept, recentActivity, overdueList });
  } catch (err) { next(err); }
};

export const listDepartments = async (req, res, next) => {
  try { res.json({ departments: await Department.find().sort('program name') }); } catch (err) { next(err); }
};

export const createDepartment = async (req, res, next) => {
  try {
    const department = await Department.create(deptSchema.parse(req.body));
    await logAction(req.user._id, 'CREATE_DEPARTMENT', 'Department', department._id);
    res.status(201).json({ department });
  } catch (err) { next(err); }
};

export const updateDepartment = async (req, res, next) => {
  try {
    const department = await Department.findByIdAndUpdate(req.params.id, deptSchema.partial().parse(req.body), { new: true });
    if (!department) throw fail(404, 'Department not found');
    await logAction(req.user._id, 'UPDATE_DEPARTMENT', 'Department', department._id);
    res.json({ department });
  } catch (err) { next(err); }
};

export const deleteDepartment = async (req, res, next) => {
  try {
    if (await Ticket.exists({ departmentId: req.params.id })) throw fail(400, 'Cannot delete department with existing tickets');
    const department = await Department.findByIdAndDelete(req.params.id);
    if (!department) throw fail(404, 'Department not found');
    await logAction(req.user._id, 'DELETE_DEPARTMENT', 'Department', req.params.id);
    res.json({ message: 'Department deleted' });
  } catch (err) { next(err); }
};

export const listUsers = async (req, res, next) => {
  try {
    const { role, q, page = 1 } = req.query;
    const f = {};
    if (role && role !== 'All') f.role = role;
    if (q) f.$or = [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }, { enrollmentNo: new RegExp(q, 'i') }];
    const limit = req.query.all === 'true' ? 100 : 15, p = Math.max(Number(page), 1);
    const [users, total] = await Promise.all([User.find(f).populate('department', 'name program').populate('departmentId', 'name program').sort('-createdAt').skip((p - 1) * limit).limit(limit), User.countDocuments(f)]);
    res.json({ users, page: p, totalPages: Math.max(Math.ceil(total / limit), 1), total });
  } catch (err) { next(err); }
};

export const createUser = async (req, res, next) => {
  try {
    const data = z.object({
      name: z.string().trim().min(2),
      email: z.string().trim().email(),
      phone: z.string().trim().optional(),
      role: z.enum(['staff', 'hod']).default('staff'),
      department: z.string().optional(),
      departmentId: z.string().optional(),
    }).parse(req.body);
    const deptId = data.departmentId || data.department;
    if (!deptId || !mongoose.isValidObjectId(deptId)) throw fail(400, 'Department is required');
    const dept = await Department.findById(deptId);
    if (!dept) throw fail(400, 'Department not found');
    const tempPass = crypto.randomBytes(5).toString('hex');
    const user = await User.create({
      name: data.name,
      email: data.email,
      phone: data.phone || undefined,
      role: data.role,
      department: dept._id,
      departmentId: dept._id,
      passwordHash: await bcrypt.hash(tempPass, 10),
      mustChangePassword: true,
      isVerified: true,
      isActive: true,
    });
    if (user.role === 'hod') {
      dept.hodId = user._id;
      await dept.save();
    }
    await sendTempPasswordEmail(user.email, { name: user.name, password: tempPass });
    await logAction(req.user._id, 'CREATE_USER', 'User', user._id);
    res.status(201).json({ user: await User.findById(user._id).populate('department', 'name program').populate('departmentId', 'name program') });
  } catch (err) { next(err); }
};

export const assignUserDepartment = async (req, res, next) => {
  try {
    const body = z.object({ departmentId: z.string().optional(), department: z.string().optional() }).parse(req.body);
    const deptId = body.departmentId || body.department;
    if (!deptId || !mongoose.isValidObjectId(deptId)) throw fail(400, 'Department is required');
    const [user, dept] = await Promise.all([User.findById(req.params.id), Department.findById(deptId)]);
    if (!user) throw fail(404, 'User not found');
    if (!dept) throw fail(400, 'Department not found');
    user.departmentId = dept._id;
    user.department = dept._id;
    await user.save();
    if (user.role === 'hod') {
      await Department.updateMany({ hodId: user._id, _id: { $ne: dept._id } }, { $unset: { hodId: 1 } });
      dept.hodId = user._id;
      await dept.save();
    }
    await logAction(req.user._id, 'ASSIGN_DEPARTMENT', 'User', user._id);
    res.json({ user: await User.findById(user._id).populate('department', 'name program').populate('departmentId', 'name program') });
  } catch (err) { next(err); }
};

export const toggleUserActive = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) throw fail(400, 'Cannot deactivate your own account');
    const user = await User.findById(req.params.id).populate('department', 'name');
    if (!user) throw fail(404, 'User not found');
    user.isActive = typeof req.body?.isActive === 'boolean' ? req.body.isActive : !user.isActive;
    await user.save();
    await logAction(req.user._id, user.isActive ? 'ACTIVATE_USER' : 'DEACTIVATE_USER', 'User', user._id);
    res.json({ user });
  } catch (err) { next(err); }
};

export const resetUserPassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || !user.email) throw fail(404, 'User with email not found');
    const tempPass = crypto.randomBytes(5).toString('hex');
    user.passwordHash = await bcrypt.hash(tempPass, 10);
    user.mustChangePassword = true;
    await user.save();
    await sendTempPasswordEmail(user.email, { name: user.name, password: tempPass, isReset: true });
    await logAction(req.user._id, 'RESET_PASSWORD', 'User', user._id);
    res.json({ message: 'Temporary password sent' });
  } catch (err) { next(err); }
};

export const listTickets = async (req, res, next) => {
  try {
    const f = ticketFilter(req.query);
    const limit = 15, p = Math.max(Number(req.query.page) || 1, 1);
    const [tickets, total] = await Promise.all([
      Ticket.find(f).populate('departmentId', 'name').populate('studentId', 'name enrollmentNo').populate('assignedTo', 'name').sort('-createdAt').skip((p - 1) * limit).limit(limit),
      Ticket.countDocuments(f),
    ]);
    res.json({ tickets, page: p, totalPages: Math.max(Math.ceil(total / limit), 1), total });
  } catch (err) { next(err); }
};

export const reassignTicket = async (req, res, next) => {
  try {
    const { departmentId, assignedTo } = z.object({ departmentId: z.string().min(1), assignedTo: z.string().optional().nullable() }).parse(req.body);
    const [ticket, dept, staff] = await Promise.all([Ticket.findById(req.params.id), Department.findById(departmentId), assignedTo ? User.findById(assignedTo) : null]);
    if (!ticket) throw fail(404, 'Ticket not found');
    if (!dept) throw fail(404, 'Department not found');
    if (assignedTo && !staff) throw fail(404, 'Staff member not found');
    Object.assign(ticket, { departmentId: dept._id, assignedTo: staff?._id || undefined, status: staff ? 'Assigned' : 'Open' });
    ticket.timeline.push({ status: ticket.status, action: `Reassigned to ${dept.name}${staff ? ` (${staff.name})` : ''}`, by: req.user.name });
    await ticket.save();
    const io = req.app.get('io');
    io?.to(ticket.studentId.toString()).emit('ticket-updated', { ticketId: ticket._id });
    await notifyUser(io, { userId: ticket.studentId, message: `${ticket.ticketNo} reassigned to ${dept.name}`, ticketId: ticket._id });
    if (staff) await notifyUser(io, { userId: staff._id, message: `Ticket ${ticket.ticketNo} assigned to you`, ticketId: ticket._id });
    await logAction(req.user._id, 'REASSIGN_TICKET', 'Ticket', ticket._id);
    res.json({ ticket });
  } catch (err) { next(err); }
};

export const exportTicketsCsv = async (req, res, next) => {
  try {
    const f = ticketFilter(req.query);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="tickets-report.csv"');
    res.write('Ticket No,Title,Department,Category,Priority,Status,Student,Enrollment No,Assigned To,Created At,Due At,Resolved At\n');
    const cursor = Ticket.find(f).populate('departmentId', 'name').populate('studentId', 'name enrollmentNo').populate('assignedTo', 'name').sort('-createdAt').cursor();
    for await (const t of cursor) {
      res.write(`${[t.ticketNo, t.title, t.departmentId?.name, t.category, t.priority, t.status, t.isAnonymous ? 'Anonymous' : t.studentId?.name, t.isAnonymous ? '' : t.studentId?.enrollmentNo, t.assignedTo?.name, t.createdAt?.toISOString(), t.dueAt?.toISOString(), t.resolvedAt?.toISOString() || ''].map(csv).join(',')}\n`);
    }
    res.end();
  } catch (err) { next(err); }
};
