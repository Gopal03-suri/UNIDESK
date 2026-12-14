import axios from 'axios';
import { io } from 'socket.io-client';
import { env } from '../config/env';

const baseURL =
  env.VITE_API_URL === 'PASTE_HERE' ? 'http://localhost:5000/api' : env.VITE_API_URL;

export const SERVER_URL = baseURL.replace(/\/api\/?$/, '');

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('unidesk_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.message || err.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export const connectSocket = () => {
  const token = localStorage.getItem('unidesk_token');
  return token ? io(SERVER_URL, { auth: { token } }) : null;
};
