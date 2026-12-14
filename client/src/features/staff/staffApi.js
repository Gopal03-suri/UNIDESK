import { api } from '../../lib/axios';

export const getStaffSummaryApi = () => api.get('/staff/summary').then((r) => r.data);
export const getStaffTicketsApi = (params) => api.get('/staff/tickets', { params }).then((r) => r.data);
export const acceptTicketApi = (id) => api.patch(`/staff/tickets/${id}/accept`).then((r) => r.data.ticket);
export const updateStaffStatusApi = (id, payload) =>
  api.patch(`/staff/tickets/${id}/status`, payload).then((r) => r.data.ticket);
export const transferTicketApi = (id, payload) =>
  api.patch(`/staff/tickets/${id}/transfer`, payload).then((r) => r.data.ticket);
export const addInternalNoteApi = (id, message) =>
  api.post(`/staff/tickets/${id}/internal-note`, { message }).then((r) => r.data.comment);
export const requestDocumentApi = (id, message) =>
  api.post(`/staff/tickets/${id}/request-document`, { message }).then((r) => r.data.ticket);
export const getStaffAppointmentsApi = () =>
  api.get('/staff/appointments').then((r) => r.data.appointments);
export const createStaffAppointmentApi = (payload) =>
  api.post('/staff/appointments', payload).then((r) => r.data.appointment);
export const checkInAppointmentApi = (id, status = 'done') =>
  api.patch(`/staff/appointments/${id}/check-in`, { status }).then((r) => r.data.appointment);

export const getCannedRepliesApi = () => api.get('/canned-replies').then((r) => r.data.replies);
export const createCannedReplyApi = (payload) =>
  api.post('/canned-replies', payload).then((r) => r.data.reply);
export const deleteCannedReplyApi = (id) =>
  api.delete(`/canned-replies/${id}`).then((r) => r.data);
