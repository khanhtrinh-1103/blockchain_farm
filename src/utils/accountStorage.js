// utils/accountStorage.js
import { MMKV } from 'react-native-mmkv';

const storage = new MMKV();

const SAVED_ACCOUNTS_KEY = 'SAVED_ACCOUNTS';

// Lưu tài khoản mới
export const saveAccount = (accountData) => {
  try {
    const { userId, phone, email, refreshToken, userName, avatar } = accountData;

    const savedAccounts = getSavedAccounts();

    const newAccount = {
      userId: userId.toString(),
      phone: phone || null,
      email: email || null,
      refreshToken,
      userName: userName || phone || email || 'Người dùng',
      avatar: avatar || null,
      lastLogin: new Date().toISOString(),
    };

    const existingIndex = savedAccounts.findIndex(acc => acc.userId === newAccount.userId);

    if (existingIndex !== -1) {
      savedAccounts[existingIndex] = newAccount;
    } else {
      savedAccounts.push(newAccount);
    }

    storage.set(SAVED_ACCOUNTS_KEY, JSON.stringify(savedAccounts));

    return true;
  } catch (error) {
    console.error('Error saving account:', error);
    return false;
  }
};

// Lấy danh sách tài khoản đã lưu
export const getSavedAccounts = () => {
  try {
    const accounts = storage.getString(SAVED_ACCOUNTS_KEY);
    return accounts ? JSON.parse(accounts) : [];
  } catch (error) {
    console.error('Error getting saved accounts:', error);
    return [];
  }
};

// Xóa tài khoản
export const removeAccount = (userId) => {
  try {
    const savedAccounts = getSavedAccounts();
    const filteredAccounts = savedAccounts.filter(acc => acc.userId !== userId);
    storage.set(SAVED_ACCOUNTS_KEY, JSON.stringify(filteredAccounts));
    return true;
  } catch (error) {
    console.error('Error removing account:', error);
    return false;
  }
};

// Cập nhật thông tin tài khoản
export const updateAccountInfo = (userId, updates) => {
  try {
    const savedAccounts = getSavedAccounts();
    const accountIndex = savedAccounts.findIndex(acc => acc.userId === userId);
    
    if (accountIndex !== -1) {
      savedAccounts[accountIndex] = {
        ...savedAccounts[accountIndex],
        ...updates,
        lastLogin: new Date().toISOString(),
      };
      storage.set(SAVED_ACCOUNTS_KEY, JSON.stringify(savedAccounts));
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error updating account info:', error);
    return false;
  }
};

// Lấy tài khoản hiện tại
export const getCurrentAccount = () => {
  try {
    const currentUserId = storage.getString('userId');
    if (!currentUserId) return null;
    
    const savedAccounts = getSavedAccounts();
    return savedAccounts.find(acc => acc.userId === currentUserId) || null;
  } catch (error) {
    console.error('Error getting current account:', error);
    return null;
  }
};

// Chuyển đổi tài khoản và đặt lại toàn bộ storage
export const switchToAccount = (account) => {
  try {
    if (!account || !account.userId) {
      console.error('Tài khoản không hợp lệ:', account);
      return false;
    }

    // Đặt lại toàn bộ storage với thông tin tài khoản mới
    storage.set('userId', account.userId.toString());
    storage.set('userToken', account.refreshToken || ''); // Giả sử refreshToken có thể dùng làm userToken tạm thời
    storage.set('refreshToken', account.refreshToken || '');
    const isEmail = !!account.email;
    storage.set(isEmail ? 'email' : 'phone', isEmail ? account.email : account.phone || '');

    // Xóa các giá trị không liên quan để tránh xung đột
    ['email', 'phone'].forEach(key => {
      if (!(isEmail ? key === 'email' : key === 'phone')) {
        storage.delete(key);
      }
    });

    // Cập nhật lastLogin
    updateAccountInfo(account.userId, { lastLogin: new Date().toISOString() });

    console.log('Đã chuyển sang tài khoản, userId:', account.userId);
    return true;
  } catch (error) {
    console.error('Lỗi chuyển tài khoản:', error);
    return false;
  }
};
