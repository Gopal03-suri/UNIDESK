import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate.js';
import {
  castVote,
  createProposal,
  getActivePolls,
  getAllProposalsAdmin,
  getMyProposals,
  getPollResults,
  getReviewQueue,
  openVoting,
  postDecision,
  reviewProposal,
} from './controller.js';

export const proposalRoutes = Router();
proposalRoutes.use(authenticate);
proposalRoutes.post('/', authorize('student'), createProposal);
proposalRoutes.get('/', authorize('admin'), getAllProposalsAdmin);
proposalRoutes.get('/my', authorize('student'), getMyProposals);
proposalRoutes.get('/review', authorize('hod'), getReviewQueue);
proposalRoutes.patch('/:id/review', authorize('hod'), reviewProposal);
proposalRoutes.post('/:id/open-voting', authorize('hod'), openVoting);
proposalRoutes.patch('/:id/decision', authorize('hod'), postDecision);

export const pollRoutes = Router();
pollRoutes.use(authenticate);
pollRoutes.get('/active', authorize('student'), getActivePolls);
pollRoutes.post('/:id/vote', authorize('student'), castVote);
pollRoutes.get('/:id/results', authorize('student', 'hod', 'admin'), getPollResults);
