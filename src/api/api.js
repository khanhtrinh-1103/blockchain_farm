// api.js
import axios from 'axios';
import { getToken } from './userApi';

const api = axios.create({
  baseURL: 'https://c04dc2e0f826.ngrok-free.app',
  timeout: 100000,
});

api.interceptors.request.use(async config => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
