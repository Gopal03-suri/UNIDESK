import { z } from 'zod';
import { Department } from '../departments/model.js';
import { notifyUser } from '../notifications/controller.js';
import { Ticket } from '../tickets/model.js';
import { User } from '../users/user.model.js';

const fail = (status, message) => Object.assign(new Error(message), { status });
const csv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const deptOf = (req) => {
  const id = req.user.department?._id || req.user.department;
  if (!id) throw fail(400, 'HOD is not assigned to a department');
  return id;
};
const maskAnon = (t) => (t.isAnonymous ? { ...t.toObject(), studentId: { name: 'Anonymous' } } : t);

const computeWorkload = async (deptId) => {
  const now = new Date(), weekAgo = new Date(Date.now() - 7 * 86400000);
  const [members, tickets] = await Promise.all([
    User.find({ department: deptId, role: { $in: ['staff', 'hod'] } }).select('name email role isActive').sort('name'),
    Ticket.find({ departmentId: deptId, assignedTo: { $ne: null } }).select('assignedTo status dueAt resolvedAt updatedAt rating'),
  ]);
  return members.map((u) => {
    const mine = tickets.filter((t) => t.assignedTo.toString() === u._id.toString());
    const open = mine.filter((t) => !['Resolved', 'Closed'].includes(t.status)).length;
    const overdue = mine.filter((t) => !['Resolved', 'Closed'].includes(t.status) && t.dueAt < now).length;
    const resolvedWeek = mine.filter((t) => ['Resolved', 'Closed'].includes(t.status) && (t.resolvedAt || t.updatedAt) >= weekAgo).length;
    const rated = mine.filter((t) => t.rating);
    const avgRating = rated.length ? Number((rated.reduce((a, t) => a + t.rating, 0) / rated.length).toFixed(1)) : 0;
    return { staffId: u._id, name: u.name, email: u.email, role: u.role, isActive: u.isActive, open, overdue, resolvedWeek, avgRating };
  });
};

export const getHodSummary = async (req, res, next) => {
  try {
    const deptId = deptOf(req), now = new Date();
    const start14 = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 13));
    const start8w = new Date(Date.now() - 56 * 86400000);
    const [deptTotal, escalated, overdue, resolvedDocs, topCategories, perDayRaw, ratedDocs, workload, department] = await Promise.all([
      Ticket.countDocuments({ departmentId: deptId }),
      Ticket.countDocuments({ departmentId: deptId, escalated: true, status: { $nin: ['Resolved', 'Closed'] } }),
      Ticket.countDocuments({ departmentId: deptId, dueAt: { $lt: now }, status: { $nin: ['Resolved', 'Closed'] } }),
      Ticket.find({ departmentId: deptId, status: { $in: ['Resolved', 'Closed'] } }).select('createdAt resolvedAt updatedAt'),
      Ticket.aggregate([{ $match: { departmentId: deptId } }, { $group: { _id: '$category', count: { $sum: 1 } } }, { $project: { _id: 0, name: '$_id', count: 1 } }, { $sort: { count: -1 } }, { $limit: 6 }]),
      Ticket.aggregate([{ $match: { departmentId: deptId, createdAt: { $gte: start14 } } }, { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } }]),
      Ticket.find({ departmentId: deptId, rating: { $gte: 1 }, updatedAt: { $gte: start8w } }).select('rating updatedAt'),
      computeWorkload(deptId),
      Department.findById(deptId).select('name email officeHours room categories'),
    ]);
    const avgResolutionHours = resolvedDocs.length ? Math.round(resolvedDocs.reduce((a, t) => a + (((t.resolvedAt || t.updatedAt) - t.createdAt) / 3600000), 0) / resolvedDocs.length) : 0;
    const allRated = await Ticket.find({ departmentId: deptId, rating: { $gte: 1 } }).select('rating');
    const avgRating = allRated.length ? Number((allRated.reduce((a, t) => a + t.rating, 0) / allRated.length).toFixed(1)) : 0;
    const dayMap = Object.fromEntries(perDayRaw.map((d) => [d._id, d.count]));
    const perDay = Array.from({ length: 14 }, (_, i) => {
      const date = new Date(start14.getTime() + i * 86400000).toISOString().slice(0, 10);
      return { date, count: dayMap[date] || 0 };
    });
    const ratingTrend = Array.from({ length: 8 }, (_, i) => {
      const wStart = start8w.getTime() + i * 7 * 86400000, wEnd = wStart + 7 * 86400000;
      const bucket = ratedDocs.filter((t) => t.updatedAt.getTime() >= wStart && t.updatedAt.getTime() < wEnd);
      return { week: new Date(wStart).toISOString().slice(5, 10), avgRating: bucket.length ? Number((bucket.reduce((a, t) => a + t.rating, 0) / bucket.length).toFixed(1)) : 0 };
    });
    res.json({ deptTotal, escalated, overdue, avgResolutionHours, avgRating, workload, topCategories, perDay, ratingTrend, department });
  } catch (err) { next(err); }
};

export const getHodStaff = async (req, res, next) => {
  try { res.json({ staff: await computeWorkload(deptOf(req)) }); } catch (err) { next(err); }
};

