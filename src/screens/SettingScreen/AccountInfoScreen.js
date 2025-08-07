// AccountInfoScreen.js - Trang thông tin tài khoản
import React, {useState, useEffect} from 'react';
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
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {getUserProfile} from '../../utils/auth';
import {GoBackIcon} from '../../assets/icons/Icons';
import Images from '../../assets/images/Images';
import Config from 'react-native-config';
import { Colors } from '../../constants/themes';

const AccountInfoScreen = () => {
  const navigation = useNavigation();
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserProfile();
  }, []);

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

  const handleEditInfo = () => {
    Alert.alert(
      'Thông báo',
      'Chức năng chỉnh sửa thông tin đang được phát triển',
    );
  };

  const handleEditItem = field => {
    Alert.alert('Thông báo', `Chỉnh sửa ${field} đang được phát triển`);
  };

  if (loading) {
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
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <GoBackIcon name="arrow-back-outline" size={28} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Thông tin cá nhân</Text>
        </View>

        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00C638" />
          <Text style={styles.loadingText}>Đang tải...</Text>
        </View>
      </SafeAreaView>
    );
  }
  const avatarSource = userProfile?.avatar
    ? {
        uri: `${Config.API_URL}/api/upload/${
          userProfile.avatar
        }?t=${Date.now()}`,
      }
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
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <GoBackIcon name="arrow-back-outline" size={28} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thông tin cá nhân</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            <Image
              source={avatarSource}
              style={styles.largeAvatar}
              key={userProfile?.avatar || 'default'}
              onError={e => {
                console.log('Image load error:', e.nativeEvent.error);
                // Fallback về ảnh mặc định nếu URL thất bại
                if (userProfile?.avatar) {
                  setUserProfile(prev => ({...prev, avatar: null}));
                }
              }}
            />
            <View style={styles.avatarBorder} />
          </View>
        </View>

        <View style={styles.infoSection}>
          <TouchableOpacity
            style={styles.infoItem}
            onPress={() => handleEditItem('họ và tên')}>
            <Text style={styles.infoLabel}>Họ và tên</Text>
            <Text style={styles.infoValue}>{userProfile?.fullName}</Text>
            <Text style={styles.infoArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.infoItem}
            onPress={() => handleEditItem('tên người dùng')}>
            <Text style={styles.infoLabel}>Tên người dùng</Text>
            <Text style={styles.infoValue}>{userProfile?.userName}</Text>
            <Text style={styles.infoArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.infoItem}
            onPress={() => handleEditItem('điện thoại')}>
            <Text style={styles.infoLabel}>Điện thoại</Text>
            <Text style={styles.infoValue}>{userProfile?.phone}</Text>
            <Text style={styles.infoArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.infoItem}
            onPress={() => handleEditItem('email')}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>
              {userProfile?.email || 'Chưa cập nhật'}
            </Text>
            <Text style={styles.infoArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.infoItem}
            onPress={() => handleEditItem('năm sinh')}>
            <Text style={styles.infoLabel}>Năm sinh</Text>
            <Text style={styles.infoValue}>{userProfile?.yearOfBirth}</Text>
            <Text style={styles.infoArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.infoItem}
            onPress={() => handleEditItem('địa chỉ')}>
            <Text style={styles.infoLabel}>Địa chỉ</Text>
            <Text style={styles.infoValue}>
              {userProfile?.address || 'Chưa cập nhật'}
            </Text>
            <Text style={styles.infoArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.infoItem}
            onPress={() => handleEditItem('giới tính')}>
            <Text style={styles.infoLabel}>Giới tính</Text>
            <Text style={styles.infoValue}>
              {userProfile?.gender || 'other'}
            </Text>
            <Text style={styles.infoArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.infoItem, styles.lastItem]}
            onPress={() => handleEditItem('quốc tịch')}>
            <Text style={styles.infoLabel}>Quốc tịch</Text>
            <Text style={styles.infoValue}>
              {userProfile?.nationality || 'N/A'}
            </Text>
            <Text style={styles.infoArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.editButton} onPress={()=>    navigation.navigate('NoBottontabNavigator', {screen: 'UpdateProfile'})}>
          <Text style={styles.editButtonText}>Thay đổi thông tin</Text>
        </TouchableOpacity>
      </View>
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
    marginLeft: 20,
  },
  content: {
        marginTop:20,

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
  avatarSection: {
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 30,
  },
  avatarContainer: {
    position: 'relative',
  },
  largeAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarBorder: {
    position: 'absolute',
    top: -5,
    left: -5,
    right: -5,
    bottom: -5,
    borderRadius: 55,
    borderWidth: 3,
    borderColor: '#00C638',
  },
  infoSection: {
    backgroundColor: 'white',
    borderRadius: 10,
    marginBottom: 30,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  lastItem: {
    borderBottomWidth: 0,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    width: 100,
  },
  infoValue: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 20,
  },
  infoArrow: {
    fontSize: 18,
    color: '#999',
  },
  editButton: {
    backgroundColor: '#FF5722',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    marginBottom: 40,
  },
  editButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default AccountInfoScreen;
