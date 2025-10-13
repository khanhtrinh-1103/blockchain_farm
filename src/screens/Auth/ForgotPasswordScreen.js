import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Dimensions,
  Alert,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import HookForm from '../../components/ui/hookform';
import {forgotPassword} from '../../api/userApi';
import Images from '../../assets/images/Images';
import {Colors} from '../../constants/themes';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import Button from '../../components/ui/ButtonComponent';
import {showMessage} from 'react-native-flash-message';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const ForgotPasswordScreen = () => {
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(false);
  const [isValidForm, setIsValidForm] = useState(false);
  const [formData, setFormData] = useState({});

  const fields = [
    {
      name: 'emailOrPhone',
      placeholder: 'Nhập email hoặc số điện thoại',
      type: 'emailOrPhone',
      required: true,
    },
  ];

  const handleSubmit = useCallback(async () => {
    if (!isValidForm) {
      showMessage({
        message: 'Lỗi',
        description: 'Vui lòng nhập đúng định dạng email hoặc số điện thoại',
        type: 'danger',
      });
      return;
    }

    const inputValue = formData.emailOrPhone?.trim();
    if (!inputValue) {
      showMessage({
        message: 'Lỗi',
        description: 'Vui lòng nhập  email hoặc số điện thoại',
        type: 'danger',
      });
      return;
    }

    const isEmail = inputValue.includes('@');
    const isPhone = /^[0-9]{10,11}$/.test(inputValue);

    setIsLoading(true);
    try {
      const {success, userId, type, otp} = await forgotPassword(
        isEmail ? inputValue : null,
        isPhone ? inputValue : null,
      );

      if (success) {
        navigation.replace('OtpVerification', {
          userId,
          verifyType: type,
          email: isEmail ? inputValue : '',
          phone: isPhone ? inputValue : '',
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
      showMessage({
        message:'Lỗi',
        description: error.message || 'Có lỗi xảy ra. Vui lòng thử lại.',
        type: 'danger',
      });
    } finally {
      setIsLoading(false);
    }
  }, [formData, isValidForm, navigation]);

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
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}>
              <Text style={styles.backButtonText}>Quên mật khẩu</Text>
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

            {/* HookForm */}
            <HookForm
              fields={fields}
              defaultValues={{emailOrPhone: ''}}
              onChangeForm={setFormData}
              onValidChange={setIsValidForm}
            />

            <View style={{alignItems: 'center'}}>
              <Button.main
                title={isLoading ? 'Đang gửi...' : 'Gửi mã OTP'}
                onPress={handleSubmit}
                disabled={!isValidForm || isLoading}
                style={styles.submitButton}
              />
            </View>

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
  submitButton: {
    marginTop: 10,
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
