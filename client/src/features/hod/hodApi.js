import { api } from '../../lib/axios';

const data = (p) => p.then((r) => r.data);

export const getHodSummaryApi = () => data(api.get('/hod/summary'));
export const getHodStaffApi = () => data(api.get('/hod/staff'));
export const getHodEscalatedApi = (page = 1) => data(api.get('/hod/escalated', { params: { page } }));
export const getSuggestAssigneeApi = () => data(api.get('/hod/suggest-assignee'));
export const reassignHodTicketApi = (id, assignedTo) => data(api.patch(`/hod/tickets/${id}/reassign`, { assignedTo }));
export const nudgeHodTicketApi = (id) => data(api.post(`/hod/tickets/${id}/nudge`));
export const updateHodSettingsApi = (body) => data(api.patch('/hod/settings', body));

export const downloadHodCsvApi = async (params) => {
  const res = await api.get('/hod/reports/tickets.csv', { params, responseType: 'blob' });
  const url = URL.createObjectURL(res.data);
  const a = Object.assign(document.createElement('a'), { href: url, download: 'department-tickets.csv' });
  a.click();
  URL.revokeObjectURL(url);
};
