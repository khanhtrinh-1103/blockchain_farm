import axios from 'axios';
import Config from 'react-native-config';
import {
  getToken,
  getRefreshToken,
} from './userApi';
import { refreshAccessToken,  logout } from './auth';
import { storage } from '../utils/storage';

const api = axios.create({
  baseURL: Config.API_URL || '',
  timeout: 100000,
});

api.interceptors.request.use(
  async config => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error),
);

api.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      console.log(
        '🔄 [',
        new Date().toISOString(),
        '] Thử làm mới token...',
        getRefreshToken(),
      );
      try {
        const newAccessToken = await refreshAccessToken();
        if (newAccessToken) {
          console.log(
            '✅ [',
            new Date().toISOString(),
            '] Làm mới token thành công:',
            newAccessToken,
          );
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        }
      } catch (err) {
        console.warn(
          '❌ [',
          new Date().toISOString(),
          '] Refresh token thất bại:',
          err.message,
        );
        try {
          await logout(getToken(), getRefreshToken());
          ['userToken', 'refreshToken', 'userId'].forEach(key =>
            storage.delete(key),
          );
          return Promise.reject(
            new Error('Phiên đã hết hạn, vui lòng đăng nhập lại'),
          );
        } catch (logoutError) {
          console.error(
            '❌ [',
            new Date().toISOString(),
            '] Logout thất bại:',
            logoutError.message,
          );
          return Promise.reject(new Error('Lỗi đăng xuất, vui lòng thử lại'));
        }
      }
    }
    return Promise.reject(error);
  },
);

export default api;
