import Config from 'react-native-config';
import {storage} from '../utils/storage';
import axios from 'axios';

const API_URL = Config.API_URL;

export const verifyOtp = async (userId, otp, type = 'verify-phone') => {
  try {
    // validateApiUrl();
    const requestData = {userId: userId.toString(), otp: otp.trim(), type};
    console.log('🔐 Gửi OTP:', requestData);

    const response = await axios.post(
      `${API_URL}/api/authentication/verify-otp`,
      requestData,
      {
        headers: {'Content-Type': 'application/json'},
      },
    );
    console.log('📥 Phản hồi OTP:', response.data);

    if (
      response.data.success &&
      response.data.message.includes('Verification Successful')
    ) {
      return {success: true, message: response.data.message};
    }
    throw new Error(response.data.message || 'Lỗi xác thực OTP');
  } catch (error) {
    console.error('🔥 Lỗi xác thực OTP:', error.message);
    throw error;
  }
};

export const resendOtp = async (userId, type, contact) => {
  try {
    // validateApiUrl();
    const requestData = {
      userId: userId.toString(),
      type: type.trim(),
      ...(type === 'verify-email' && {email: contact.trim()}),
      ...((type === 'verify-phone' ||
        type === 'verify-phone-again' ||
        type === 'forgot-password') && {phone: contact.trim()}),
    };
    console.log('🔄 Gửi lại OTP:', requestData);

    const response = await axios.post(
      `${API_URL}/api/authentication/again-otp`,
      requestData,
      {
        headers: {'Content-Type': 'application/json'},
      },
    );
    console.log('📥 Phản hồi gửi lại OTP:', response.data);

    if (
      response.data.success &&
      response.data.message === 'Send otp successfully'
    ) {
      return {
        success: true,
        userId: response.data.data.userId,
        type: response.data.data.type,
      };
    }
    if (response.data.message.includes('exceeded the maximum number')) {
      ['userId', 'email', 'phone', 'verifyType'].forEach(key =>
        storage.delete(key),
      );
    }
    throw new Error(response.data.message || 'Lỗi gửi lại OTP');
  } catch (error) {
    console.error('🔥 Lỗi gửi lại OTP:', error.message);
    throw error;
  }
};

export const stopUpdatePassword = async (userId, type) => {
  try {
    // validateApiUrl();
    const requestData = {userId: userId.toString(), type: type.trim()};
    console.log('🚫 Gửi dừng xác thực:', requestData);

    const response = await axios.post(
      `${API_URL}/api/user/stop-update-password`,
      requestData,
      {
        headers: {'Content-Type': 'application/json'},
        timeout: 5000, // Timeout 5 giây
      },
    );
    console.log('📥 Phản hồi dừng xác thực:', response.data);

    if (
      response.data.success &&
      response.data.message === 'Stop verify otp successfully'
    ) {
      return {success: true, message: response.data.message};
    }
    throw new Error(response.data.message || 'Lỗi dừng xác thực');
  } catch (error) {
    console.error('🔥 Lỗi dừng xác thực:', error.message, error.code);
    if (error.code === 'ECONNABORTED') {
      throw new Error('Yêu cầu hủy xác thực bị timeout');
    }
    throw error;
  }
};