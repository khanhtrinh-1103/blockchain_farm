import React, { useState } from 'react';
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
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { RNCamera } from 'react-native-camera';
import { decode } from 'react-native-qr-decode-image-camera';
import RNQRGenerator from 'rn-qr-generator';
import ImagePicker from 'react-native-image-picker';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import Images from '../../assets/images/Images';
import { GoBackIcon, QRCodeIcon } from '../../assets/icons/Icons';
import { Colors } from '../../constants/themes';

const QRCodeScanner = () => {
  const [isScanning, setIsScanning] = useState(false);
  const navigation = useNavigation();

  // Hàm kiểm tra và yêu cầu quyền camera
  const checkCameraPermission = async () => {
    const status = await check(PERMISSIONS.IOS.CAMERA || PERMISSIONS.ANDROID.CAMERA);
    if (status !== RESULTS.GRANTED) {
      const result = await request(PERMISSIONS.IOS.CAMERA || PERMISSIONS.ANDROID.CAMERA);
      return result === RESULTS.GRANTED;
    }
    return true;
  };

  // Hàm kiểm tra và yêu cầu quyền truy cập thư viện ảnh
  const checkStoragePermission = async () => {
    const status = await check(
      PERMISSIONS.IOS.PHOTO_LIBRARY || PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE
    );
    if (status !== RESULTS.GRANTED) {
      const result = await request(
        PERMISSIONS.IOS.PHOTO_LIBRARY || PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE
      );
      return result === RESULTS.GRANTED;
    }
    return true;
  };

  // Hàm xử lý quét mã QR bằng camera (react-native-camera)
  const handleScanQRCode = async () => {
    const hasPermission = await checkCameraPermission();
    if (!hasPermission) {
      Alert.alert('Lỗi', 'Vui lòng cấp quyền truy cập camera.');
      return;
    }
    setIsScanning(true);
  };

  // Hàm xử lý khi quét được mã QR từ camera
  const onBarCodeRead = (e) => {
    setIsScanning(false);
    Alert.alert('Kết quả quét', `Mã QR: ${e.data}`);
    // Xử lý dữ liệu mã QR ở đây (ví dụ: điều hướng hoặc lưu dữ liệu)
  };

  // Hàm quét mã QR từ hình ảnh trong thư viện
  const handlePickImage = async () => {
    const hasPermission = await checkStoragePermission();
    if (!hasPermission) {
      Alert.alert('Lỗi', 'Vui lòng cấp quyền truy cập thư viện ảnh.');
      return;
    }

    ImagePicker.launchImageLibrary({ mediaType: 'photo' }, async (response) => {
      if (response.didCancel) {
        console.log('Người dùng đã hủy chọn ảnh');
      } else if (response.error) {
        Alert.alert('Lỗi', 'Đã có lỗi xảy ra khi chọn ảnh.');
      } else {
        try {
          // Sử dụng react-native-qr-decode-image-camera
          const result = await decode(response.uri);
          if (result) {
            Alert.alert('Kết quả quét', `Mã QR: ${result}`);
          } else {
            // Thử sử dụng rn-qr-generator để giải mã
            const qrResult = await RNQRGenerator.decode({ uri: response.uri });
            if (qrResult) {
              Alert.alert('Kết quả quét', `Mã QR: ${qrResult.values[0]}`);
            } else {
              Alert.alert('Lỗi', 'Không tìm thấy mã QR trong hình ảnh.');
            }
          }
        } catch (error) {
          Alert.alert('Lỗi', 'Không thể giải mã QR code: ' + error.message);
        }
      }
    });
  };

  const renderScannerGuide = () => (
    <View style={styles.contentContainer}>
      <View style={styles.qrContainer}>
        <View style={styles.qrCodeBox}>
          <Image source={Images.common.qr1} style={styles.qrImage} />
        </View>
      </View>
      <Text style={styles.title}>Quét mã QR trên thiết bị</Text>
      <Text style={styles.subtitle}>
        Quét mã QR trên thiết bị hoặc bao bì thiết bị để thêm
      </Text>

      <View style={styles.instructionsContainer}>
        <View style={styles.instructionItem}>
          <View style={styles.checkIcon}>
            <Text style={styles.checkText}>✓</Text>
          </View>
          <Text style={styles.instructionText}>
            Kiểm tra xem thiết bị của bạn đã được cắm nguồn và sẵn sàng kết nối
          </Text>
        </View>

        <View style={styles.instructionItem}>
          <View style={styles.checkIcon}>
            <Text style={styles.checkText}>✓</Text>
          </View>
          <Text style={styles.instructionText}>
            Điện thoại của bạn sẽ yêu cầu quyền truy cập camera. Nhấn Cho phép
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.scanButton} onPress={handleScanQRCode}>
        <QRCodeIcon style={styles.scanIcon} />
        <Text style={styles.scanButtonText}>Quét mã QR</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.scanButton} onPress={handlePickImage}>
        <QRCodeIcon style={styles.scanIcon} />
        <Text style={styles.scanButtonText}>Quét từ thư viện ảnh</Text>
      </TouchableOpacity>
    </View>
  );

  const renderCameraView = () => (
    <View style={styles.cameraContainer}>
      <View style={styles.cameraHeader}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setIsScanning(false)}>
          <GoBackIcon name="arrow-back-outline" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.cameraTitle}>Quét mã QR của bạn</Text>
        <View style={styles.placeholder} />
      </View>

      <RNCamera
        style={styles.scannerFrame}
        onBarCodeRead={onBarCodeRead}
        captureAudio={false}
        barCodeTypes={[RNCamera.Constants.BarCodeType.qr]}
      >
        <View style={styles.scannerOverlay}>
          <View style={styles.scannerBox}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
        </View>
      </RNCamera>

      <TouchableOpacity
        style={styles.scanButtonCamera}
        onPress={() => console.log('Đang quét...')}>
        <QRCodeIcon style={styles.scanIconCamera} />
        <Text style={styles.scanButtonTextCamera}>Quét mã QR</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      {!isScanning && (
        <>
          <ImageBackground
            source={Images.common.header}
            style={styles.headerBackground}
            resizeMode="cover"
          />
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <GoBackIcon name="arrow-back-outline" size={28} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}

      <View style={styles.content}>
        {isScanning ? renderCameraView() : renderScannerGuide()}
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
    zIndex: 0,
    height: 300,
    width: '100%',
  },
  header: {
    marginTop: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    zIndex: 1,
  },
  headerLeft: {
    flex: 1,
  },
  content: {
    flex: 1,
    zIndex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#7F8C8D',
    textAlign: 'center',
    marginBottom: 40,
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  qrContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  qrCodeBox: {
    width: 120,
    height: 120,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrImage: {
    width: 100,
    height: 100,
    resizeMode: 'contain',
  },
  instructionsContainer: {
    marginBottom: 40,
    paddingHorizontal: 10,
    width: '100%',
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  checkIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#00C638',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    marginTop: 2,
  },
  checkText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  instructionText: {
    flex: 1,
    fontSize: 14,
    color: Colors.black,
    lineHeight: 20,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00C638',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    width: '100%',
    justifyContent: 'center',
    marginBottom: 10,
  },
  scanIcon: {
    marginRight: 10,
    color: 'white',
  },
  scanButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  backButton: {
    padding: 5,
  },
  cameraTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 34,
  },
  scannerFrame: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scannerOverlay: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  scannerBox: {
    width: 250,
    height: 250,
    position: 'relative',
    backgroundColor: 'transparent',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: 'white',
    borderWidth: 3,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  scanButtonCamera: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00C638',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    marginHorizontal: 20,
    marginBottom: 50,
    justifyContent: 'center',
  },
  scanIconCamera: {
    marginRight: 10,
    color: 'white',
  },
  scanButtonTextCamera: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default QRCodeScanner;
