// SecurityScreen.js - Trang bảo mật
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ImageBackground,
  StatusBar,
  Alert,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {GoBackIcon} from '../../assets/icons/Icons';
import Images from '../../assets/images/Images';
import { Colors } from '../../constants/themes';

const SecurityScreen = () => {
  const navigation = useNavigation();

  const handleAccountInfo = () => {
    navigation.navigate('NoBottontabNavigator', {screen: 'AccountInfo'});
  };

  const handleChangePassword = () => {
    Alert.alert('Thông báo', 'Chức năng đang được phát triển');
  };

  const handleDeleteAccount = () => {
    Alert.alert('Cảnh báo', 'Bạn có chắc chắn muốn xóa tài khoản vĩnh viễn?', [
      {text: 'Hủy', style: 'cancel'},
      {
        text: 'Xác nhận',
        style: 'destructive',
        onPress: () => console.log('Delete account'),
      },
    ]);
  };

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
        <Text style={styles.headerTitle}>Bảo mật tài khoản</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.securitySection}>
          <Text style={styles.sectionTitle}>Tài khoản</Text>

          <TouchableOpacity
            style={styles.securityItem}
            onPress={handleAccountInfo
            }>
            <View style={styles.securityItemLeft}>
              <View style={styles.securityIcon}>
                <Text style={styles.securityIconText}>👤</Text>
              </View>
              <View>
                <Text style={styles.securityItemTitle}>
                  Thông tin tài khoản
                </Text>
                <Text style={styles.securityItemSubtitle}>Dữ liệu cá nhân</Text>
              </View>
            </View>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.securitySection}>
          <Text style={styles.sectionTitle}>Cài đặt bảo mật</Text>

          <TouchableOpacity
            style={styles.securityItem}
            onPress={handleChangePassword}>
            <View style={styles.securityItemLeft}>
              <View style={styles.securityIcon}>
                <Text style={styles.securityIconText}>🔒</Text>
              </View>
              <View>
                <Text style={styles.securityItemTitle}>Đổi mật khẩu</Text>
                <Text style={styles.securityItemSubtitle}>
                  Sử dụng mật khẩu chưa được sử dụng ở nơi khác
                </Text>
              </View>
            </View>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.securityItem}
            onPress={handleDeleteAccount}>
            <View style={styles.securityItemLeft}>
              <View style={styles.securityIcon}>
                <Text style={styles.securityIconText}>🗑️</Text>
              </View>
              <View>
                <Text style={styles.securityItemTitle}>Xóa tài khoản</Text>
                <Text style={styles.securityItemSubtitle}>
                  Xóa tài khoản vĩnh viễn
                </Text>
              </View>
            </View>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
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
    marginTop:30,
    flex: 1,
    paddingHorizontal: 20,
    zIndex: 1,
  },
  securitySection: {
    backgroundColor: 'transparent',
    borderRadius: 10,
    marginBottom: 20,
    paddingVertical: 10,
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  securityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  securityItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  securityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  securityIconText: {
    fontSize: 18,
  },
  securityItemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  securityItemSubtitle: {
    fontSize: 14,
    color: '#666',
    flexWrap: 'wrap',
    maxWidth: 200,
  },
  menuItemArrow: {
    fontSize: 18,
    color: '#999',
  },
});

export default SecurityScreen;
