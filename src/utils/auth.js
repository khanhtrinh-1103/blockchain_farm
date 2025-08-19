import api from './axiosInstance';
import Config from 'react-native-config';
import {storage} from './storage';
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
    validateApiUrl();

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
    throw error;
  }
};

export const verifyOtp = async (userId, otp, type = 'verify-phone') => {
  try {
    validateApiUrl();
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
    validateApiUrl();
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

export const forgotPassword = async (email, phone) => {
  try {
    validateApiUrl();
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
    validateApiUrl();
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

export const stopUpdatePassword = async (userId, type) => {
  try {
    validateApiUrl();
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

export const getToken = () => storage.getString('userToken') || '';
export const getUserId = () => storage.getString('userId') || '';
export const getEmail = () => storage.getString('email') || '';
export const getPhone = () => storage.getString('phone') || '';
export const getRefreshToken = () => storage.getString('refreshToken') || '';
export const getVerifyType = () => storage.getString('verifyType') || '';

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
