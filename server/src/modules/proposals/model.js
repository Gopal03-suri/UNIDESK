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

const proposalSchema = new mongoose.Schema(
  {
    proposalNo: { type: String, required: true, unique: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    suggestedSolution: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: [
        'Submitted',
        'NeedInfo',
        'Rejected',
        'Approved',
        'VotingOpen',
        'VotingClosed',
        'Accepted',
        'Declined',
        'Implemented',
      ],
      default: 'Submitted',
    },
    reviewNote: { type: String, trim: true, default: '' },
    voting: {
      endAt: Date,
      eligibleCount: { type: Number, default: 0 },
      yesCount: { type: Number, default: 0 },
      noCount: { type: Number, default: 0 },
    },
    finalDecision: {
      result: { type: String, enum: ['Accepted', 'Declined', 'Implemented'] },
      note: { type: String, trim: true },
    },
    timeline: [timelineSchema],
  },
  { timestamps: true }
);

export const Proposal = mongoose.model('Proposal', proposalSchema);
