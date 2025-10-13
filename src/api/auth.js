import api from './axiosInstance';
import Config from 'react-native-config';
import {storage} from '../utils/storage';
import axios from 'axios';

const API_URL = Config.API_URL;
const MIN_PASSWORD_LENGTH = 6;
const PHONE_REGEX = /^(0[3|5|7|8|9])+([0-9]{8})$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateApiUrl = () => {
  if (!API_URL) {
    throw new Error('API_URL không được cấu hình');
  }
};

const isValidEmail = email => EMAIL_REGEX.test(email);
const isValidPhone = phone => PHONE_REGEX.test(phone);

export const isUserLoggedIn = () => !!storage.getString('userToken');

export const login = async (input, password) => {
  try {
    validateApiUrl();
    const isEmail = input.includes('@');
    const requestData = {
      [isEmail ? 'email' : 'phone']: input.trim(),
      password: password.trim(),
      id: true,
    };
    console.log('🔐 Gửi đăng nhập:', requestData);

    const response = await axios.post(
      `${API_URL}/api/authentication/login`,
      requestData,
      {
        headers: {'Content-Type': 'application/json'},
      },
    );
    console.log('📥 Phản hồi đăng nhập:', response.data);

    const {accessToken, refreshToken, id} = response.data.data || {};
    if (!accessToken || !id) {
      throw new Error('Thiếu dữ liệu đăng nhập');
    }

    storage.set('userId', id.toString());
    storage.set('userToken', accessToken);
    storage.set('refreshToken', refreshToken);
    storage.set(isEmail ? 'email' : 'phone', input);
    return {success: true};
  } catch (error) {
    throw error;
  }
};

export const register = async ({
  fullName,
  userName,
  cccd,
  phone,
  password,
  yearOfBirth,
  address,
}) => {
  
  try {

    if (!cccd && !phone) {
      throw new Error('Cần số CCCD hoặc số điện thoại');
    }
    if (!fullName) {
      throw new Error('Họ và tên là bắt buộc');
    }
    if (!userName || userName.length < 3) {
      throw new Error('Tên người dùng phải có ít nhất 3 ký tự');
    }
    if (!address) {
      throw new Error('Địa chỉ là bắt buộc');
    }
    if (!password || password.length < MIN_PASSWORD_LENGTH) {
      throw new Error(`Mật khẩu cần ít nhất ${MIN_PASSWORD_LENGTH} ký tự`);
    }

    // Chuyển yearOfBirth thành số và xác thực
    const yearOfBirthNum = Number(yearOfBirth);
    if (
      isNaN(yearOfBirthNum) ||
      yearOfBirthNum < 1900 ||
      yearOfBirthNum > new Date().getFullYear()
    ) {
      throw new Error('Năm sinh không hợp lệ');
    }

    if (phone && (phone.length !== 10 || !isValidPhone(phone))) {
      throw new Error('Số điện thoại không hợp lệ');
    }
    if (cccd && (cccd.length !== 12 || isNaN(cccd))) {
      throw new Error('Số CCCD không hợp lệ, phải có 12 số');
    }

    const data = {
      fullName: fullName.trim(),
      userName: userName.trim(),
      address: address.trim(),
      ...(cccd && {cccd: cccd.trim()}),
      phone: phone.trim(),
      yearOfBirth: yearOfBirthNum,
      password: password.trim(),
    };

    console.log('📜 Gửi đăng ký:', data);

    const response = await axios.post(
      `${API_URL}/api/authentication/register`,
      data,
      {
        headers: {'Content-Type': 'application/json'},
      },
    );

    console.log('📥 Phản hồi đăng ký:', response.data);

    if (response.data.success) {
      if (phone) {
        storage.set('phone', phone);
      }
      if (cccd) {
        storage.set('cccd', cccd);
      }
      storage.set('verifyType', response.data.data.type);
      return {
        success: true,
        userId: response.data.data.userId?.toString(),
        type: response.data.data.type,
        otp: response.data.data.otp,
      };
    }

    throw new Error(response.data.message || 'Lỗi đăng ký');
  } catch (error) {
    console.log('🔥 Lỗi trong register():', error);
    throw error;
  }
};


export const logout = async (accessToken, refreshToken) => {
  try {
    validateApiUrl();
    if (!accessToken || !refreshToken)
      throw new Error('Thiếu accessToken hoặc refreshToken');

    console.log('🔑 [', new Date().toISOString(), '] Gửi đăng xuất...', {
      accessToken,
      refreshToken,
    });
    const response = await api.post(
      '/api/authentication/log-out',
      {refreshToken},
      {
        headers: {Authorization: `Bearer ${accessToken}`},
      },
    );
    console.log(
      '📥 [',
      new Date().toISOString(),
      '] Phản hồi đăng xuất:',
      response.data,
    );

    if (
      response.data.success &&
      response.data.message === 'Log out successfully'
    ) {
      ['userToken', 'refreshToken', 'userId'].forEach(key =>
        storage.delete(key),
      );
      return {success: true};
    }
    throw new Error(response.data.message || 'Lỗi đăng xuất');
  } catch (error) {
    console.error(
      '🔥 [',
      new Date().toISOString(),
      '] Lỗi đăng xuất:',
      error.message,
    );
    throw error;
  }
};


export const refreshAccessToken = async () => {
  try {
    validateApiUrl();
    const refreshToken = storage.getString('refreshToken');
    if (!refreshToken) throw new Error('Không có refreshToken');

    console.log(
      '🔄 [',
      new Date().toISOString(),
      '] Gửi yêu cầu làm mới token...',
      {refreshToken},
    );
    const response = await axios.post(
      `${API_URL}/api/authentication/refresh-token`,
      {refreshToken},
    );
    console.log(
      '📥 [',
      new Date().toISOString(),
      '] Phản hồi refresh token:',
      response.data,
    );

    const newToken = response.data.accessToken;
    if (!newToken) throw new Error('Không nhận được accessToken mới');

    storage.set('userToken', newToken);
    return newToken;
  } catch (error) {
    console.error(
      '🔥 [',
      new Date().toISOString(),
      '] Lỗi refresh token:',
      error.message,
    );
    // Xóa token khi thất bại (ví dụ: refreshToken hết hạn)
    ['userToken', 'refreshToken', 'userId'].forEach(key => storage.delete(key));
    throw error;
  }
};
