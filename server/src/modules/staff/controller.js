import { z } from 'zod';
import { Appointment } from '../appointments/model.js';
import { Comment } from '../comments/model.js';
import { Department } from '../departments/model.js';
import { notifyUser } from '../notifications/controller.js';
import { Ticket } from '../tickets/model.js';

const deptOf = (req) => req.user.department?._id || req.user.department;
const maskAnon = (t) => (t.isAnonymous ? { ...t.toObject(), studentId: { name: 'Anonymous' } } : t);
const findDeptTicket = async (id, deptId) => {
  const t = await Ticket.findOne({ _id: id, departmentId: deptId });
  if (!t) throw Object.assign(new Error('Ticket not found in your department'), { status: 404 });
  return t;
};
const syncNotify = async (req, t, msg) => {
  const io = req.app.get('io');
  io?.to(t.studentId.toString()).emit('ticket-updated', { ticketId: t._id });
  io?.to(req.user._id.toString()).emit('ticket-updated', { ticketId: t._id });
  if (msg) await notifyUser(io, { userId: t.studentId, message: msg, ticketId: t._id });
};

export const getStaffSummary = async (req, res, next) => {
  try {
    const deptId = deptOf(req), now = new Date(), dayStart = new Date(new Date().setHours(0, 0, 0, 0));
    const base = { departmentId: deptId };
    const [newCount, assignedToMe, inProgress, overdue, resolvedToday, resolvedDocs, newQueue, overdueList, todayAppointments, myTickets] = await Promise.all([
      Ticket.countDocuments({ ...base, assignedTo: null, status: 'Open' }),
      Ticket.countDocuments({ ...base, assignedTo: req.user._id, status: { $nin: ['Resolved', 'Closed'] } }),
      Ticket.countDocuments({ ...base, assignedTo: req.user._id, status: 'In Progress' }),
      Ticket.countDocuments({ ...base, dueAt: { $lt: now }, status: { $nin: ['Resolved', 'Closed'] } }),
      Ticket.countDocuments({ ...base, status: { $in: ['Resolved', 'Closed'] }, updatedAt: { $gte: dayStart } }),
      Ticket.find({ ...base, status: { $in: ['Resolved', 'Closed'] } }).select('createdAt resolvedAt updatedAt rating').limit(50),
      Ticket.find({ ...base, assignedTo: null, status: 'Open' }).populate('studentId', 'name enrollmentNo').sort('-createdAt').limit(5),
      Ticket.find({ ...base, status: { $nin: ['Resolved', 'Closed'] } }).populate('studentId', 'name').sort('dueAt').limit(5),
      Appointment.find({ staffId: req.user._id, status: { $in: ['proposed', 'confirmed'] } }).populate('studentId', 'name').populate('ticketId', 'ticketNo title').sort('date slot').limit(5),
      Ticket.find({ ...base, assignedTo: req.user._id, status: { $ne: 'Closed' } }).populate('studentId', 'name enrollmentNo').sort('-updatedAt').limit(8),
    ]);
    const avgResolutionHours = resolvedDocs.length ? Math.round(resolvedDocs.reduce((a, t) => a + (((t.resolvedAt || t.updatedAt) - t.createdAt) / 3600000), 0) / resolvedDocs.length) : 0;
    const rated = resolvedDocs.filter((t) => t.rating);
    const avgRating = rated.length ? Number((rated.reduce((a, t) => a + t.rating, 0) / rated.length).toFixed(1)) : 0;
    res.json({ newCount, assignedToMe, inProgress, overdue, resolvedToday, avgResolutionHours, avgRating, newQueue: newQueue.map(maskAnon), overdueList: overdueList.map(maskAnon), todayAppointments, myTickets: myTickets.map(maskAnon) });
  } catch (err) { next(err); }
};

export const getStaffTickets = async (req, res, next) => {
  try {
    const { status, priority, category, q, assigned, overdue, escalated, page = 1, all } = req.query;
    const filter = { departmentId: deptOf(req) };
    if (status && status !== 'All') filter.status = status;
    if (priority && priority !== 'All') filter.priority = priority;
    if (category && category !== 'All') filter.category = category;
    if (assigned === 'me') filter.assignedTo = req.user._id;
    else if (assigned === 'unassigned') filter.assignedTo = null;
    else if (assigned && assigned !== 'All') filter.assignedTo = assigned;
    if (escalated === 'true') { filter.escalated = true; filter.status = { $nin: ['Resolved', 'Closed'] }; }
    if (overdue === 'true') { filter.dueAt = { $lt: new Date() }; filter.status = { $nin: ['Resolved', 'Closed'] }; }
    if (q) filter.$or = [{ ticketNo: new RegExp(q, 'i') }, { title: new RegExp(q, 'i') }];
    const limit = all === 'true' ? 100 : 12, skip = (Math.max(Number(page), 1) - 1) * limit;
    const [tickets, total, dept] = await Promise.all([
      Ticket.find(filter).populate('studentId', 'name enrollmentNo').populate('assignedTo', 'name').sort('-createdAt').skip(skip).limit(limit),
      Ticket.countDocuments(filter),
      Department.findById(deptOf(req)).select('name categories'),
    ]);
    res.json({ tickets: tickets.map(maskAnon), page: Number(page), totalPages: Math.max(Math.ceil(total / limit), 1), total, department: dept });
  } catch (err) { next(err); }
};

