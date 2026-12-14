import mongoose from 'mongoose';

const timelineSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    action: { type: String, required: true },
    by: { type: String, required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const attachmentSchema = new mongoose.Schema(
  {
    name: String,
    url: String,
    mimeType: String,
    size: Number,
  },
  { _id: false }
);

const ticketSchema = new mongoose.Schema(
  {
    ticketNo: { type: String, required: true, unique: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    category: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    status: {
      type: String,
      enum: ['Open', 'Assigned', 'In Progress', 'Waiting for Student', 'Visit Required', 'Resolved', 'Closed'],
      default: 'Open',
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    attachments: [attachmentSchema],
    dueAt: { type: Date, required: true },
    rating: { type: Number, min: 1, max: 5 },
    feedback: { type: String, trim: true },
    isAnonymous: { type: Boolean, default: false },
    escalated: { type: Boolean, default: false },
    lastNudgedAt: { type: Date },
    resolvedAt: { type: Date },
    timeline: [timelineSchema],
  },
  { timestamps: true }
);

export const Ticket = mongoose.model('Ticket', ticketSchema);
