import { api } from '../../lib/axios';

export const getNotificationsApi = () => api.get('/notifications').then((r) => r.data);
export const markAllReadApi = () => api.patch('/notifications/read-all').then((r) => r.data);
