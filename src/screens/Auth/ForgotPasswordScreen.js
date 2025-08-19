import React, {useState} from 'react';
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
import {forgotPassword} from '../../utils/auth';
import Images from '../../assets/images/Images';
import {Colors} from '../../constants/themes';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const ForgotPasswordScreen = ({navigation}) => {
  const [inputValue, setInputValue] = useState('');
  const [inputType, setInputType] = useState('email'); // 'email' hoặc 'phone'
  const [isLoading, setIsLoading] = useState(false);

  // Validate email
  const isValidEmail = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isValidPhone = phone => /^(0[3|5|7|8|9])+([0-9]{8})$/.test(phone);

  const handleInputChange = text => {
    setInputValue(text);
    if (text.includes('@')) {
      setInputType('email');
    } else if (text.match(/^[0-9]/)) {
      setInputType('phone');
    }
  };

  const handleSubmit = async () => {
    if (!inputValue.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập email hoặc số điện thoại');
      return;
    }

    let isValid = false;
    let message = '';
    if (inputType === 'email') {
      isValid = isValidEmail(inputValue);
      message = 'Email không hợp lệ';
    } else {
      isValid = isValidPhone(inputValue);
      message = 'Số điện thoại không hợp lệ';
    }

    if (!isValid) {
      Alert.alert('Lỗi', message);
      return;
    }

    setIsLoading(true);
    try {
      const {success, userId, type,otp} = await forgotPassword(
        
        inputType === 'email' ? inputValue : null,
        inputType === 'phone' ? inputValue : null,
      );
              console.log('hihi',otp);

      if (success) {
        navigation.navigate('OtpVerification', {
          userId,
          verifyType: type,
          email: inputType === 'email' ? inputValue : '',
          phone: inputType === 'phone' ? inputValue : '',
          otp,
        });
      }
    } catch (error) {
      console.log(
        '🔍 Lỗi handleSubmit:',
        error.message,
        'Response:',
        error.response?.data,
      );
      Alert.alert('Lỗi', error.message || 'Có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.wrapper}>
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
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}>
              <Text style={styles.backButtonText}>← Quên mật khẩu</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <View style={styles.iconContainer}>
              <Image
                source={Images.common.logo_login}
                style={{marginBottom: 70}}
              />
            </View>

            <Text style={styles.title}>Khôi phục mật khẩu</Text>
            <Text style={styles.subtitle}>
              Nhập email hoặc số điện thoại của bạn để nhận mã OTP
            </Text>

            <View style={styles.inputContainer}>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.textInput}
                  placeholder="Email hoặc số điện thoại"
                  value={inputValue}
                  onChangeText={handleInputChange}
                  keyboardType={
                    inputType === 'email' ? 'email-address' : 'phone-pad'
                  }
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
              {inputValue.length > 0 && (
                <Text style={styles.inputTypeIndicator}>
                  {inputType === 'email' ? '📧 Email' : '📱 Số điện thoại'}
                </Text>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.submitButton,
                isLoading && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={isLoading}>
              <Text style={styles.submitButtonText}>
                {isLoading ? 'Đang gửi...' : 'Gửi mã OTP'}
              </Text>
            </TouchableOpacity>

            <View style={styles.alternativeContainer}>
              <Text style={styles.alternativeText}>Hoặc</Text>
              <TouchableOpacity
                style={styles.alternativeButton}
                onPress={() => navigation.navigate('Login')}>
                <Text style={styles.alternativeButtonText}>
                  Quay lại đăng nhập
                </Text>
              </TouchableOpacity>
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
    marginBottom: 30,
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
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  inputIcon: {
    marginRight: 12,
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
    shadowOffset: {width: 0, height: 2},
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
  alternativeContainer: {
    alignItems: 'center',
    marginTop: 30,
  },
  alternativeText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  alternativeButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  alternativeButtonText: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '500',
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: '#999',
    marginTop: 'auto',
    marginBottom: 20,
  },
});

export default ForgotPasswordScreen;
