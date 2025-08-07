import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import CommonHeader from '../../../components/layout/header';
import styles from './Styles';

const DeviceCard = ({ device, toggleDevice, getStatusColor, getStatusText }) => {
  return (
    <View style={styles.deviceCard}>
      <View style={styles.deviceHeader}>
        <View style={styles.deviceIconContainer}>
          <Text style={styles.deviceIcon}>{device.icon}</Text>
        </View>
        <View style={styles.deviceInfo}>
          <Text style={styles.deviceName}>{device.name}</Text>
          <Text style={styles.deviceLocation}>{device.location}</Text>
        </View>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            { backgroundColor: getStatusColor(device.status) },
          ]}
          onPress={() => toggleDevice(device.id)}>
          <Text style={styles.toggleButtonText}>
            {device.status ? 'TẮT' : 'BẬT'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.deviceStatus}>
        <View style={styles.statusIndicator}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: getStatusColor(device.status) },
            ]}
          />
          <Text
            style={[
              styles.statusText,
              { color: getStatusColor(device.status) },
            ]}>
            {getStatusText(device.status)}
          </Text>
        </View>
        <Text style={styles.lastUpdate}>Cập nhật: {device.lastUpdate}</Text>
      </View>
    </View>
  );
};

const FarmManager = () => {
  const [devices, setDevices] = useState([
    {
      id: 1,
      name: 'Hệ thống tưới tiêu',
      type: 'irrigation',
      status: true,
      icon: '💧',
      location: 'Ruộng lúa A',
      lastUpdate: '2 phút trước',
    },
    {
      id: 2,
      name: 'Cảm biến nhiệt độ',
      type: 'temperature',
      status: true,
      icon: '🌡️',
      location: 'Nhà kính B',
      lastUpdate: '5 phút trước',
    },
    {
      id: 3,
      name: 'Đèn LED phụ trợ',
      type: 'lighting',
      status: false,
      icon: '💡',
      location: 'Nhà kính C',
      lastUpdate: '10 phút trước',
    },
    {
      id: 4,
      name: 'Quạt thông gió',
      type: 'ventilation',
      status: true,
      icon: '🌀',
      location: 'Nhà kính B',
      lastUpdate: '3 phút trước',
    },
    {
      id: 5,
      name: 'Máy bơm nước',
      type: 'pump',
      status: false,
      icon: '⚡',
      location: 'Kho chứa',
      lastUpdate: '15 phút trước',
    },
    {
      id: 6,
      name: 'Hệ thống cảnh báo',
      type: 'alarm',
      status: true,
      icon: '🔔',
      location: 'Toàn trang trại',
      lastUpdate: '1 phút trước',
    },
  ]);

  const toggleDevice = deviceId => {
    setDevices(prevDevices =>
      prevDevices.map(device =>
        device.id === deviceId
          ? { ...device, status: !device.status, lastUpdate: 'Vừa xong' }
          : device,
      ),
    );

    const device = devices.find(d => d.id === deviceId);
    const action = device.status ? 'tắt' : 'bật';
    Alert.alert('Thành công', `Đã ${action} ${device.name}`, [{ text: 'OK' }]);
  };

  const toggleAllDevices = () => {
    const anyActive = devices.some(device => device.status);
    setDevices(prevDevices =>
      prevDevices.map(device => ({
        ...device,
        status: !anyActive,
        lastUpdate: 'Vừa xong',
      })),
    );
    Alert.alert(
      'Thành công',
      anyActive ? 'Đã tắt tất cả thiết bị' : 'Đã bật tất cả thiết bị',
      [{ text: 'OK' }],
    );
  };

  const getStatusColor = status => {
    return status ? '#10B981' : '#EF4444';
  };

  const getStatusText = status => {
    return status ? 'Đang hoạt động' : 'Đã tắt';
  };

  const rightActions = [
    {
      icon: (
        <View style={styles.settingsButton}>
          <Text style={styles.settingsIcon}>⚙️</Text>
        </View>
      ),
      onPress: () => console.log('Nhấn cài đặt'),
    },
  ];

  const activeDevices = devices.filter(device => device.status).length;
  const totalDevices = devices.length;

  return (
    <View style={styles.container}>
      <CommonHeader
        title="Quản lý thiết bị IoT"
        showBackButton={true}
        rightActions={rightActions}
      />
      <View style={styles.container1}>
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{activeDevices}</Text>
            <Text style={styles.statLabel}>Đang hoạt động</Text>
            <Text style={styles.statEmoji}>✅</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {totalDevices - activeDevices}
            </Text>
            <Text style={styles.statLabel}>Đã tắt</Text>
            <Text style={styles.statEmoji}>❌</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalDevices}</Text>
            <Text style={styles.statLabel}>Tổng thiết bị</Text>
            <Text style={styles.statEmoji}>📱</Text>
          </View>
        </View>

        <View style={styles.controlContainer}>
          <View style={styles.connectionStatus}>
            <Text style={styles.wifiIcon}>📶</Text>
            <Text style={styles.connectionText}>Kết nối ổn định</Text>
          </View>
          <TouchableOpacity
            style={styles.controlAllButton}
            onPress={toggleAllDevices}>
            <Text style={styles.controlAllIcon}>🔄</Text>
            <Text style={styles.controlAllText}>Bật/Tắt tất cả</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.deviceList}
          showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>📋 Danh sách thiết bị</Text>
          {devices.map(device => (
            <DeviceCard
              key={device.id}
              device={device}
              toggleDevice={toggleDevice}
              getStatusColor={getStatusColor}
              getStatusText={getStatusText}
            />
          ))}

          <View style={styles.quickActionsContainer}>
            <Text style={styles.quickActionsTitle}>⚡ Thao tác nhanh</Text>
            <View style={styles.quickActions}>
              <TouchableOpacity style={styles.quickActionButton}>
                <Text style={styles.quickActionIcon}>🤖</Text>
                <Text style={styles.quickActionText}>Chế độ tự động</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickActionButton}>
                <Text style={styles.quickActionIcon}>💾</Text>
                <Text style={styles.quickActionText}>Chế độ tiết kiệm</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickActionButton}>
                <Text style={styles.quickActionIcon}>⏰</Text>
                <Text style={styles.quickActionText}>Tưới định thời</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quickActionButton}>
                <Text style={styles.quickActionIcon}>📊</Text>
                <Text style={styles.quickActionText}>Báo cáo</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
};



export default FarmManager;
