import { notifyUser } from '../notifications/controller.js';
import { Ticket } from '../tickets/model.js';
import { Comment } from './model.js';

const ensureAccess = async (ticketId, user) => {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw Object.assign(new Error('Ticket not found'), { status: 404 });
  if (user.role === 'student' && ticket.studentId.toString() !== user._id.toString()) {
    throw Object.assign(new Error('Forbidden'), { status: 403 });
  }
  if (['staff', 'hod'].includes(user.role)) {
    const deptId = user.department?._id || user.department;
    if (ticket.departmentId.toString() !== deptId?.toString()) {
      throw Object.assign(new Error('Forbidden'), { status: 403 });
    }
  }
  return ticket;
};

export const getComments = async (req, res, next) => {
  try {
    await ensureAccess(req.params.id, req.user);
    const filter = { ticketId: req.params.id };
    if (req.user.role === 'student') filter.isInternalNote = { $ne: true };
    const comments = await Comment.find(filter).populate('senderId', 'name role').sort('createdAt');
    res.json({ comments });
  } catch (err) {
    next(err);
  }
};

export const addComment = async (req, res, next) => {
  try {
    const ticket = await ensureAccess(req.params.id, req.user);
    const message = (req.body.message || '').trim();
    const attachments = (req.files || []).map((f) => ({
      name: f.originalname,
      url: `/uploads/${f.filename}`,
      mimeType: f.mimetype,
      size: f.size,
    }));
    if (!message && attachments.length === 0) return res.status(400).json({ message: 'Message or attachment required' });
    const isInternalNote = req.user.role !== 'student' && (req.body.isInternalNote === true || req.body.isInternalNote === 'true');
    const comment = await Comment.create({ ticketId: ticket._id, senderId: req.user._id, message, attachments, isInternalNote });
    if (req.user.role === 'student' && ticket.status === 'Waiting for Student') {
      ticket.status = 'In Progress';
      ticket.timeline.push({ status: 'In Progress', action: 'Student replied', by: req.user.name });
      await ticket.save();
    }
    const populated = await comment.populate('senderId', 'name role');
    const io = req.app.get('io');
    if (!isInternalNote) {
      io?.to(ticket.studentId.toString()).emit('ticket-updated', { ticketId: ticket._id, comment: populated });
      if (req.user.role !== 'student') {
        await notifyUser(io, { userId: ticket.studentId, message: `Staff replied on ${ticket.ticketNo}`, ticketId: ticket._id });
      }
    }
    if (ticket.assignedTo) {
      io?.to(ticket.assignedTo.toString()).emit('ticket-updated', { ticketId: ticket._id, comment: populated });
      if (req.user.role === 'student') {
        await notifyUser(io, { userId: ticket.assignedTo, message: `New reply on ${ticket.ticketNo}`, ticketId: ticket._id });
      }
    }
    res.status(201).json({ comment: populated });
  } catch (err) {
    next(err);
  }
};
