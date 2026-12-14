import { z } from 'zod';
import { notifyUser } from '../notifications/controller.js';
import { Appointment } from './model.js';

const updateSchema = z.object({
  action: z.enum(['confirm', 'reschedule']),
});

export const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ studentId: req.user._id })
      .populate('ticketId', 'ticketNo title')
      .populate('staffId', 'name')
      .sort('date');
    res.json({ appointments });
  } catch (err) {
    next(err);
  }
};

export const updateAppointment = async (req, res, next) => {
  try {
    const { action } = updateSchema.parse(req.body);
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    if (appointment.studentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    appointment.status = action === 'confirm' ? 'confirmed' : 'reschedule';
    await appointment.save();
    const io = req.app.get('io');
    io?.to(req.user._id.toString()).emit('ticket-updated', { ticketId: appointment.ticketId });
    await notifyUser(io, {
      userId: appointment.staffId,
      message: `Student requested ${appointment.status} for appointment`,
      ticketId: appointment.ticketId,
    });
    res.json({ appointment });
  } catch (err) {
    next(err);
  }
};