export const acceptTicket = async (req, res, next) => {
  try {
    const t = await findDeptTicket(req.params.id, deptOf(req));
    t.assignedTo = req.user._id;
    t.status = 'Assigned';
    t.timeline.push({ status: 'Assigned', action: 'Accepted by staff', by: req.user.name });
    await t.save();
    await syncNotify(req, t, `${t.ticketNo} assigned to ${req.user.name}`);
    res.json({ ticket: t });
  } catch (err) { next(err); }
};

export const updateStatus = async (req, res, next) => {
  try {
    const { status, note } = z.object({ status: z.enum(['Open', 'Assigned', 'In Progress', 'Waiting for Student', 'Resolved']), note: z.string().trim().optional() }).parse(req.body);
    const t = await findDeptTicket(req.params.id, deptOf(req));
    t.status = status;
    if (status === 'Resolved') t.resolvedAt = new Date();
    t.timeline.push({ status, action: note || `Status changed to ${status}`, by: req.user.name });
    await t.save();
    await syncNotify(req, t, `${t.ticketNo} is now ${status}`);
    res.json({ ticket: t });
  } catch (err) { next(err); }
};

export const transferTicket = async (req, res, next) => {
  try {
    const { departmentId, reason } = z.object({ departmentId: z.string().min(1), reason: z.string().trim().min(3) }).parse(req.body);
    const [t, dept] = await Promise.all([findDeptTicket(req.params.id, deptOf(req)), Department.findById(departmentId)]);
    if (!dept) return res.status(404).json({ message: 'Target department not found' });
    Object.assign(t, { departmentId, assignedTo: undefined, status: 'Open' });
    t.timeline.push({ status: 'Open', action: `Transferred to ${dept.name}: ${reason}`, by: req.user.name });
    await t.save();
    await syncNotify(req, t, `${t.ticketNo} transferred to ${dept.name}`);
    res.json({ ticket: t });
  } catch (err) { next(err); }
};

export const addInternalNote = async (req, res, next) => {
  try {
    const { message } = z.object({ message: z.string().trim().min(1) }).parse(req.body);
    const t = await findDeptTicket(req.params.id, deptOf(req));
    const comment = await (await Comment.create({ ticketId: t._id, senderId: req.user._id, message, isInternalNote: true })).populate('senderId', 'name role');
    req.app.get('io')?.to(req.user._id.toString()).emit('ticket-updated', { ticketId: t._id });
    res.status(201).json({ comment });
  } catch (err) { next(err); }
};

export const requestDocument = async (req, res, next) => {
  try {
    const { message } = z.object({ message: z.string().trim().min(2).default('Please upload the required supporting document.') }).parse(req.body);
    const t = await findDeptTicket(req.params.id, deptOf(req));
    t.status = 'Waiting for Student';
    t.timeline.push({ status: 'Waiting for Student', action: `Document requested: ${message}`, by: req.user.name });
    await Promise.all([t.save(), Comment.create({ ticketId: t._id, senderId: req.user._id, message: `Document requested: ${message}` })]);
    await syncNotify(req, t, `Action needed on ${t.ticketNo}: upload requested document`);
    res.json({ ticket: t });
  } catch (err) { next(err); }
};

export const createStaffAppointment = async (req, res, next) => {
  try {
    const { ticketId, date, slot, room } = z.object({ ticketId: z.string().min(1), date: z.string().min(1), slot: z.string().min(1), room: z.string().min(1) }).parse(req.body);
    const t = await findDeptTicket(ticketId, deptOf(req));
    const appointment = await Appointment.create({ ticketId: t._id, studentId: t.studentId, staffId: req.user._id, date, slot, room });
    t.status = 'Visit Required';
    t.timeline.push({ status: 'Visit Required', action: `Visit scheduled: ${date} ${slot} (${room})`, by: req.user.name });
    await t.save();
    await syncNotify(req, t, `Visit scheduled for ${t.ticketNo} on ${date} at ${slot}`);
    res.status(201).json({ appointment });
  } catch (err) { next(err); }
};

export const getStaffAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ staffId: req.user._id }).populate('studentId', 'name enrollmentNo').populate('ticketId', 'ticketNo title').sort('date slot');
    res.json({ appointments });
  } catch (err) { next(err); }
};

export const checkInAppointment = async (req, res, next) => {
  try {
    const status = req.body?.status === 'missed' ? 'missed' : 'done';
    const appt = await Appointment.findOneAndUpdate({ _id: req.params.id, staffId: req.user._id }, { status }, { new: true });
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    req.app.get('io')?.to(appt.studentId.toString()).emit('ticket-updated', { ticketId: appt.ticketId });
    res.json({ appointment: appt });
  } catch (err) { next(err); }
};
