import mongoose from 'mongoose';

const cannedReplySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    text: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export const CannedReply = mongoose.model('CannedReply', cannedReplySchema);