export const suggestAssignee = async (req, res, next) => {
  try {
    const active = (await computeWorkload(deptOf(req))).filter((s) => s.isActive).sort((a, b) => a.open - b.open);
    res.json({ staff: active[0] || null, candidates: active });
  } catch (err) { next(err); }
};

export const getEscalatedTickets = async (req, res, next) => {
  try {
    const deptId = deptOf(req), page = Math.max(Number(req.query.page) || 1, 1), limit = 15;
    const f = { departmentId: deptId, status: { $nin: ['Resolved', 'Closed'] }, $or: [{ escalated: true }, { dueAt: { $lt: new Date() } }] };
    const [tickets, total] = await Promise.all([
      Ticket.find(f).populate('studentId', 'name enrollmentNo').populate('assignedTo', 'name').sort('dueAt createdAt').skip((page - 1) * limit).limit(limit),
      Ticket.countDocuments(f),
    ]);
    res.json({ tickets: tickets.map(maskAnon), page, totalPages: Math.max(Math.ceil(total / limit), 1), total });
  } catch (err) { next(err); }
};

export const reassignDeptTicket = async (req, res, next) => {
  try {
    const deptId = deptOf(req);
    const { assignedTo } = z.object({ assignedTo: z.string().min(1) }).parse(req.body);
    const [ticket, staff] = await Promise.all([
      Ticket.findOne({ _id: req.params.id, departmentId: deptId }),
      User.findOne({ _id: assignedTo, department: deptId, role: { $in: ['staff', 'hod'] }, isActive: true }),
    ]);
    if (!ticket) throw fail(404, 'Ticket not found in your department');
    if (!staff) throw fail(400, 'Staff member must belong to your department');
    ticket.assignedTo = staff._id;
    if (ticket.status === 'Open') ticket.status = 'Assigned';
    ticket.timeline.push({ status: ticket.status, action: `Reassigned to ${staff.name} by HOD`, by: req.user.name });
    await ticket.save();
    const io = req.app.get('io');
    io?.to(ticket.studentId.toString()).emit('ticket-updated', { ticketId: ticket._id });
    io?.to(staff._id.toString()).emit('ticket-updated', { ticketId: ticket._id });
    await Promise.all([
      notifyUser(io, { userId: ticket.studentId, message: `${ticket.ticketNo} assigned to ${staff.name}`, ticketId: ticket._id }),
      notifyUser(io, { userId: staff._id, message: `Ticket ${ticket.ticketNo} reassigned to you`, ticketId: ticket._id }),
    ]);
    res.json({ ticket });
  } catch (err) { next(err); }
};

export const nudgeTicket = async (req, res, next) => {
  try {
    const ticket = await Ticket.findOne({ _id: req.params.id, departmentId: deptOf(req) });
    if (!ticket) throw fail(404, 'Ticket not found in your department');
    if (!ticket.assignedTo) throw fail(400, 'Ticket has no assigned staff to nudge');
    if (ticket.lastNudgedAt && Date.now() - ticket.lastNudgedAt.getTime() < 6 * 3600000) throw fail(429, 'Already nudged within the last 6 hours');
    ticket.lastNudgedAt = new Date();
    ticket.timeline.push({ status: ticket.status, action: 'HOD nudged staff for update', by: req.user.name });
    await ticket.save();
    const io = req.app.get('io');
    await notifyUser(io, { userId: ticket.assignedTo, message: `Please update ticket ${ticket.ticketNo}`, ticketId: ticket._id });
    io?.to(ticket.assignedTo.toString()).emit('ticket-updated', { ticketId: ticket._id });
    res.json({ message: 'Staff nudged' });
  } catch (err) { next(err); }
};

export const updateHodSettings = async (req, res, next) => {
  try {
    const data = z.object({
      officeHours: z.string().trim().min(2).optional(),
      room: z.string().trim().optional(),
      categories: z.array(z.object({ name: z.string().trim().min(1), slaHours: z.coerce.number().min(1) })).optional(),
    }).parse(req.body);
    const department = await Department.findByIdAndUpdate(deptOf(req), data, { new: true });
    if (!department) throw fail(404, 'Department not found');
    res.json({ department });
  } catch (err) { next(err); }
};

export const exportHodCsv = async (req, res, next) => {
  try {
    const f = { departmentId: deptOf(req) };
    if (req.query.from || req.query.to) {
      f.createdAt = {};
      if (req.query.from) f.createdAt.$gte = new Date(req.query.from);
      if (req.query.to) f.createdAt.$lte = new Date(`${req.query.to}T23:59:59.999Z`);
    }
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="department-tickets.csv"');
    res.write('Ticket No,Title,Category,Priority,Status,Student,Assigned To,Created At,Due At,Resolved At\n');
    const cursor = Ticket.find(f).populate('studentId', 'name').populate('assignedTo', 'name').sort('-createdAt').cursor();
    for await (const t of cursor) {
      res.write(`${[t.ticketNo, t.title, t.category, t.priority, t.status, t.isAnonymous ? 'Anonymous' : t.studentId?.name, t.assignedTo?.name, t.createdAt?.toISOString(), t.dueAt?.toISOString(), t.resolvedAt?.toISOString() || ''].map(csv).join(',')}\n`);
    }
    res.end();
  } catch (err) { next(err); }
};
