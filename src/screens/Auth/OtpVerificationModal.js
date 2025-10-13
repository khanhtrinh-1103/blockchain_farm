import React, {useState, useCallback, useEffect} from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Dimensions,
  StatusBar,
} from 'react-native';
import Svg, {Circle} from 'react-native-svg';
import {verifyOtp, resendOtp, stopUpdatePassword} from '../../api/otpApi';
import Images from '../../assets/images/Images';
import {showMessage} from 'react-native-flash-message';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const OtpVerificationScreen = ({route, navigation}) => {
  const {userId, verifyType, email, phone, otp: initialOtp} = route.params;
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendCount, setResendCount] = useState(0);
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    if (initialOtp) {
      const otpDigits = initialOtp.split('');
      setOtp(otpDigits);
    }
  }, [initialOtp]);

  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => setTimer(t => t - 1), 1000);
    } else if (timer === 0 && resendCount >= 3) {
      setResendCount(0);
    }
    return () => clearInterval(interval);
  }, [timer, resendCount]);

  const handleOtpChange = (index, value) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
    }
  };

  // ✅ Xác thực OTP
  const handleVerifyOtp = useCallback(async () => {
    const otpString = otp.join('');
    if (!otpString || otpString.length !== 6 || isNaN(otpString)) {
      showMessage({
        message: 'Lỗi nhập OTP',
        description: 'Vui lòng nhập mã OTP gồm 6 số!',
        type: 'danger',
      });
      return;
    }

    if (!userId) {
      showMessage({
        message: 'Không tìm thấy người dùng',
        description: 'Vui lòng đăng ký lại để nhận mã OTP.',
        type: 'danger',
      });
      navigation.navigate('Register');
      return;
    }

    setIsVerifying(true);
    try {
      const result = await verifyOtp(userId, otpString, verifyType);
      if (result.success) {
        if (verifyType === 'forgot-password') {
          navigation.replace('ResetPasswordScreen', {userId, verifyType});
          showMessage({
            message: 'Xác thực thành công',
            description: 'Vui lòng đặt lại mật khẩu mới.',
            type: 'success',
          });
        } else if (verifyType === 'verify-phone-again') {
          if (route.params?.onSuccess) {
            await route.params.onSuccess();
            navigation.goBack();
          }
          showMessage({
            message: 'Thành công',
            description: 'Số điện thoại của bạn đã được xác thực lại.',
            type: 'success',
          });
        } else {
          showMessage({
            message: 'Thành công',
            description: 'Tài khoản của bạn đã được xác thực!',
            type: 'success',
          });
          navigation.replace('Login');
        }
      }
    } catch (error) {
      console.error('🔔 Lỗi xác thực OTP:', error.message);
      let errorMessage = 'Có lỗi xảy ra khi xác thực OTP. Vui lòng thử lại.';
      if (error.message === 'Mã OTP hoặc userId không đúng.') {
        errorMessage = 'Mã OTP không đúng. Vui lòng thử lại.';
      } else if (error.message === 'Vui lòng nhập lại OTP sau 60 giây.') {
        errorMessage = 'Bạn đã nhập sai OTP quá 3 lần. Vui lòng thử lại sau 60 giây.';
        setTimer(60);
      } else if (
        error.message ===
        'Đã nhập sai OTP quá số lần cho phép. Vui lòng đăng ký lại.'
      ) {
        showMessage({
          message: 'Lỗi xác thực',
          description: 'Đã nhập sai OTP quá số lần cho phép. Vui lòng đăng ký lại.',
          type: 'danger',
        });
        navigation.navigate('Register');
        return;
      }

      showMessage({
        message: 'Lỗi xác thực',
        description: errorMessage,
        type: 'danger',
      });
    } finally {
      setIsVerifying(false);
    }
  }, [otp, userId, verifyType, navigation, route.params]);

  // ✅ Gửi lại OTP
  const handleResendOtp = useCallback(async () => {
    if (resendCount >= 3) {
      if (timer === 0) {
        setTimer(60);
      }
      showMessage({
        message: 'Đã vượt quá số lần gửi lại OTP',
        description: 'Vui lòng đợi thêm trước khi thử lại.',
        type: 'danger',
      });
      return;
    }
    if (timer > 0) {
      showMessage({
        message: 'Không thể gửi ngay',
        description: `Vui lòng đợi ${timer} giây để gửi lại OTP.`,
        type: 'warning',
      });
      return;
    }
    if (!userId || !verifyType) {
      showMessage({
        message: 'Không tìm thấy thông tin xác thực',
        description: 'Vui lòng đăng ký lại để nhận mã OTP.',
        type: 'danger',
      });
      navigation.navigate('Register');
      return;
    }

    try {
      const result = await resendOtp(userId, verifyType, email || phone);
      if (result.success) {
        setResendCount(resendCount + 1);
        setTimer(60);
        showMessage({
          message: 'Đã gửi lại OTP',
          description: `Mã OTP mới đã được gửi đến ${email || phone}.`,
          type: 'success',
        });
      }
    } catch (error) {
      console.error(' Lỗi gửi lại OTP:', error.message);
      const message =
        error.message === 'Đã vượt quá số lần gửi lại OTP. Vui lòng đăng ký lại.'
          ? 'Đã vượt quá số lần gửi lại OTP. Vui lòng đăng ký lại.'
          : 'Có lỗi xảy ra khi gửi lại OTP. Vui lòng thử lại.';
      showMessage({
        message: 'Lỗi gửi OTP',
        description: message,
        type: 'danger',
      });
      if (message.includes('đăng ký lại')) navigation.navigate('Register');
    }
  }, [resendCount, timer, userId, verifyType, email, phone, navigation]);

  // ✅ Hủy xác minh
  const handleCancel = useCallback(async () => {
    if (!userId || !verifyType) {
      showMessage({
        message: 'Thiếu thông tin xác thực',
        description: 'Không tìm thấy userId hoặc verifyType.',
        type: 'danger',
      });
      navigation.navigate('Register');
      return;
    }

    try {
      const result = await stopUpdatePassword(userId, verifyType);
      if (result.success) {
        showMessage({
          message: 'Đã hủy xác minh',
          description: 'Tài khoản của bạn đã được hủy xác minh thành công.',
          type: 'info',
        });
        navigation.navigate('Register');
      }
    } catch (error) {
      console.error(' Lỗi hủy xác minh:', error.message);
      const errorMessage =
        error.message ===
        'Người dùng không tồn tại hoặc tài khoản đã được xác minh.'
          ? 'Người dùng không tồn tại hoặc tài khoản đã được xác minh.'
          : 'Có lỗi xảy ra khi hủy xác minh. Vui lòng thử lại.';
      showMessage({
        message: 'Lỗi hủy xác minh',
        description: errorMessage,
        type: 'danger',
      });
      navigation.navigate('Register');
    }
  }, [userId, verifyType, navigation]);

  // Circle progress
  const progress = (60 - timer) / 60;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - progress * circumference;

  return (
    <KeyboardAvoidingView
      style={styles.wrapper}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <Image source={Images.common.group3} style={styles.backgroundImage1} resizeMode="cover" />
      <Image source={Images.common.group2} style={styles.backgroundImage2} resizeMode="cover" />

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>← Enter the OTP code</Text>
          </TouchableOpacity>
        </View>

        {/* Circle */}
        <View style={styles.timerContainer}>
          <Svg width="120" height="120" style={styles.timerSvg}>
            <Circle cx="60" cy="60" r="45" stroke="#E0E0E0" strokeWidth="8" fill="transparent" />
            <Circle
              cx="60"
              cy="60"
              r="45"
              stroke="#FF6B35"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />
          </Svg>
          <View style={styles.timerTextContainer}>
            <Text style={styles.timerText}>{timer}</Text>
          </View>
        </View>

        <Text style={styles.description}>Code sẽ được gửi đến {email || phone}</Text>

        {initialOtp && (
          <Text style={{fontSize: 18, color: 'green', textAlign: 'center', marginVertical: 12}}>
            Mã OTP: {initialOtp}
          </Text>
        )}

        {/* OTP Inputs */}
        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <View key={index} style={styles.inputContainer}>
              <TextInput
                style={[styles.input, digit !== '' && styles.inputFilled]}
                value={digit}
                onChangeText={value => handleOtpChange(index, value)}
                keyboardType="numeric"
                maxLength={1}
                textAlign="center"
                editable={!isVerifying}
              />
            </View>
          ))}
        </View>

        {/* Buttons */}
        <TouchableOpacity
          style={[styles.resendButton, (resendCount >= 3 || timer > 0) && styles.buttonDisabled]}
          onPress={handleResendOtp}
          disabled={resendCount >= 3 || timer > 0}>
          <Text style={styles.resendButtonText}>RESEND</Text>
        </TouchableOpacity>

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.verifyButton, isVerifying && styles.buttonDisabled]}
            onPress={handleVerifyOtp}
            disabled={isVerifying}>
            <Text style={styles.verifyButtonText}>
              {isVerifying ? 'Đang xác thực...' : 'Xác thực OTP'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
            <Text style={styles.cancelButtonText}>Hủy</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>Blockchain Farm @2023 by EG Group</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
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
  wrapper: {
    flex: 1,
    backgroundColor: '#E8F4F8',
  },
  container: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    marginTop: 50,
    marginBottom: 40,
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
  timerContainer: {
    alignItems: 'center',
    marginBottom: 30,
    position: 'relative',
  },
  timerSvg: {
    transform: [{rotate: '0deg'}],
  },
  timerTextContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  description: {
    fontSize: 20,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
    paddingHorizontal: 10,
  },
  inputContainer: {
    position: 'relative',
    width: 45,
    height: 45,
  },
  input: {
    width: '100%',
    height: '100%',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    backgroundColor: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#333',
  },
  inputFilled: {
    borderColor: '#2196F3',
  },
  inputError: {
    borderColor: '#FF6B35',
  },
  errorNumber: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FF6B35',
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    width: 18,
    height: 18,
    borderRadius: 9,
    textAlign: 'center',
    lineHeight: 18,
  },
  resendButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 25,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 30,
  },
  resendButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  actionButtons: {
    marginBottom: 30,
  },
  verifyButton: {
    backgroundColor: '#2196F3',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 15,
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#e53935',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: '#999',
    marginTop: 'auto',
    marginBottom: 20,
  },
});

export default OtpVerificationScreen;
