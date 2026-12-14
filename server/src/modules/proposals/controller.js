import mongoose from 'mongoose';
import { z } from 'zod';
import { notifyUser } from '../notifications/controller.js';
import { User } from '../users/user.model.js';
import { Proposal } from './model.js';
import { VoteReceipt } from './voteReceipt.model.js';

const fail = (status, message) => Object.assign(new Error(message), { status });

const deptOf = (user) => {
  const id = user.departmentId?._id || user.departmentId || user.department?._id || user.department;
  if (!id) throw fail(400, 'Department not assigned to user');
  return id;
};

const addTimeline = (proposal, status, action, by) => {
  proposal.timeline.push({ status, action, by });
};

const createSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(5).max(2000),
  suggestedSolution: z.string().trim().min(5).max(2000),
});

const reviewSchema = z.object({
  action: z.enum(['reject', 'need-info', 'approve']),
  note: z.string().trim().max(1000).optional(),
});

const openVotingSchema = z.object({
  endAt: z.string().min(1),
});

const voteSchema = z.object({
  choice: z.enum(['yes', 'no']),
});

const decisionSchema = z.object({
  result: z.enum(['Accepted', 'Declined', 'Implemented']),
  note: z.string().trim().max(1000).optional(),
});

const sanitizeVotingForStudent = (proposal, hasVoted) => {
  const obj = proposal.toObject();
  if (obj.status === 'VotingOpen' && !hasVoted && obj.voting) {
    obj.voting = { endAt: obj.voting.endAt, eligibleCount: obj.voting.eligibleCount };
  }
  return obj;
};

export const createProposal = async (req, res, next) => {
  try {
    const data = createSchema.parse(req.body);
    const departmentId = deptOf(req.user);
    const year = new Date().getFullYear();
    const last = await Proposal.findOne({ proposalNo: new RegExp(`^UV-${year}-`) }).sort('-proposalNo');
    const seq = last ? Number(last.proposalNo.split('-')[2]) + 1 : 1;
    const proposalNo = `UV-${year}-${String(seq).padStart(5, '0')}`;
    const proposal = await Proposal.create({
      ...data,
      proposalNo,
      createdBy: req.user._id,
      departmentId,
      status: 'Submitted',
      timeline: [{ status: 'Submitted', action: 'Proposal submitted', by: req.user.name }],
    });
    const io = req.app.get('io');
    const hods = await User.find({
      role: 'hod',
      $or: [{ departmentId }, { department: departmentId }],
      isActive: true,
    }).select('_id');
    await Promise.all(
      hods.map((h) => notifyUser(io, { userId: h._id, message: `New proposal ${proposalNo}: ${proposal.title}` }))
    );
    res.status(201).json({ proposal });
  } catch (err) {
    next(err);
  }
};

export const getMyProposals = async (req, res, next) => {
  try {
    const docs = await Proposal.find({ createdBy: req.user._id })
      .populate('departmentId', 'name program')
      .sort('-createdAt');
    const openIds = docs.filter((p) => p.status === 'VotingOpen').map((p) => p._id);
    const receipts = openIds.length
      ? await VoteReceipt.find({ studentId: req.user._id, proposalId: { $in: openIds } }).select('proposalId')
      : [];
    const votedSet = new Set(receipts.map((r) => r.proposalId.toString()));
    const proposals = docs.map((p) => sanitizeVotingForStudent(p, votedSet.has(p._id.toString())));
    res.json({ proposals });
  } catch (err) {
    next(err);
  }
};

export const getReviewQueue = async (req, res, next) => {
  try {
    const proposals = await Proposal.find({ departmentId: deptOf(req.user) })
      .populate('createdBy', 'name enrollmentNo')
      .populate('departmentId', 'name program')
      .sort('-createdAt');
    res.json({ proposals });
  } catch (err) {
    next(err);
  }
};

export const getAllProposalsAdmin = async (req, res, next) => {
  try {
    const [docs, hods] = await Promise.all([
      Proposal.find()
        .populate('departmentId', 'name program hodId')
        .populate('createdBy', 'name enrollmentNo')
        .sort('-createdAt'),
      User.find({ role: 'hod', isActive: true }).select('departmentId department'),
    ]);
    const hodDeptIds = new Set(
      hods.flatMap((h) => [h.departmentId?.toString(), h.department?.toString()].filter(Boolean))
    );
    const proposals = docs.map((p) => ({
      ...p.toObject(),
      hasHod: Boolean(p.departmentId?.hodId) || hodDeptIds.has(p.departmentId?._id?.toString()),
    }));
    res.json({ proposals });
  } catch (err) {
    next(err);
  }
};

export const reviewProposal = async (req, res, next) => {
  try {
    const { action, note } = reviewSchema.parse(req.body);
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) throw fail(404, 'Proposal not found');
    if (proposal.departmentId.toString() !== deptOf(req.user).toString()) throw fail(403, 'Forbidden');
    if (!['Submitted', 'NeedInfo'].includes(proposal.status)) {
      throw fail(400, 'Proposal cannot be reviewed in current status');
    }
    const statusMap = { reject: 'Rejected', 'need-info': 'NeedInfo', approve: 'Approved' };
    const status = statusMap[action];
    proposal.status = status;
    proposal.reviewNote = note || '';
    addTimeline(proposal, status, note ? `${status}: ${note}` : status, req.user.name);
    await proposal.save();
    res.json({ proposal });
  } catch (err) {
    next(err);
  }
};

