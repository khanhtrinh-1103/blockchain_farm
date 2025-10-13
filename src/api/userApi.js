import axios from "axios";
import { storage } from "../utils/storage";
import api from "./axiosInstance";
import Config from "react-native-config";


const isValidEmail = email => EMAIL_REGEX.test(email);
const isValidPhone = phone => PHONE_REGEX.test(phone);
const API_URL = Config.API_URL;
const MIN_PASSWORD_LENGTH = 6;
const PHONE_REGEX = /^(0[3|5|7|8|9])+([0-9]{8})$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const forgotPassword = async (email, phone) => {
  try {
    // validateApiUrl();
    let requestData;
    if (email) {
      if (!isValidEmail(email)) throw new Error('Email không hợp lệ');
      requestData = {email: email.trim()};
    } else if (phone) {
      if (!isValidPhone(phone)) throw new Error('Số điện thoại không hợp lệ');
      requestData = {phone: phone.trim()};
    } else {
      throw new Error('Cần email hoặc số điện thoại');
    }
    console.log('🔑 Gửi quên mật khẩu:', requestData);

    const response = await axios.post(
      `${API_URL}/api/user/forgot-password`,
      requestData,
      {
        headers: {'Content-Type': 'application/json'},
      },
    );
    console.log('📥 Phản hồi quên mật khẩu:', response.data);

    if (
      response.data.success &&
      response.data.message.includes('Send otp successfully')
    ) {
      const {userId, type,otp} = response.data.data || {};
      if (!userId || !type) throw new Error('Thiếu userId hoặc verifyType');
      storage.set('userId', userId.toString());
      storage.set('verifyType', type);
      return {success: true, userId, type,otp};
    }
    throw new Error(response.data.message || 'Lỗi gửi OTP');
  } catch (error) {
    console.error('🔥 Lỗi quên mật khẩu:', error.message);
    throw error;
  }
};

export const newPassword = async (userId, newPassword) => {
  try {
    if (!newPassword || newPassword.length < MIN_PASSWORD_LENGTH)
      throw new Error(`Mật khẩu cần ít nhất ${MIN_PASSWORD_LENGTH} ký tự`);

    const requestData = {
      userId: userId.toString(),
      newPassword: newPassword.trim(),
    };
    console.log('🔑 Gửi đặt lại mật khẩu:', requestData);

    const response = await axios.post(
      `${API_URL}/api/user/new-password`,
      requestData,
      {
        headers: {'Content-Type': 'application/json'},
      },
    );
    console.log('📥 Phản hồi đặt lại mật khẩu:', response.data);

    if (
      response.data.success &&
      response.data.message === 'Update password successfully'
    ) {
      return {success: true, message: response.data.message};
    }
    throw new Error(response.data.message || 'Lỗi đặt lại mật khẩu');
  } catch (error) {
    console.error('🔥 Lỗi đặt lại mật khẩu:', error.message);
    throw error;
  }
};


export const getToken = () => storage.getString('userToken') || '';
export const getUserId = () => storage.getString('userId') || '';
export const getRefreshToken = () => storage.getString('refreshToken') || '';

export const getUserProfile = async () => {
  try {
    const response = await api.get('/api/user/get-user');
    console.log(
      '📋 [',
      new Date().toISOString(),
      '] Phản hồi hồ sơ:',
      response.data,
    );

    if (response.status === 200 && response.data.success) {
      return {
        success: true,
        message: response.data.message,
        data: response.data.data,
      };
    }
    throw new Error(response.data.message || 'Không thể lấy hồ sơ');
  } catch (error) {
    console.error(
      '🔥 [',
      new Date().toISOString(),
      '] Lỗi lấy hồ sơ:',
      error.message,
    );
    return {
      success: false,
      message: error.response?.data?.message || 'Lỗi lấy hồ sơ',
    };
  }
};

