import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  StatusBar,
  Platform,
  PermissionsAndroid,
  Alert,
  ScrollView,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {BleManager} from 'react-native-ble-plx';
import Images from '../../assets/images/Images';
import {RetryIcon} from '../../assets/icons/Icons';
import deviceApi from '../../utils/deviceApi';
import CommonHeader from '../../components/layout/header';
import {Colors} from '../../constants/themes';

const bleManager = new BleManager();

const BluetoothApp = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [deviceDetails, setDeviceDetails] = useState(null);
  const navigation = useNavigation();

  const steps = [
    'bluetooth_intro',
    'device_selection',
    'device_list',
    'connection_status',
    'connection_success',
  ];

  const requestBluetoothPermissions = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ]);
      return (
        granted['android.permission.BLUETOOTH_SCAN'] ===
          PermissionsAndroid.RESULTS.GRANTED &&
        granted['android.permission.BLUETOOTH_CONNECT'] ===
          PermissionsAndroid.RESULTS.GRANTED &&
        granted['android.permission.ACCESS_FINE_LOCATION'] ===
          PermissionsAndroid.RESULTS.GRANTED
      );
    }
    return true;
  };

  const startDeviceScan = async () => {
    const hasPermissions = await requestBluetoothPermissions();
    if (!hasPermissions) {
      Alert.alert('Lỗi', 'Cần cấp quyền Bluetooth để quét thiết bị.');
      return;
    }

    setIsScanning(true);
    setDevices([]);

    bleManager.startDeviceScan(null, null, (error, device) => {
      if (error) {
        console.error('Lỗi quét:', error);
        setIsScanning(false);
        Alert.alert('Lỗi', 'Lỗi khi quét thiết bị. Vui lòng thử lại.');
        return;
      }

      if (device && device.name) {
        console.log('Thiết bị được tìm thấy:', {
          id: device.id,
          name: device.name,
          rssi: device.rssi || 'N/A',
        });
        setDevices(prevDevices => {
          const existingDeviceIndex = prevDevices.findIndex(
            d => d.id === device.id,
          );
          if (existingDeviceIndex === -1) {
            return [
              ...prevDevices,
              {
                id: device.id,
                name: device.name,
                rssi: device.rssi || 'N/A',
                connected: false,
              },
            ];
          }
          return prevDevices;
        });
      }
    });

    setTimeout(() => {
      bleManager.stopDeviceScan();
      setIsScanning(false);
      console.log('Danh sách thiết bị sau khi quét:', devices);
      if (devices.length > 0) {
        setCurrentStep(2);
      } else {
        Alert.alert('Thông báo', 'Không tìm thấy thiết bị nào.');
        setCurrentStep(1);
      }
    }, 1000);
  };

  const connectToDevice = async device => {
    setSelectedDevice(device);
    setCurrentStep(3);
    console.log('Đang kết nối với thiết bị:', {
      id: device.id,
      name: device.name,
      rssi: device.rssi || 'N/A',
    });

    try {
      const connectedDevice = await bleManager.connectToDevice(device.id);
      await connectedDevice.discoverAllServicesAndCharacteristics();
      setIsConnected(true);

      const services = await connectedDevice.services();
      const characteristics = await Promise.all(
        services.map(async service => {
          const chars = await connectedDevice.characteristicsForService(
            service.uuid,
          );
          return chars.map(char => ({
            uuid: char.uuid,
            isReadable: char.isReadable,
            isWritableWithResponse: char.isWritableWithResponse,
            isWritableWithoutResponse: char.isWritableWithoutResponse,
          }));
        }),
      );

      const deviceDetails = {
        id: connectedDevice.id,
        name: connectedDevice.name,
        rssi: device.rssi || 'N/A',
        services: services.map(s => ({uuid: s.uuid, isPrimary: s.isPrimary})),
        characteristics: characteristics.flat(),
        connectionTime: new Date().toISOString(),
      };

      console.log('Kết nối thành công với thiết bị:', deviceDetails);
      setDeviceDetails(deviceDetails);

      // Gọi API để lưu thông tin thiết bị
      const apiResult = await deviceApi.saveDeviceInfo(device, 'connected');
      console.log('Kết quả API:', apiResult);
      if (apiResult.success) {
        setCurrentStep(4);
        Alert.alert(
          'Thành công',
          `Đã kết nối và lưu thông tin với ${device.name}`,
        );
      } else {
        setCurrentStep(4); // Vẫn chuyển sang connection_success ngay cả khi API thất bại để hiển thị thông tin
        Alert.alert(
          'Cảnh báo',
          `Kết nối thành công nhưng không lưu được thông tin: ${apiResult.error.message}`,
        );
      }
    } catch (error) {
      console.error('Lỗi kết nối:', error);
      setIsConnected(false);
      let errorMessage = `Không thể kết nối với ${device.name}. `;
      if (error.errorCode === 201) {
        errorMessage += 'Thiết bị không trong phạm vi.';
      } else if (error.errorCode === 203) {
        errorMessage += 'Bluetooth bị tắt.';
      } else {
        errorMessage += 'Vui lòng thử lại.';
      }
      Alert.alert('Lỗi', errorMessage);
      setCurrentStep(3);
    }
  };

  const handleOpenBluetooth = async () => {
    const state = await bleManager.state();
    if (state !== 'PoweredOn') {
      Alert.alert('Lỗi', 'Vui lòng bật Bluetooth.');
      return;
    }
    setCurrentStep(1);
  };

  useEffect(() => {
    const subscription = bleManager.onStateChange(state => {
      if (state !== 'PoweredOn') {
        Alert.alert('Thông báo', 'Bluetooth đã bị tắt. Vui lòng bật lại.');
        setIsScanning(false);
        setCurrentStep(0);
      }
    }, true);

    return () => {
      subscription.remove();
      bleManager.stopDeviceScan();
      if (selectedDevice && isConnected) {
        bleManager.cancelDeviceConnection(selectedDevice.id).catch(() => {});
      }
    };
  }, [selectedDevice, isConnected]);

  useEffect(() => {
    let subscription;
    if (selectedDevice) {
      subscription = bleManager.onDeviceDisconnected(
        selectedDevice.id,
        (error, device) => {
          if (error) {
            console.error('Lỗi ngắt kết nối:', error);
          }
          setIsConnected(false);
          setCurrentStep(3);
          Alert.alert('Thông báo', `Mất kết nối với ${selectedDevice.name}.`);
          console.log('Ngắt kết nối với thiết bị:', {
            id: device.id,
            name: device.name,
          });
        },
      );
    }
    return () => subscription && subscription.remove();
  }, [selectedDevice]);

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return renderBluetoothIntro();
      case 1:
        return renderDeviceSelection();
      case 2:
        return renderDeviceList();
      case 3:
        return renderConnectionStatus();
      case 4:
        return renderConnectionSuccess();
      default:
        return renderBluetoothIntro();
    }
  };

  const renderBluetoothIntro = () => (
    <View style={styles.contentContainer}>
      <Text style={styles.title}>Bật Bluetooth</Text>
      <View style={styles.illustrationContainer}>
        <Image source={Images.common.bluetooth} />
      </View>
      {isScanning ? (
        <View style={styles.loadingContainer}>
          <View style={styles.loadingSpinner}>
            <RetryIcon />
          </View>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.primaryButton1}
          onPress={handleOpenBluetooth}>
          <Text style={styles.primaryButtonText}>Kiểm Tra Bluetooth</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderDeviceSelection = () => (
    <View style={styles.modalContent}>
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => setCurrentStep(0)}>
        <Text style={styles.closeButtonText}>×</Text>
      </TouchableOpacity>
      <Text style={styles.modalTitle}>
        Chọn thiết bị sẽ được quản lý bởi Blockchain Farm
      </Text>
      <View style={styles.loadingContainer}>
        <View style={styles.loadingSpinner}>
          <RetryIcon />
        </View>
      </View>
      <TouchableOpacity style={styles.primaryButton} onPress={startDeviceScan}>
        <Text style={styles.primaryButtonText}>Quét Thiết Bị</Text>
      </TouchableOpacity>
    </View>
  );

  const renderDeviceList = () => (
    <View style={styles.modalContent}>
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => setCurrentStep(0)}>
        <Text style={styles.closeButtonText}>×</Text>
      </TouchableOpacity>
      <Text style={styles.modalTitle}>
        Chọn thiết bị sẽ được quản lý bởi Blockchain Farm
      </Text>
      {isScanning ? (
        <View style={styles.loadingContainer}>
          <View style={styles.loadingSpinner}>
            <RetryIcon />
          </View>
        </View>
      ) : (
        <View style={styles.deviceListContainer}>
          {devices.map(device => (
            <View key={device.id} style={styles.deviceItem}>
              <View style={styles.deviceInfo}>
                <Text style={styles.deviceName}>
                  {device.name}{' '}
                  {device.rssi !== 'N/A' ? `(${device.rssi} dBm)` : ''}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.connectButton}
                onPress={() => connectToDevice(device)}>
                <Text style={styles.connectButtonText}>Kết nối</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
      <TouchableOpacity style={styles.primaryButton} onPress={startDeviceScan}>
        <Text style={styles.primaryButtonText}>Quét Lại</Text>
      </TouchableOpacity>
    </View>
  );

  const renderConnectionStatus = () => (
    <View style={styles.contentContainer}>
      <Text style={styles.title}>Không Tìm Thấy Thiết Bị</Text>
      <Text style={styles.subtitle}>
        Hãy đảm bảo thiết bị của bạn đã sẵn sàng
      </Text>
      <View style={styles.statusContainer}>
        <Image source={Images.common.Object} />
      </View>
      <TouchableOpacity
        style={styles.primaryButton}
        onPress={() => setCurrentStep(1)}>
        <Text style={styles.primaryButtonText}>Quét Lại</Text>
      </TouchableOpacity>
      <Text style={styles.statusTitle}>
        Đảm bảo thiết bị của bạn sẵn sàng để kết nối
      </Text>
      <View style={styles.checklistContainer}>
        <View style={styles.checklistItem}>
          <View style={styles.checkIcon}>
            <Text style={styles.checkText}>✓</Text>
          </View>
          <Text style={styles.checklistText}>
            Đặt thiết bị và điện thoại gần nhau.
          </Text>
        </View>
        <View style={styles.checklistItem}>
          <View style={styles.checkIconPending}>
            <Text style={styles.checkTextPending}>○</Text>
          </View>
          <Text style={styles.checklistText}>
            Kiểm tra xem thiết bị có thể kết nối Bluetooth không.
          </Text>
        </View>
      </View>
    </View>
  );

  const renderConnectionSuccess = () => (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.contentContainer}>
      <Text style={styles.title}>Kết Nối Thành Công</Text>
      <Text style={styles.subtitle}>Đã kết nối với {selectedDevice?.name}</Text>
      <View style={styles.statusContainer}>
        <Image source={Images.common.Success} />
      </View>
      <Text style={styles.deviceInfoText}>
        Tên thiết bị: {deviceDetails?.name || 'Không xác định'}
      </Text>
      <Text style={styles.deviceInfoText}>
        ID: {deviceDetails?.id || 'N/A'}
      </Text>
      <Text style={styles.deviceInfoText}>
        RSSI: {deviceDetails?.rssi || 'N/A'} dBm
      </Text>
      <Text style={styles.deviceInfoText}>
        Thời gian kết nối:{' '}
        {deviceDetails?.connectionTime
          ? new Date(deviceDetails.connectionTime).toLocaleString()
          : 'N/A'}
      </Text>
      <Text style={styles.deviceInfoText}>Services:</Text>
      {deviceDetails?.services?.map((service, index) => (
        <Text key={index} style={styles.deviceInfoText}>
          - UUID: {service.uuid} {service.isPrimary ? '(Primary)' : ''}
        </Text>
      ))}
      <Text style={styles.deviceInfoText}>Characteristics:</Text>
      {deviceDetails?.characteristics?.map((char, index) => (
        <Text key={index} style={styles.deviceInfoText}>
          - UUID: {char.uuid} {char.isReadable ? '(Readable)' : ''}{' '}
          {char.isWritableWithResponse ? '(Writable)' : ''}{' '}
          {char.isWritableWithoutResponse ? '(Writable w/o Response)' : ''}
        </Text>
      ))}
      <TouchableOpacity
        style={styles.primaryButton}
        onPress={() => setCurrentStep(1)}>
        <Text style={styles.primaryButtonText}>Quét Thiết Bị Khác</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <CommonHeader showBackButton={true} />
      <View style={styles.content}>
        {currentStep === 0 || currentStep === 3 || currentStep === 4
          ? renderCurrentStep()
          : null}
      </View>
      {(currentStep === 1 || currentStep === 2) && (
        <View style={styles.modalOverlay}>
          {currentStep === 1 ? renderDeviceSelection() : renderDeviceList()}
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  scrollView: {
    flex: 1,
  },
  headerBackground: {
    top: 0,
    left: 0,
    zIndex: 0,
    height: 300,
    width: '100%',
  },
  header: {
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
    paddingHorizontal: 20,
    zIndex: 1,
    marginTop: 59,
    backgroundColor: Colors.background,
  },
  contentContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#7F8C8D',
    textAlign: 'center',
    marginBottom: 30,
  },
  illustrationContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  primaryButton: {
    marginBottom: 20,
    backgroundColor: '#00C638',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 8,
    width: '100%',
  },
  primaryButton1: {
    backgroundColor: '#00C638',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    width: '100%',
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 40,
    padding: 30,
    width: '90%',
    maxWidth: 400,
    position: 'relative',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 15,
    right: 20,
    zIndex: 1,
    alignItems: 'center',
    height: 40,
    width: 40,
    backgroundColor: '#E6E6E6',
    borderRadius: 30,
  },
  closeButtonText: {
    padding: 3,
    fontSize: 24,
    color: '#4B4B4B',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    marginTop: 30,
    color: '#2C3E50',
  },
  loadingContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  loadingSpinner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deviceListContainer: {
    marginBottom: 20,
    width: '100%',
  },
  deviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ECF0F1',
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deviceName: {
    fontSize: 16,
    marginHorizontal: 20,
    color: '#2C3E50',
  },
  connectButton: {
    borderWidth: 1,
    borderColor: '#00C638',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
  },
  connectButtonText: {
    color: '#00C638',
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  statusTitle: {
    paddingHorizontal: 23,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#2C3E50',
  },
  checklistContainer: {
    alignSelf: 'stretch',
    marginBottom: 30,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  checkIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#00C638',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  checkIconPending: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#BDC3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  checkText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  checkTextPending: {
    color: 'white',
    fontSize: 14,
  },
  checklistText: {
    flex: 1,
    fontSize: 14,
    color: '#2C3E50',
    lineHeight: 20,
  },
  deviceInfoText: {
    fontSize: 14,
    color: '#2C3E50',
    marginBottom: 10,
    textAlign: 'left',
    alignSelf: 'stretch',
  },
});

export default BluetoothApp;
