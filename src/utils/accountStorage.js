// utils/accountStorage.js

import { storage } from "./storage";

const SAVED_ACCOUNTS_KEY = 'SAVED_ACCOUNTS';

// Lưu tài khoản mới
let cachedAccounts = null;

export const getSavedAccounts = () => {
  try {
    if (cachedAccounts) return cachedAccounts; // dùng cache
    const accounts = storage.getString(SAVED_ACCOUNTS_KEY);
    cachedAccounts = accounts ? JSON.parse(accounts) : [];
    return cachedAccounts;
  } catch (error) {
    console.error('Error getting saved accounts:', error);
    return [];
  }
};

// Khi có thay đổi → cập nhật cache luôn
export const saveAccount = (accountData) => {
  try {
    const savedAccounts = getSavedAccounts();
    const existingIndex = savedAccounts.findIndex(
      acc => acc.userId === accountData.userId.toString()
    );
    if (existingIndex !== -1) savedAccounts[existingIndex] = accountData;
    else savedAccounts.push(accountData);

    storage.set(SAVED_ACCOUNTS_KEY, JSON.stringify(savedAccounts));
    cachedAccounts = savedAccounts; // ✅ cập nhật cache

    return true;
  } catch (error) {
    console.error('Error saving account:', error);
    return false;
  }
};

export const isAccountSaved = (userId) => {
  try {
    const savedAccounts = getSavedAccounts();
    return savedAccounts.some(acc => acc.userId === userId?.toString());
  } catch (error) {
    console.error('Error checking saved account:', error);
    return false;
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
    if (!currentUserId) {return null;}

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

    storage.set('userId', account.userId.toString());
    storage.set('userToken', account.refreshToken || '');
    storage.set('refreshToken', account.refreshToken || '');
    const isEmail = !!account.email;
    storage.set(isEmail ? 'email' : 'phone', isEmail ? account.email : account.phone || '');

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
