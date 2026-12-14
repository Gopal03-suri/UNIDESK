import { api } from '../../lib/axios';

export const registerApi = (payload) => api.post('/auth/register', payload).then((r) => r.data);
export const loginApi = (payload) => api.post('/auth/login', payload).then((r) => r.data);
export const verifyPhoneApi = (idToken) =>
  api.post('/auth/phone/verify', { idToken }).then((r) => r.data);
export const sendEmailOtpApi = (email) =>
  api.post('/auth/email/send-otp', { email }).then((r) => r.data);
export const verifyEmailOtpApi = (payload) =>
  api.post('/auth/email/verify-otp', payload).then((r) => r.data);
export const changePasswordApi = (payload) =>
  api.post('/auth/change-password', payload).then((r) => r.data);
export const getDepartmentsByProgramApi = (program) =>
  api.get('/departments', { params: program ? { program } : {} }).then((r) => r.data.departments || []);
export const getProfileApi = () => api.get('/users/me').then((r) => r.data);
export const updateProfileApi = (payload) => api.patch('/users/me', payload).then((r) => r.data);
export const updateProfilePasswordApi = (payload) =>
  api.patch('/users/me/password', payload).then((r) => r.data);
export const formatDept = (dept) =>
  dept ? (dept.program ? `${dept.program} - ${dept.name}` : dept.name) : '';

export const saveAuth = ({ token, user }) => {
  localStorage.setItem('unidesk_token', token);
  localStorage.setItem('unidesk_user', JSON.stringify(user));
};

export const getToken = () => localStorage.getItem('unidesk_token');

export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem('unidesk_user'));
  } catch {
    return null;
  }
};

export const clearAuth = () => {
  localStorage.removeItem('unidesk_token');
  localStorage.removeItem('unidesk_user');
};

export const roleRoute = (role) =>
  ({ student: '/student', staff: '/staff', hod: '/hod', admin: '/admin' }[role] || '/student');
