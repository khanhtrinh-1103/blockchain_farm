import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  ImageBackground,
  StatusBar,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { getRefreshToken, getToken, getUserProfile, } from '../../api/userApi';
import { logout } from '../../api/auth';
import { getCurrentAccount, getSavedAccounts } from '../../utils/accountStorage';
import AccountSwitcherModal from '../../components/ui/AccountSwitcherModal';
import Images from '../../assets/images/Images';
import { Colors } from '../../constants/themes';
import Config from 'react-native-config';
import { storage } from '../../utils/storage';

const SettingScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAccountSwitcher, setShowAccountSwitcher] = useState(false);
  const [savedAccountsCount, setSavedAccountsCount] = useState(0);

  useEffect(() => {
    if (isFocused) {
      loadUserProfile();
      loadSavedAccountsCount();
    }
  }, [isFocused]);

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      const result = await getUserProfile();
      if (result.success) {
        setUserProfile(result.data);
      } else {
        Alert.alert('Lỗi', result.message);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Lỗi', 'Không thể tải thông tin tài khoản');
    } finally {
      setLoading(false);
    }
  };

  const loadSavedAccountsCount = () => {
    try {
      const accounts = getSavedAccounts();
      setSavedAccountsCount(accounts.length);
    } catch (error) {
      console.error('Error loading saved accounts count:', error);
    }
  };

 const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes',
          onPress: async () => {
            try {
              const accessToken = getToken();
              const refreshToken = getRefreshToken();
              console.log(
                '[',
                new Date().toISOString(),
                '] Thử logout với token:',
                { accessToken, refreshToken },
              );

              if (accessToken && refreshToken) {
                await logout(accessToken, refreshToken);
              } else {
                console.warn(
                  '⚠️ [',
                  new Date().toISOString(),
                  '] Token không hợp lệ, xóa thủ công',
                );
              }
              ['userToken', 'refreshToken', 'userId'].forEach(key =>
                storage.delete(key),
              );
              navigation.navigate('NoBottontabNavigator', { screen: 'Login' });
            } catch (error) {
              console.error(
                '🔥 [',
                new Date().toISOString(),
                '] Logout error in HomeScreen:',
                error.message,
              );
              ['userToken', 'refreshToken', 'userId'].forEach(key =>
                storage.delete(key),
              );
              Alert.alert(
                'Error',
                error.message ||
                  'An error occurred during logout. Please try again.',
              );
              navigation.navigate('NoBottontabNavigator', { screen: 'Login' });
            }
          },
        },
      ],
      { cancelable: false },
    );
  };

  const handleChangeAccount = () => {
    if (savedAccountsCount === 0) {
      Alert.alert(
        'Thông báo',
        'Chưa có tài khoản nào được lưu. Vui lòng đăng nhập tài khoản khác và chọn "Lưu" để thêm vào danh sách.',
        [
          {
            text: 'Đăng nhập tài khoản mới',
            onPress: () => navigation.navigate('LoginScreen'),
          },
          { text: 'Hủy', style: 'cancel' },
        ]
      );
      return;
    }
    setShowAccountSwitcher(true);
  };

 const handleAccountSwitch = async (account) => {
  try {
    await loadUserProfile(); // Tải lại profile với userId mới
    Alert.alert('Thành công', `Đã chuyển sang tài khoản ${account.userName}`);
  } catch (error) {
    console.error('Lỗi tải profile sau chuyển đổi:', error);
    Alert.alert('Lỗi', 'Không thể cập nhật thông tin tài khoản');
  } finally {
    setShowAccountSwitcher(false);
  }
};
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00C638" />
          <Text style={styles.loadingText}>Đang tải...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const avatarSource = userProfile?.avatar
    ? { uri: `${Config.API_URL}/api/upload/${userProfile.avatar}?t=${Date.now()}` }
    : Images.common.profile1;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <ImageBackground
        source={Images.common.header}
        style={styles.headerBackground}
        resizeMode="cover"
      />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Quản lý Vai trò</Text>
      </View>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileInfo}>
            <Image
              source={avatarSource}
              style={styles.avatar}
              key={userProfile?.avatar || 'default'}
              onError={(e) => {
                console.log('Image load error:', e.nativeEvent.error);
                if (userProfile?.avatar) {
                  setUserProfile((prev) => ({ ...prev, avatar: null }));
                }
              }}
            />
            <View style={styles.profileText}>
              <Text style={styles.userName}>{userProfile?.userName}</Text>
              <View style={styles.statusContainer}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>Đã xác minh</Text>
              </View>
              {savedAccountsCount > 0 && (
                <Text style={styles.savedAccountsText}>
                  {savedAccountsCount} tài khoản đã lưu
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Settings Section */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Setting</Text>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() =>
              navigation.navigate('NoBottontabNavigator', { screen: 'Security' })
            }>
            <Text style={styles.menuItemText}>Financial Management</Text>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() =>
              navigation.navigate('NoBottontabNavigator', {
                screen: 'AccountInfo',
              })
            }>
            <Text style={styles.menuItemText}>Change Password</Text>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() =>
              navigation.navigate('NoBottontabNavigator', {
                screen: 'AllFarms',
              })
            }>
            <Text style={styles.menuItemText}>AllFarms</Text>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Show Content Section */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Show content</Text>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() =>
              Alert.alert('Thông báo', 'Chức năng đang được phát triển')
            }>
            <Text style={styles.menuItemText}>Select country</Text>
            <Text style={styles.menuItemValue}>Viet Nam</Text>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() =>
              Alert.alert('Thông báo', 'Chức năng đang được phát triển')
            }>
            <Text style={styles.menuItemText}>Major currency</Text>
            <Text style={styles.menuItemValue}>VND</Text>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() =>
              Alert.alert('Thông báo', 'Chức năng đang được phát triển')
            }>
            <Text style={styles.menuItemText}>Select language</Text>
            <Text style={styles.menuItemValue}>Vietnamese</Text>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>Log out</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.changeAccountButton}
            onPress={handleChangeAccount}>
            <Text style={styles.changeAccountButtonText}>
              Change
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Account Switcher Modal */}
      <AccountSwitcherModal
        visible={showAccountSwitcher}
        onClose={() => setShowAccountSwitcher(false)}
        onAccountSwitch={handleAccountSwitch}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 270,
    zIndex: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 10,
    zIndex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
  },
  content: {
    marginTop: 30,
    flex: 1,
    paddingHorizontal: 20,
    zIndex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  profileCard: {
    backgroundColor: '#46C586',
    borderRadius: 20,
    padding: 40,
    marginTop: 20,
    marginBottom: 30,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 130,
    marginRight: 15,
  },
  profileText: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFD700',
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    color: 'white',
  },
  savedAccountsText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.8)',
    fontStyle: 'italic',
  },
  settingsSection: {
    backgroundColor: 'transparent',
    borderRadius: 10,
    marginBottom: 20,
    paddingVertical: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  menuItemText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  menuItemValue: {
    fontSize: 14,
    color: '#666',
    marginRight: 10,
  },
  menuItemArrow: {
    fontSize: 18,
    color: '#999',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 40,
  },
  logoutButton: {
    backgroundColor: '#E0E0E0',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    flex: 1,
    marginRight: 10,
  },
  logoutButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  changeAccountButton: {
    backgroundColor: '#FF5722',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    flex: 1,
    marginLeft: 10,
  },
  changeAccountButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default SettingScreen;