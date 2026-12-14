import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    ticketId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    slot: { type: String, required: true },
    room: { type: String, required: true },
    status: {
      type: String,
      enum: ['proposed', 'confirmed', 'reschedule', 'done', 'missed'],
      default: 'proposed',
    },
  },
  { timestamps: true }
);

export const Appointment = mongoose.model('Appointment', appointmentSchema);
