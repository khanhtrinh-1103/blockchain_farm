import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Dimensions,
  Alert,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import HookForm from '../../components/ui/hookform';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import Button from '../../components/ui/ButtonComponent';
import Images from '../../assets/images/Images';
import {Colors} from '../../constants/themes';
import {newPassword} from '../../api/userApi';
import {showMessage} from 'react-native-flash-message';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const ResetPasswordScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {userId, type} = route.params || {};

  const [isLoading, setIsLoading] = useState(false);
  const [isValidForm, setIsValidForm] = useState(false);
  const [formData, setFormData] = useState({});

  const fields = [
    {
      name: 'password',
      placeholder: 'Nhập mật khẩu mới',
      type: 'password',
      required: true,
    },
    {
      name: 'confirmPassword',
      placeholder: 'Xác nhận mật khẩu mới',
      type: 'password',
      required: true,
    },
  ];

  const handleSubmit = useCallback(async () => {
    const {password, confirmPassword} = formData;

    if (!password || !confirmPassword) {
      showMessage({
        message: 'Lỗi',
        description: 'Vui lòng nhập đầy đủ thông tin',
        type: 'danger',
      });
      return;
    }
    if (password.length < 6) {
      showMessage({
        message: 'Lỗi',
        description: 'Mật khẩu phải có ít nhất 6 ký tự',
        type: 'danger',
      });
      return;
    }
    if (password !== confirmPassword) {
      showMessage({
        message: 'Lỗi',
        description: 'Mật khẩu xác nhận không khớp',
        type: 'danger',
      });
      return;
    }
    if (!userId) {
      showMessage({
        message: 'Lỗi',
        description: 'Không tìm thấy userId. Vui lòng thử lại.',
        type: 'danger',
      });
      return;
    }

    setIsLoading(true);
    try {
      const {success} = await newPassword(userId, password);
      if (success) {
        showMessage({
          message: 'Thành công',
          description: 'Mật khẩu đã được đặt lại thành công!',
          type: 'success',
        });
        navigation.navigate('Login');
      }
    } catch (error) {
      showMessage({
        message: 'Lỗi',
        description: error.message || 'Có lỗi xảy ra. Vui lòng thử lại sau.',
        type: 'danger',
      });
    } finally {
      setIsLoading(false);
    }
  }, [formData, userId, navigation]);

  return (
    <SafeAreaView style={styles.wrapper}>
      {/* Overlay loading */}
      {isLoading && <LoadingOverlay />}

      <Image
        source={Images.common.group1}
        style={styles.backgroundImage1}
        resizeMode="cover"
      />
      <Image
        source={Images.common.group2}
        style={styles.backgroundImage2}
        resizeMode="cover"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoidingView}>
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.header}>
            <Text style={styles.backButtonText}>← Đặt lại mật khẩu</Text>
          </View>

          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <Image
                source={Images.common.logo_login}
                style={{marginBottom: 70}}
              />
            </View>

            <Text style={styles.title}>Tạo mật khẩu mới</Text>
            <Text style={styles.subtitle}>
              Nhập mật khẩu mới cho tài khoản của bạn
            </Text>

            {/* Form nhập liệu */}
            <HookForm
              fields={fields}
              defaultValues={{password: '', confirmPassword: ''}}
              onChangeForm={setFormData}
              onValidChange={setIsValidForm}
            />

            {/* Nút đặt lại */}
            <View style={{alignItems: 'center'}}>
              <Button.main
                title={isLoading ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
                onPress={handleSubmit}
                disabled={!isValidForm || isLoading}
                style={styles.submitButton}
              />
            </View>
          </View>
          <Text style={styles.footer}>Blockchain Farm @2023 by DG Group</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: 'white',
  },
  backgroundImage1: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: screenWidth,
    height: screenHeight * 0.55,
  },
  backgroundImage2: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: screenWidth,
    height: screenHeight * 0.3,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    marginTop: 20,
    marginBottom: 30,
  },
  backButtonText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 24,
  },
  submitButton: {
    marginTop: 10,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: '#999',
    marginTop: 'auto',
    marginBottom: 20,
  },
});

export default ResetPasswordScreen;
