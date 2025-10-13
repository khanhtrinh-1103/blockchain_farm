import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Image,
  Dimensions,
  Text,
  StatusBar,
} from 'react-native';
import HookForm from '../../components/ui/hookform';
import {register} from '../../api/auth';
import Images from '../../assets/images/Images';
import Button from '../../components/ui/ButtonComponent';
import {Colors, FontWeights} from '../../constants/themes';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import {showMessage} from 'react-native-flash-message';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');
const MIN_PASSWORD_LENGTH = 6;

const inputFields = [
  {
    name: 'fullName',
    placeholder: 'Họ và tên',
    autoCapitalize: 'words',
    required: true,
    validateType: 'text',
    validate: value => {
      if (!value || value.trim().length < 2) {
        return 'Họ và tên phải có ít nhất 2 ký tự';
      }
      return true;
    },
  },
  {
    name: 'userName',
    placeholder: 'Tên người dùng',
    autoCapitalize: 'none',
    required: true,
    validateType: 'userName',
    validate: value => {
      if (!value || value.trim().length < 3) {
        return 'Tên người dùng phải có ít nhất 3 ký tự';
      }
      return true;
    },
  },
  {
    name: 'address',
    placeholder: 'Địa chỉ',
    autoCapitalize: 'words',
    required: true,
    validateType: 'text',
    validate: value => {
      if (!value || value.trim().length < 5) {
        return 'Địa chỉ phải có ít nhất 5 ký tự';
      }
      return true;
    },
  },
  {
    name: 'cccd',
    placeholder: 'Số CCCD',
    keyboardType: 'number-pad',
    maxLength: 12,
    required: true,
    validateType: 'cccd',
    validate: value => {
      if (!value || value.length !== 12 || isNaN(value)) {
        return 'Số CCCD phải có đúng 12 số';
      }
      return true;
    },
  },
  {
    name: 'phone',
    placeholder: 'Số điện thoại',
    keyboardType: 'phone-pad',
    maxLength: 10,
    required: true,
    validateType: 'phone',
    validate: value => {
      const phoneRegex = /^[0-9]{10}$/;
      if (!phoneRegex.test(value)) {
        return 'Số điện thoại phải có đúng 10 số';
      }
      return true;
    },
  },
  {
    name: 'yearOfBirth',
    placeholder: 'Năm sinh (YYYY)',
    keyboardType: 'number-pad',
    maxLength: 4,
    required: true,
    validateType: 'yearOfBirth',
    validate: value => {
      const year = Number(value);
      const currentYear = new Date().getFullYear();
      if (isNaN(year) || year < 1900 || year > currentYear) {
        return 'Năm sinh không hợp lệ';
      }
      return true;
    },
  },
  {
    name: 'password',
    placeholder: 'Mật khẩu',
    secureTextEntry: true,
    required: true,
    validateType: 'password',
    validate: value => {
      if (!value || value.length < MIN_PASSWORD_LENGTH) {
        return `Mật khẩu phải có ít nhất ${MIN_PASSWORD_LENGTH} ký tự`;
      }
      return true;
    },
  },
  {
    name: 'confirmPassword',
    placeholder: 'Nhập lại mật khẩu',
    secureTextEntry: true,
    required: true,
    validateType: 'confirmPassword',
    validate: (value, formValues) => {
      if (value !== formValues.password) {
        return 'Mật khẩu nhập lại không khớp';
      }
      return true;
    },
  },
];

const RegisterScreen = ({navigation}) => {
  const [isLoading, setIsLoading] = useState(false);

  // ✅ Tạo defaultValues
  const defaultValues = inputFields.reduce(
    (acc, field) => ({...acc, [field.name]: ''}),
    {},
  );

  // ✅ Theo dõi dữ liệu từ HookForm
  const [formData, setFormData] = useState(defaultValues);

  const handleRegister = async data => {
    console.log('handleRegister chạy với:', data);
    setIsLoading(true);
    try {
      const registrationData = {
        fullName: data.fullName,
        userName: data.userName,
        phone: data.phone,
        password: data.password,
        yearOfBirth: Number(data.yearOfBirth),
        cccd: data.cccd,
        address: data.address,
      };

      const result = await register(registrationData);

      if (result.success) {
        showMessage({
          message: 'Thành công',
          description: 'Đăng ký thành công! Vui lòng xác minh OTP.',
          type: 'success',
        });

        navigation.navigate('OtpVerification', {
          userId: result.userId,
          verifyType: result.type,
          cccd: data.cccd,
          phone: data.phone,
          otp: result.otp,
        });
      }
    } catch (error) {
      
      let errorMessage = 'Có lỗi xảy ra khi đăng ký. Vui lòng thử lại.';
      if (error.response) {
        switch (error.response.status) {
          case 400:
            errorMessage =
              error.response.data?.message || 'Dữ liệu đầu vào không hợp lệ.';
            break;
          case 409:
            errorMessage =
              error.response.data?.message ||
              'Tài khoản đã tồn tại hoặc CCCD/số điện thoại đã được sử dụng.';
            break;
          case 429:
            const retryAfter = error.response.headers['retry-after'];
            errorMessage = retryAfter
              ? `Bạn đã gửi quá nhiều yêu cầu. Thử lại sau ${retryAfter} giây.`
              : 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau vài phút.';
            break;
          case 500:
            errorMessage = 'Lỗi máy chủ. Vui lòng thử lại sau.';
            break;
          default:
            errorMessage = error.response.data?.message || errorMessage;
        }
      } else if (error.request) {
        errorMessage = 'Không thể kết nối đến máy chủ. Kiểm tra mạng.';
      }

      showMessage({
        message: 'Lỗi',
        description: errorMessage,
        type: 'danger',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.wrapper}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      {/* Background */}
      <Image source={Images.common.group3} style={styles.backgroundImage1} />
      <Image source={Images.common.group2} style={styles.backgroundImage2} />

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.logoContainer}>
          <Image source={Images.common.logo_login} style={styles.logo} />
        </View>

        <HookForm
          fields={inputFields.map(field => ({...field, type: field.validateType}))}
          defaultValues={defaultValues}
          onChangeForm={setFormData}
        />

        <Button.main
          title="Đăng ký"
          onPress={() => handleRegister(formData)}
          disabled={isLoading}
        />

        <View style={styles.registerContainer}>
          <Text style={styles.switchText}>Đã có tài khoản? </Text>
          <Button.text
            title="Đăng nhập"
            onPress={() => navigation.navigate('Login')}
            textStyle={styles.registerLink}
            disabled={isLoading}
          />
        </View>
      </ScrollView>

      {isLoading && <LoadingOverlay />}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  wrapper: {flex: 1, backgroundColor: '#fff'},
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
  container: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {marginBottom: 20},
  logo: {width: 100, height: 100, resizeMode: 'contain'},
  registerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
  },
  switchText: {
    fontSize: 18,
    color: Colors.black,
    fontWeight: FontWeights.bold,
  },
  registerLink: {
    fontSize: 18,
    color: '#2ACBFE',
    fontWeight: '600',
  },
});

export default RegisterScreen;
