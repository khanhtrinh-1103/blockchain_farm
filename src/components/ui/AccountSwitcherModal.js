import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import {
  getSavedAccounts,
  removeAccount,
  switchToAccount,
  getCurrentAccount,
} from '../../utils/accountStorage';
import { Colors } from '../../constants/themes';
import Images from '../../assets/images/Images';
import Config from 'react-native-config';

const AccountSwitcherModal = ({ visible, onClose, onAccountSwitch }) => {
  const [savedAccounts, setSavedAccounts] = useState([]);
  const [currentAccountId, setCurrentAccountId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      loadAccounts();
    } else {
      setCurrentAccountId(null); // Reset khi đóng modal
    }
  }, [visible]);

  const loadAccounts = () => {
    try {
      const accounts = getSavedAccounts();
      const currentAccount = getCurrentAccount();

      setSavedAccounts(accounts);
      setCurrentAccountId(currentAccount?.userId || null);
      console.log('Loaded accounts:', accounts);
      console.log('Current Account ID:', currentAccount?.userId);
    } catch (error) {
      console.error('Error loading accounts:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách tài khoản');
    }
  };

const handleSwitchAccount = async (account) => {
  if (account.userId === currentAccountId) {
    Alert.alert('Thông báo', 'Bạn đang sử dụng tài khoản này');
    return;
  }

  setLoading(true);
  try {
    const success = await switchToAccount(account);
    if (success) {
      const updatedAccount = getCurrentAccount();
      setCurrentAccountId(updatedAccount?.userId || null);
      setSavedAccounts(getSavedAccounts());
      onAccountSwitch?.(updatedAccount);
      onClose();
    } else {
      Alert.alert('Lỗi', 'Không thể chuyển đổi tài khoản');
    }
  } catch (error) {
    console.error('Error switching account:', error);
    Alert.alert('Lỗi', 'Có lỗi xảy ra khi chuyển đổi tài khoản');
  } finally {
    setLoading(false);
  }
};

  const handleRemoveAccount = (account) => {
    Alert.alert(
      'Xác nhận xóa',
      `Bạn có chắc chắn muốn xóa tài khoản ${account.userName}?`,
      [
        {
          text: 'Hủy',
          style: 'cancel',
        },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            const success = removeAccount(account.userId);
            if (success) {
              loadAccounts();
              Alert.alert('Thành công', 'Đã xóa tài khoản thành công');
            } else {
              Alert.alert('Lỗi', 'Không thể xóa tài khoản');
            }
          },
        },
      ]
    );
  };

  const formatLastLogin = (lastLogin) => {
    if (!lastLogin) return 'Chưa xác định';

    const loginDate = new Date(lastLogin);
    const now = new Date();
    const diffInHours = Math.floor((now - loginDate) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Vừa đăng nhập';
    if (diffInHours < 24) return `${diffInHours} giờ trước`;

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} ngày trước`;

    return loginDate.toLocaleDateString('vi-VN');
  };

  const renderAccountItem = ({ item }) => {
    const isCurrentAccount = item.userId === currentAccountId;
    const avatarSource = item.avatar
      ? { uri: `${Config.API_URL}/api/upload/${item.avatar}?t=${Date.now()}` }
      : Images.common.profile1;

    return (
      <View style={[styles.accountItem, isCurrentAccount && styles.currentAccountItem]}>
        <TouchableOpacity
          style={styles.accountInfo}
          onPress={() => handleSwitchAccount(item)}
          disabled={isCurrentAccount || loading}>
          <Image source={avatarSource} style={styles.avatar} />
          <View style={styles.accountDetails}>
            <Text style={styles.accountName}>
              {item.userName}
              {isCurrentAccount && <Text style={styles.currentBadge}> (Hiện tại)</Text>}
            </Text>
            <Text style={styles.accountContact}>
              {item.email || item.phone || 'N/A'}
            </Text>
            <Text style={styles.lastLogin}>
              Đăng nhập lần cuối: {formatLastLogin(item.lastLogin)}
            </Text>
          </View>
          {isCurrentAccount && (
            <View style={styles.currentIndicator}>
              <View style={styles.currentDot} />
            </View>
          )}
        </TouchableOpacity>
        {!isCurrentAccount && (
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => handleRemoveAccount(item)}>
            <Text style={styles.removeButtonText}>×</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Chuyển đổi tài khoản</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>
          </View>
          {loading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color={Colors.primary} />
            </View>
          )}
          {savedAccounts.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Chưa có tài khoản nào được lưu</Text>
              <Text style={styles.emptySubText}>
                Đăng nhập tài khoản mới và chọn "Lưu" để thêm vào danh sách
              </Text>
            </View>
          ) : (
            <FlatList
              data={savedAccounts}
              keyExtractor={(item) => item.userId}
              renderItem={renderAccountItem}
              showsVerticalScrollIndicator={false}
              style={styles.accountsList}
            />
          )}
          <TouchableOpacity
            style={styles.addAccountButton}
            onPress={() => {
              onClose();
              // Navigate to login screen
            }}>
            <Text style={styles.addAccountButtonText}>+ Thêm tài khoản mới</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingTop: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 20,
    color: '#666',
    fontWeight: 'bold',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  accountsList: {
    maxHeight: 400,
  },
  accountItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  currentAccountItem: {
    backgroundColor: '#F0F8FF',
  },
  accountInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
  },
  accountDetails: {
    flex: 1,
  },
  accountName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  currentBadge: {
    color: Colors.primary,
    fontSize: 12,
  },
  accountContact: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  lastLogin: {
    fontSize: 12,
    color: '#999',
  },
  currentIndicator: {
    marginLeft: 10,
  },
  currentDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary,
  },
  removeButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF4444',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  removeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  emptySubText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  addAccountButton: {
    margin: 20,
    padding: 15,
    backgroundColor: Colors.primary,
    borderRadius: 10,
    alignItems: 'center',
  },
  addAccountButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AccountSwitcherModal;