export const updateUserProfile = async userData => {
  try {
    const allowedFields = [
      'fullName',
      'email',
      'phone',
      'userName',
      'yearOfBirth',
      'avatar',
      'address',
      'gender',
      'nationality',
      'verify',
    ];
    let verificationRequired = false;

    const hasAvatar = userData.avatar && userData.avatar.uri;
    let payload = hasAvatar ? new FormData() : {};
    let headers = hasAvatar
      ? {'Content-Type': 'multipart/form-data'}
      : {'Content-Type': 'application/json'};

    Object.keys(userData).forEach(key => {
      const value = userData[key];
      if (allowedFields.includes(key) && value != null) {
        if (hasAvatar && key === 'avatar' && value.uri) {
          payload.append('avatar', {
            uri: value.uri,
            type: value.type || 'image/jpeg',
            name: value.fileName || `avatar-${Date.now()}.jpg`,
          });
        } else {
          const stringValue = String(value);
          hasAvatar
            ? payload.append(key, stringValue)
            : (payload[key] = stringValue);
          if (key === 'phone' && isValidPhone(value) && !userData.verify)
            verificationRequired = true;
          if (key === 'email' && isValidEmail(value) && !userData.verify)
            verificationRequired = true;
        }
      }
    });

    console.log('📤 Gửi cập nhật hồ sơ:', payload);
    const response = await api.put('/api/user/user', payload, {headers});
    console.log('📥 Phản hồi cập nhật hồ sơ:', response.data);

    if (response.status === 409) {
      throw new Error(
        'Dữ liệu đã tồn tại hoặc không hợp lệ (ví dụ: số điện thoại hoặc email đã được sử dụng).',
      );
    }
    if (response.status === 200 && response.data.success) {
      return {
        success: true,
        message: response.data.message || 'Cập nhật thành công',
        data: {
          ...response.data.data,
          userId:
            response.data.data?.userId ||
            response.data.data?._id ||
            response.data.userId,
          otp: verificationRequired ? response.data.data?.otp : undefined,
        },
      };
    }
    throw new Error(response.data.message || 'Lỗi cập nhật hồ sơ');
  } catch (error) {
    console.error(
      '🔥 Lỗi cập nhật hồ sơ:',
      error.response?.data || error.message,
    );
    let errorMessage = error.message;
    if (error.response?.status === 409) {
      errorMessage = 'Số điện thoại hoặc email đã được sử dụng.';
    } else if (error.response?.status === 400) {
      errorMessage = 'Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.';
    } else {
      errorMessage =
        error.response?.data?.message || error.message || 'Lỗi cập nhật hồ sơ';
    }
    return {
      success: false,
      message: errorMessage,
    };
  }
};

export const changePassword = async (
  currentPassword,
  newPassword,
  confirmPassword,
) => {
  try {
    if (!currentPassword || currentPassword.length < MIN_PASSWORD_LENGTH)
      throw new Error(
        `Mật khẩu hiện tại cần ít nhất ${MIN_PASSWORD_LENGTH} ký tự`,
      );
    if (!newPassword || newPassword.length < MIN_PASSWORD_LENGTH)
      throw new Error(`Mật khẩu mới cần ít nhất ${MIN_PASSWORD_LENGTH} ký tự`);
    if (!confirmPassword || confirmPassword.length < MIN_PASSWORD_LENGTH)
      throw new Error(
        `Xác nhận mật khẩu cần ít nhất ${MIN_PASSWORD_LENGTH} ký tự`,
      );
    if (newPassword !== confirmPassword)
      throw new Error('Mật khẩu mới và xác nhận không khớp');

    const requestData = {
      currentPassword: currentPassword.trim(),
      newPassword: newPassword.trim(),
      confirmPassword: confirmPassword.trim(),
    };
    console.log('🔑 Gửi đổi mật khẩu:', requestData);

    const response = await api.put('/api/user/change-password', requestData, {
      headers: {'Content-Type': 'application/json'},
    });
    console.log('📥 Phản hồi đổi mật khẩu:', response.data);

    if (
      response.data.success &&
      response.data.message === 'Update password successfully'
    ) {
      return {success: true, message: 'Đổi mật khẩu thành công'};
    }
    throw new Error(response.data.message || 'Lỗi đổi mật khẩu');
  } catch (error) {
    console.error('🔥 Lỗi đổi mật khẩu:', error.message);
    throw error;
  }
};
