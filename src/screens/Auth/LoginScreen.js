import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Image,
  Dimensions,
  Alert,
  Text,
  StatusBar,
} from 'react-native';
import HookForm from '../../components/ui/hookform';
import {login, getUserProfile} from '../../api/auth';
import {isAccountSaved, saveAccount} from '../../utils/accountStorage';
import Images from '../../assets/images/Images';
import Button from '../../components/ui/ButtonComponent';
import {Colors, FontWeights} from '../../constants/themes';
import {storage} from '../../utils/storage';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import {showMessage} from 'react-native-flash-message';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const inputFields = [
  {
    name: 'emailOrPhone',
    placeholder: 'Số điện thoại hoặc email',
    autoCapitalize: 'none',
    keyboardType: 'email-address',
    validateType: 'emailOrPhone',
    required: true,
    validate: value => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const phoneRegex = /^[0-9]{10,11}$/;
      if (!emailRegex.test(value) && !phoneRegex.test(value)) {
        return 'Vui lòng nhập email hoặc số điện thoại hợp lệ';
      }
      return true;
    },
  },
  {
    name: 'password',
    placeholder: 'Mật khẩu',
    secureTextEntry: true,
    autoCapitalize: 'none',
    validateType: 'password',
    required: true,
    validate: value => {
      if (value.length < 6) {
        return 'Mật khẩu phải có ít nhất 6 ký tự';
      }
      return true;
    },
  },
];

const LoginScreen = ({navigation}) => {
  const [isLoading, setIsLoading] = useState(false);

  const defaultValues = inputFields.reduce(
    (acc, field) => ({
      ...acc,
      [field.name]: '',
    }),
    {},
  );
  const [formData, setFormData] = useState(defaultValues);

  const handleSaveAccount = async (loginData, userProfile) => {
    try {
      const alreadySaved = isAccountSaved(loginData.id);
      if (alreadySaved) return true;

      return new Promise(resolve => {
        Alert.alert(
          'Lưu tài khoản',
          'Bạn có muốn lưu tài khoản này để đăng nhập nhanh lần sau không?',
          [
            {
              text: 'Không',
              style: 'cancel',
              onPress: () => resolve(false),
            },
            {
              text: 'Lưu',
              onPress: () => {
                const accountData = {
                  userId: loginData.id,
                  phone: loginData.phone || null,
                  email: loginData.email || null,
                  refreshToken: loginData.refreshToken,
                  userName:
                    userProfile?.userName ||
                    loginData.phone ||
                    loginData.email,
                  avatar: userProfile?.avatar || null,
                };

                const saved = saveAccount(accountData);
                if (!saved) {
                  showMessage({
                    message: 'Lỗi',
                    description: 'Không thể lưu tài khoản. Vui lòng thử lại.',
                    type: 'danger',
                  });
                }
                resolve(saved);
              },
            },
          ],
          {cancelable: false},
        );
      });
    } catch (err) {
      console.log('Lỗi handleSaveAccount:', err);
      return false;
    }
  };

  const handleLogin = async data => {
    setIsLoading(true);
    try {
      const loginResult = await login(data.emailOrPhone, data.password);
      if (loginResult.success) {
        try {
          const profileResult = await getUserProfile();
          let userProfile = null;
          if (profileResult.success) {
            userProfile = profileResult.data;
          }

          const isEmail = data.emailOrPhone.includes('@');
          const loginData = {
            id: loginResult.id || storage.getString('userId'),
            refreshToken:
              loginResult.refreshToken || storage.getString('refreshToken'),
            [isEmail ? 'email' : 'phone']: data.emailOrPhone,
          };

          await handleSaveAccount(loginData, userProfile);
        } catch (profileError) {
          console.log('Không thể lấy thông tin profile:', profileError);
        }

        showMessage({
          message: 'Thành công',
          description:'Đăng nhập thành công!',
          type: 'success',
        });

        navigation.replace('MainTab');
      }
    } catch (error) {
      let errorMessage = 'Có lỗi xảy ra khi đăng nhập. Vui lòng thử lại.';
      if (error.response) {
        switch (error.response.status) {
          case 401:
            errorMessage = 'Email/Số điện thoại hoặc mật khẩu không đúng.';
            break;
          case 403:
            errorMessage =
              'Tài khoản của bạn bị khóa. Vui lòng liên hệ hỗ trợ.';
            break;
          case 409:
            errorMessage =
              error.response.data?.message ||
              'Tài khoản đang được sử dụng ở thiết bị khác. Vui lòng đăng xuất trước.';
            break;
          case 429:
            const retryAfter = error.response.headers['retry-after'];
            errorMessage = retryAfter
              ? `Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau ${retryAfter} giây.`
              : 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau vài phút.';
            break;
          case 500:
            errorMessage = 'Lỗi máy chủ. Vui lòng thử lại sau.';
            break;
          default:
            errorMessage = error.response.data?.message || errorMessage;
        }
      } else if (error.request) {
        errorMessage =
          'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.';
      }

      showMessage({
        message:'Lỗi',
        description: errorMessage,
        type: 'danger',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.wrapper}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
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
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled">
        <View style={styles.logoContainer}>
          <Image source={Images.common.logo_login} style={styles.logo} />
        </View>

        <HookForm
          fields={inputFields.map(field => ({
            ...field,
            type: field.validateType,
          }))}
          onChangeForm={setFormData}
        />

        <View style={{alignItems: 'flex-end', marginBottom: 20}}>
          <Button.text
            title="Quên mật khẩu?"
            onPress={() => navigation.navigate('ForgotPassword')}
            textStyle={styles.forgotPasswordText}
          />
        </View>
        <View style={{alignItems: 'center'}}>
          <Button.main
            title="Đăng nhập"
            onPress={() => handleLogin(formData)}
            disabled={isLoading}
          />
        </View>
        <View style={styles.registerContainer}>
          <Text style={styles.switchText}>Chưa có tài khoản? </Text>
          <Button.text
            title="Đăng kí"
            onPress={() => navigation.navigate('Register')}
            textStyle={styles.registerLink}
            disabled={isLoading}
          />
        </View>
        <Text style={styles.footerText}>
          BLOCKCHAIN FARM @2025, by PIONE GROUP
        </Text>
      </ScrollView>

      {isLoading && <LoadingOverlay />}
    </KeyboardAvoidingView>
  );
};


const styles = StyleSheet.create({
  backgroundImage1: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: screenWidth,
    height: screenHeight * 0.5,
  },
  backgroundImage2: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: screenWidth,
    height: screenHeight * 0.42,
  },
  wrapper: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  logoContainer: {
    marginBottom: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 100,
    height: 100,
    resizeMode: 'contain',
  },
  forgotPasswordText: {
    color: '#FF5722',
    fontSize: 16,
    textAlign: 'left',
    width: '100%',
    marginBottom: 10,
  },
  registerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 28,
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
  footerText: {
    fontSize: 17,
    color: Colors.black,
    fontWeight: FontWeights.bold,
    textAlign: 'center',
    marginTop: 80,
  },
});

export default LoginScreen;
