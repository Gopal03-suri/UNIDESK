import mongoose from 'mongoose';

const voteReceiptSchema = new mongoose.Schema({
  proposalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Proposal', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  votedAt: { type: Date, default: Date.now },
});

voteReceiptSchema.index({ proposalId: 1, studentId: 1 }, { unique: true });

export const VoteReceipt = mongoose.model('VoteReceipt', voteReceiptSchema);
