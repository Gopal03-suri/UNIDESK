import { api } from '../../lib/axios';

const data = (p) => p.then((r) => r.data);

export const createProposalApi = (body) => data(api.post('/proposals', body));
export const getMyProposalsApi = () => data(api.get('/proposals/my'));
export const getReviewProposalsApi = () => data(api.get('/proposals/review'));
export const getAdminProposalsApi = () => data(api.get('/proposals'));
export const reviewProposalApi = (id, body) => data(api.patch(`/proposals/${id}/review`, body));
export const openVotingApi = (id, endAt) => data(api.post(`/proposals/${id}/open-voting`, { endAt }));
export const decideProposalApi = (id, body) => data(api.patch(`/proposals/${id}/decision`, body));
export const getActivePollsApi = () => data(api.get('/polls/active'));
export const votePollApi = (id, choice) => data(api.post(`/polls/${id}/vote`, { choice }));
export const getPollResultsApi = (id) => data(api.get(`/polls/${id}/results`));