export const openVoting = async (req, res, next) => {
  try {
    const { endAt } = openVotingSchema.parse(req.body);
    const endDate = new Date(endAt);
    if (Number.isNaN(endDate.getTime()) || endDate <= new Date()) {
      throw fail(400, 'Valid future endAt date is required');
    }
    const deptId = deptOf(req.user);
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) throw fail(404, 'Proposal not found');
    if (proposal.departmentId.toString() !== deptId.toString()) throw fail(403, 'Forbidden');
    if (proposal.status !== 'Approved') throw fail(400, 'Proposal must be approved before voting');

    const studentFilter = { role: 'student', $or: [{ departmentId: deptId }, { department: deptId }], isVerified: true };
    const eligibleCount = await User.countDocuments(studentFilter);
    proposal.status = 'VotingOpen';
    proposal.voting = { endAt: endDate, eligibleCount, yesCount: 0, noCount: 0 };
    addTimeline(proposal, 'VotingOpen', 'Voting opened', req.user.name);
    await proposal.save();

    const io = req.app.get('io');
    const students = await User.find({ ...studentFilter, isActive: true }).select('_id');
    await Promise.all(
      students.map((s) => notifyUser(io, { userId: s._id, message: `New poll open: ${proposal.title}` }))
    );

    res.json({ proposal });
  } catch (err) {
    next(err);
  }
};

export const getActivePolls = async (req, res, next) => {
  try {
    const deptId = deptOf(req.user);
    const docs = await Proposal.find({
      departmentId: deptId,
      status: 'VotingOpen',
      'voting.endAt': { $gt: new Date() },
    })
      .populate('departmentId', 'name program')
      .sort('-createdAt');
    const receipts = docs.length
      ? await VoteReceipt.find({ studentId: req.user._id, proposalId: { $in: docs.map((d) => d._id) } }).select('proposalId')
      : [];
    const votedSet = new Set(receipts.map((r) => r.proposalId.toString()));
    const polls = docs.map((p) => {
      const hasVoted = votedSet.has(p._id.toString());
      return { ...sanitizeVotingForStudent(p, hasVoted), hasVoted };
    });
    res.json({ polls });
  } catch (err) {
    next(err);
  }
};

export const castVote = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { choice } = voteSchema.parse(req.body);
    const deptId = deptOf(req.user);
    let updated;

    await session.withTransaction(async () => {
      const proposal = await Proposal.findById(req.params.id).session(session);
      if (!proposal) throw fail(404, 'Proposal not found');
      if (proposal.departmentId.toString() !== deptId.toString()) throw fail(403, 'Forbidden');
      if (proposal.status !== 'VotingOpen' || !proposal.voting?.endAt || proposal.voting.endAt <= new Date()) {
        throw fail(400, 'Poll is not open');
      }

      await VoteReceipt.create(
        [{ proposalId: proposal._id, studentId: req.user._id, votedAt: new Date() }],
        { session }
      );

      const field = choice === 'yes' ? 'voting.yesCount' : 'voting.noCount';
      updated = await Proposal.findByIdAndUpdate(
        proposal._id,
        { $inc: { [field]: 1 } },
        { new: true, session }
      );
    });

    req.app.get('io')?.to(`poll:${updated._id}`).emit('poll:update', {
      proposalId: updated._id,
      voting: updated.voting,
    });
    res.json({ voting: updated.voting, hasVoted: true });
  } catch (err) {
    if (err?.code === 11000) return res.status(409).json({ message: 'already voted' });
    next(err);
  } finally {
    await session.endSession();
  }
};

export const getPollResults = async (req, res, next) => {
  try {
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) throw fail(404, 'Proposal not found');
    if (req.user.role === 'hod' && proposal.departmentId.toString() !== deptOf(req.user).toString()) {
      throw fail(403, 'Forbidden');
    }
    if (req.user.role === 'student') {
      if (proposal.departmentId.toString() !== deptOf(req.user).toString()) throw fail(403, 'Forbidden');
      const voted = await VoteReceipt.exists({ proposalId: proposal._id, studentId: req.user._id });
      if (!voted) throw fail(403, 'Vote first to view results');
    }
    res.json({
      proposalId: proposal._id,
      status: proposal.status,
      voting: proposal.voting,
      finalDecision: proposal.finalDecision,
    });
  } catch (err) {
    next(err);
  }
};

export const postDecision = async (req, res, next) => {
  try {
    const { result, note } = decisionSchema.parse(req.body);
    const deptId = deptOf(req.user);
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) throw fail(404, 'Proposal not found');
    if (proposal.departmentId.toString() !== deptId.toString()) throw fail(403, 'Forbidden');
    if (!['VotingOpen', 'VotingClosed', 'Accepted', 'Declined'].includes(proposal.status)) {
      throw fail(400, 'Proposal is not ready for final decision');
    }

    const yes = proposal.voting?.yesCount || 0;
    const no = proposal.voting?.noCount || 0;
    const againstMajority = (yes > no && result === 'Declined') || (no > yes && result !== 'Declined');
    if (againstMajority && !note?.trim()) {
      throw fail(400, 'Note is required when decision goes against vote majority');
    }

    proposal.status = result;
    proposal.finalDecision = { result, note: note || '' };
    addTimeline(proposal, result, note ? `Decision ${result}: ${note}` : `Decision: ${result}`, req.user.name);
    await proposal.save();

    const io = req.app.get('io');
    const students = await User.find({ role: 'student', $or: [{ departmentId: deptId }, { department: deptId }], isVerified: true, isActive: true }).select('_id');
    await Promise.all(
      students.map((s) => notifyUser(io, { userId: s._id, message: `Decision posted for "${proposal.title}": ${result}` }))
    );

    res.json({ proposal });
  } catch (err) {
    next(err);
  }
};
