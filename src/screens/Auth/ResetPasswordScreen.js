import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { newPassword } from '../../utils/auth';
import Images from '../../assets/images/Images';
import { Colors } from '../../constants/themes';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const ResetPasswordScreen = ({ navigation, route }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { userId, type } = route.params || {};

  const validatePassword = (pass) => {
    const minLength = 6;
    return {
      minLength: pass.length >= minLength,
      isValid: pass.length >= minLength,
    };
  };

  const passwordValidation = validatePassword(password);

  const handleSubmit = async () => {
    if (!password.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập mật khẩu mới');
      return;
    }
    if (!confirmPassword.trim()) {
      Alert.alert('Lỗi', 'Vui lòng xác nhận mật khẩu');
      return;
    }
    if (!passwordValidation.isValid) {
      Alert.alert('Lỗi', 'Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp');
      return;
    }
    if (!userId) {
      Alert.alert('Lỗi', 'Không tìm thấy userId. Vui lòng thử lại.');
      return;
    }

    setIsLoading(true);
    try {
      const { success } = await newPassword(userId, password);
      if (success) {
        Alert.alert(
          'Thành công',
          'Mật khẩu đã được đặt lại thành công!',
          [{ text: 'Đăng nhập ngay', onPress: () => navigation.navigate('Login') }]
        );
      }
    } catch (error) {
      Alert.alert('Lỗi', error.message || 'Có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.wrapper}>
      <Image source={Images.common.group1} style={styles.backgroundImage1} resizeMode="cover" />
      <Image source={Images.common.group2} style={styles.backgroundImage2} resizeMode="cover" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.keyboardAvoidingView}>
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <Text style={styles.backButtonText}>← Đặt lại mật khẩu</Text>
            </TouchableOpacity>
          </View>g

          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <Image source={Images.common.logo_login} style={{ marginBottom: 70 }} />
            </View>

            <Text style={styles.title}>Tạo mật khẩu mới</Text>
            <Text style={styles.subtitle}>Nhập mật khẩu mới cho tài khoản của bạn</Text>

            {/* Mật khẩu mới */}
            <View style={styles.inputContainer}>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.textInput}
                  placeholder="Mật khẩu mới"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Icon name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#666" />
                </TouchableOpacity>
              </View>
              {password.length > 0 && (
                <Text style={styles.inputTypeIndicator}>
                  {passwordValidation.minLength ? '✔️ Đủ 6 ký tự' : '❌ Ít nhất 6 ký tự'}
                </Text>
              )}
            </View>

            {/* Xác nhận mật khẩu */}
            <View style={styles.inputContainer}>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.textInput}
                  placeholder="Xác nhận mật khẩu"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                  <Icon name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#666" />
                </TouchableOpacity>
              </View>
              {confirmPassword.length > 0 && (
                <Text style={styles.inputTypeIndicator}>
                  {password === confirmPassword ? '✔️ Mật khẩu khớp' : '❌ Mật khẩu không khớp'}
                </Text>
              )}
            </View>

            {/* Nút gửi */}
            <TouchableOpacity
              style={[
                styles.submitButton,
                (isLoading || !passwordValidation.isValid || password !== confirmPassword) && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={isLoading || !passwordValidation.isValid || password !== confirmPassword}
            >
              <Text style={styles.submitButtonText}>{isLoading ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}</Text>
            </TouchableOpacity>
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
    backgroundColor: '#E8F4F8',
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
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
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
  inputContainer: {
    marginBottom: 20,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: '#333',
  },
  inputTypeIndicator: {
    fontSize: 12,
    color: Colors.primary,
    marginTop: 8,
    marginLeft: 15,
    fontWeight: '500',
  },
  submitButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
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
