import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    ticketId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, trim: true, default: '' },
    attachments: [{ name: String, url: String, mimeType: String, size: Number }],
    isInternalNote: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Comment = mongoose.model('Comment', commentSchema);
