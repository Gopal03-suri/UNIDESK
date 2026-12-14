import { api } from '../../lib/axios';

const data = (p) => p.then((r) => r.data);

export const getAdminSummaryApi = (days = 30) => data(api.get('/admin/summary', { params: { days } }));
export const getDepartmentsApi = () => data(api.get('/admin/departments'));
export const createDepartmentApi = (body) => data(api.post('/admin/departments', body));
export const updateDepartmentApi = (id, body) => data(api.patch(`/admin/departments/${id}`, body));
export const deleteDepartmentApi = (id) => data(api.delete(`/admin/departments/${id}`));

export const getUsersApi = (params) => data(api.get('/admin/users', { params }));
export const createUserApi = (body) => data(api.post('/admin/users', body));
export const assignUserDepartmentApi = (id, departmentId) =>
  data(api.patch(`/admin/users/${id}/department`, { departmentId }));
export const toggleUserActiveApi = (id) => data(api.patch(`/admin/users/${id}/active`));
export const resetUserPasswordApi = (id) => data(api.post(`/admin/users/${id}/reset-password`));

export const getAdminTicketsApi = (params) => data(api.get('/admin/tickets', { params }));
export const reassignTicketApi = (id, body) => data(api.patch(`/admin/tickets/${id}/reassign`, body));

export const getFaqsApi = (q) => data(api.get('/admin/faqs', { params: { q } }));
export const createFaqApi = (body) => data(api.post('/admin/faqs', body));
export const updateFaqApi = (id, body) => data(api.patch(`/admin/faqs/${id}`, body));
export const deleteFaqApi = (id) => data(api.delete(`/admin/faqs/${id}`));

export const getAnnouncementsApi = () => data(api.get('/admin/announcements'));
export const createAnnouncementApi = (body) => data(api.post('/admin/announcements', body));
export const updateAnnouncementApi = (id, body) => data(api.patch(`/admin/announcements/${id}`, body));
export const deleteAnnouncementApi = (id) => data(api.delete(`/admin/announcements/${id}`));

export const getAuditLogsApi = (page = 1) => data(api.get('/admin/audit-logs', { params: { page } }));
export const downloadTicketsCsvApi = async (params) => {
  const res = await api.get('/admin/reports/tickets.csv', { params, responseType: 'blob' });
  const url = URL.createObjectURL(res.data);
  const a = Object.assign(document.createElement('a'), { href: url, download: 'tickets-report.csv' });
  a.click();
  URL.revokeObjectURL(url);
};
