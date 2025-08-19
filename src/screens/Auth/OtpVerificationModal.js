import React, {useState, useCallback, useEffect} from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Dimensions,
  StatusBar,
} from 'react-native';
import Svg, {Circle} from 'react-native-svg';
import {verifyOtp, resendOtp, stopUpdatePassword} from '../../utils/auth';
import Images from '../../assets/images/Images';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const OtpVerificationScreen = ({route, navigation}) => {
  const {userId, verifyType, email, phone, otp: initialOtp} = route.params;
  console.log('🔔 OtpVerificationScreen params:',initialOtp);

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

  // Effect để quản lý timer
  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => setTimer(t => t - 1), 1000);
    } else if (timer === 0 && resendCount >= 3) {
      setResendCount(0); // Reset count sau khi timer kết thúc
    }
    return () => clearInterval(interval);
  }, [timer, resendCount]);

  // Xử lý thay đổi OTP
  const handleOtpChange = (index, value) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
    }
  };

  // Xử lý xác thực OTP
  const handleVerifyOtp = useCallback(async () => {
    const otpString = otp.join('');
    if (!otpString || otpString.length !== 6 || isNaN(otpString)) {
      Alert.alert('Lỗi', 'Vui lòng nhập mã OTP gồm 6 số!');
      return;
    }
    if (!userId) {
      Alert.alert('Lỗi', 'Không tìm thấy userId. Vui lòng đăng ký lại.');
      navigation.navigate('Register');
      return;
    }

    setIsVerifying(true);
    try {
      const result = await verifyOtp(userId, otpString, verifyType);
      if (result.success) {
        if (verifyType === 'forgot-password') {
          // Chuyển sang ResetPasswordScreen nếu là quên mật khẩu
          navigation.navigate('ResetPasswordScreen', {userId, verifyType});
        } else if (verifyType === 'verify-phone-again') {
          // Gọi hàm onSuccess để gửi lại dữ liệu cho backend và quay lại AccountSettings
          if (route.params?.onSuccess) {
            await route.params.onSuccess();
            navigation.goBack(); // Quay lại AccountSettingsScreen
          }
        } else {
          // Xử lý cho các trường hợp khác (ví dụ: đăng ký)
          Alert.alert('Thành công', 'Xác thực tài khoản thành công!', [
            {text: 'OK', onPress: () => navigation.navigate('Login')},
          ]);
        }
      }
    } catch (error) {
      console.error('🔔 Lỗi xác thực OTP:', error.message);
      let errorMessage = error.message;
      if (error.message === 'Mã OTP hoặc userId không đúng.') {
        errorMessage = 'Mã OTP không đúng. Vui lòng thử lại.';
      } else if (error.message === 'Vui lòng nhập lại OTP sau 60 giây.') {
        errorMessage =
          'Bạn đã nhập sai OTP quá 3 lần. Vui lòng thử lại sau 60 giây.';
        setTimer(60);
      } else if (
        error.message ===
        'Đã nhập sai OTP quá số lần cho phép. Vui lòng đăng ký lại.'
      ) {
        errorMessage =
          'Đã nhập sai OTP quá số lần cho phép. Vui lòng đăng ký lại.';
        Alert.alert('Lỗi', errorMessage, [
          {text: 'OK', onPress: () => navigation.navigate('Register')},
        ]);
        return;
      } else {
        errorMessage = 'Có lỗi xảy ra khi xác thực OTP. Vui lòng thử lại.';
      }
      Alert.alert('Lỗi', errorMessage);
    } finally {
      setIsVerifying(false);
    }
  }, [otp, userId, verifyType, navigation, route.params]);
  // Xử lý gửi lại OTP
  const handleResendOtp = useCallback(async () => {
    if (resendCount >= 3) {
      if (timer === 0) {
        setTimer(60); // Đợi 60s sau 3 lần sai
      }
      Alert.alert('Lỗi', 'Đã vượt quá số lần gửi lại OTP. Vui lòng đợi.');
      return;
    }
    if (timer > 0) {
      Alert.alert('Lỗi', `Vui lòng đợi ${timer} giây để gửi lại OTP.`);
      return;
    }
    if (!userId || !verifyType) {
      Alert.alert(
        'Lỗi',
        'Không tìm thấy userId hoặc loại xác thực. Vui lòng đăng ký lại.',
      );
      navigation.navigate('Register');
      return;
    }

    try {
      const result = await resendOtp(userId, verifyType, email || phone);
      if (result.success) {
        setResendCount(resendCount + 1);
        setTimer(60); // Đặt timer 60s sau khi gửi lại
        Alert.alert(
          'Thành công',
          `Mã OTP mới đã được gửi đến ${email || phone}.`,
        );
      }
    } catch (error) {
      console.error('🔔 Lỗi gửi lại OTP:', error.message);
      if (
        error.message ===
        'Đã vượt quá số lần gửi lại OTP. Vui lòng đăng ký lại.'
      ) {
        Alert.alert('Lỗi', error.message, [
          {text: 'OK', onPress: () => navigation.navigate('Register')},
        ]);
      } else {
        Alert.alert(
          'Lỗi',
          error.message || 'Có lỗi xảy ra khi gửi lại OTP. Vui lòng thử lại.',
        );
      }
    }
  }, [resendCount, timer, userId, verifyType, email, phone, navigation]);

  // Xử lý hủy
  const handleCancel = useCallback(async () => {
    if (!userId || !verifyType) {
      Alert.alert('Lỗi', 'Không tìm thấy userId hoặc loại xác thực.');
      navigation.navigate('Register');
      return;
    }

    try {
      const result = await stopUpdatePassword(userId, verifyType);
      if (result.success) {
        Alert.alert('Thành công', 'Đã hủy xác minh tài khoản.', [
          {text: 'OK', onPress: () => navigation.navigate('Register')},
        ]);
      }
    } catch (error) {
      console.error('🔔 Lỗi hủy xác minh:', error.message);
      const errorMessage =
        error.message ===
        'Người dùng không tồn tại hoặc tài khoản đã được xác minh.'
          ? 'Người dùng không tồn tại hoặc tài khoản đã được xác minh.'
          : 'Có lỗi xảy ra khi hủy xác minh. Vui lòng thử lại.';
      Alert.alert('Lỗi', errorMessage);
      navigation.navigate('Register');
    }
  }, [userId, verifyType, navigation]);

  // Tính toán progress cho circle timer
  const progress = (60 - timer) / 60;
  const circumference = 2 * Math.PI * 45; // radius = 45
  const strokeDashoffset = circumference - progress * circumference;

  return (
    <KeyboardAvoidingView
      style={styles.wrapper}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <Image
        source={Images.common.group3}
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
        {/* Header với nút back */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>← Enter the OTP code</Text>
          </TouchableOpacity>
        </View>

        {/* Timer Circle */}
        <View style={styles.timerContainer}>
          <Svg width="120" height="120" style={styles.timerSvg}>
            {/* Background circle */}
            <Circle
              cx="60"
              cy="60"
              r="45"
              stroke="#E0E0E0"
              strokeWidth="8"
              fill="transparent"
            />
            {/* Progress circle */}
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

        {/* Description */}
        <Text style={styles.description}>
          Code sẽ được gửi đến {email || phone}
        </Text>
        {initialOtp && (
          <Text
            style={{
              fontSize: 18,
              color: 'green',
              textAlign: 'center',
              marginVertical: 12,
            }}>
             Mã OTP : {initialOtp}
          </Text>
        )}
        {/* OTP Input */}
        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <View key={index} style={styles.inputContainer}>
              <TextInput
                style={[
                  styles.input,
                  digit !== '' && styles.inputFilled,
                  index === 0 && styles.inputError,
                ]}
                value={digit}
                onChangeText={value => handleOtpChange(index, value)}
                keyboardType="numeric"
                maxLength={1}
                textAlign="center"
                autoCapitalize="none"
                editable={!isVerifying}
              />
              {/* {index === 0 && <Text style={styles.errorNumber}>5</Text>} */}
            </View>
          ))}
        </View>

        {/* Resend Button */}
        <TouchableOpacity
          style={[
            styles.resendButton,
            (resendCount >= 3 || timer > 0) && styles.buttonDisabled,
          ]}
          onPress={handleResendOtp}
          disabled={resendCount >= 3 || timer > 0}>
          <Text style={styles.resendButtonText}>
            {timer > 0 ? 'RESEND' : resendCount >= 3 ? 'Đã hết lượt' : 'RESEND'}
          </Text>
        </TouchableOpacity>

        {/* Action Buttons */}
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

        {/* Footer */}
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
