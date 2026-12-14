import { api } from '../../lib/axios';

export const getDepartmentsApi = () => api.get('/departments').then((r) => r.data.departments);

export const createTicketApi = (formData) =>
  api
    .post('/tickets', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
    .then((r) => r.data.ticket);

export const getMyTicketsApi = (params) => api.get('/tickets/my', { params }).then((r) => r.data);

export const getTicketByIdApi = (id) => api.get(`/tickets/${id}`).then((r) => r.data.ticket);

export const getCommentsApi = (id) =>
  api.get(`/tickets/${id}/comments`).then((r) => r.data.comments);

export const addCommentApi = (id, formData) =>
  api
    .post(`/tickets/${id}/comments`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
    .then((r) => r.data.comment);

export const submitFeedbackApi = (id, payload) =>
  api.post(`/tickets/${id}/feedback`, payload).then((r) => r.data.ticket);

export const reopenTicketApi = (id) =>
  api.post(`/tickets/${id}/reopen`).then((r) => r.data.ticket);
