import { api } from '../../lib/axios';

export const getStudentSummaryApi = () => api.get('/student/summary').then((r) => r.data);

export const updateAppointmentApi = (id, action) =>
  api.patch(`/appointments/${id}`, { action }).then((r) => r.data);
