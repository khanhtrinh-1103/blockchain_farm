import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Alert,
  Dimensions,
  StatusBar,
} from 'react-native';

const { width } = Dimensions.get('window');
const API_BASE_URL = 'http://192.168.1.207:8000'; // Thay bằng địa chỉ backend của bạn

// API Service
class SensorService {
  static async getSensorData() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/sensor-data`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data; // { success: true, data: { soil_moisture, air_humidity, air_temp, light, rainfall } }
    } catch (error) {
      console.error('Lỗi khi lấy dữ liệu sensor:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  static async getSensorDataWithRetry(maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
      const result = await this.getSensorData();
      if (result.success) {
        return result;
      }
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    return {
      success: false,
      error: 'Không thể lấy dữ liệu sau nhiều lần thử',
    };
  }
}

const SensorDashboard = () => {
  const [sensorData, setSensorData] = useState({
    soil_moisture: 0,
    air_humidity: 0,
    air_temp: 0,
    light: 0,
    rainfall: 0,
  });
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Lấy dữ liệu sensor
  const fetchSensorData = async (isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    try {
      const result = await SensorService.getSensorDataWithRetry();
      console.log('Dữ liệu sensor:', result); // Debug
      if (result.success) {
        setSensorData(result.data);
        setLastUpdated(new Date());
      } else {
        Alert.alert('Lỗi', 'Không thể lấy dữ liệu sensor: ' + result.error);
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Có lỗi xảy ra khi lấy dữ liệu: ' + error.message);
    } finally {
      setLoading(false);
      if (isRefresh) setRefreshing(false);
    }
  };

  // Refresh data
  const onRefresh = () => {
    setRefreshing(true);
    fetchSensorData(true);
  };

  // Tự động cập nhật dữ liệu mỗi 30 giây
  useEffect(() => {
    fetchSensorData();
    const interval = setInterval(() => {
      fetchSensorData(true);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Component hiển thị từng sensor
  const SensorCard = ({ title, value, unit, icon, color }) => (
    <View style={[styles.sensorCard, { borderLeftColor: color }]}>
      <View style={styles.sensorHeader}>
        <Text style={styles.sensorIcon}>{icon}</Text>
        <Text style={styles.sensorTitle}>{title}</Text>
      </View>
      <Text style={[styles.sensorValue, { color }]}>
        {value}
        {unit}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2196F3" />
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Sensor Dashboard</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={() => fetchSensorData()}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.refreshButtonText}>🔄</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Last Updated */}
      {lastUpdated && (
        <Text style={styles.lastUpdated}>
          Cập nhật lần cuối: {lastUpdated.toLocaleTimeString('vi-VN')}
        </Text>
      )}

      {/* Sensor Data */}
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.sensorsContainer}>
          <SensorCard
            title="Độ ẩm đất"
            value={sensorData.soil_moisture.toFixed(1)}
            unit="%"
            icon="🌱"
            color="#4CAF50"
          />
          <SensorCard
            title="Độ ẩm không khí"
            value={sensorData.air_humidity.toFixed(1)}
            unit="%"
            icon="💧"
            color="#2196F3"
          />
          <SensorCard
            title="Nhiệt độ không khí"
            value={sensorData.air_temp.toFixed(1)}
            unit="°C"
            icon="🌡️"
            color="#FF5722"
          />
          <SensorCard
            title="Ánh sáng"
            value={sensorData.light.toFixed(0)}
            unit=" lux"
            icon="☀️"
            color="#FFC107"
          />
          <SensorCard
            title="Lượng mưa"
            value={sensorData.rainfall.toFixed(1)}
            unit=" mm"
            icon="🌧️"
            color="#607D8B"
          />
        </View>

        {/* Status Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Tình trạng tổng quan</Text>
          <View style={styles.summaryContent}>
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>Độ ẩm đất:</Text>
              <Text
                style={[
                  styles.statusValue,
                  { color: sensorData.soil_moisture > 30 ? '#4CAF50' : '#FF5722' },
                ]}
              >
                {sensorData.soil_moisture > 30 ? 'Tốt' : 'Cần tưới'}
              </Text>
            </View>
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>Nhiệt độ:</Text>
              <Text
                style={[
                  styles.statusValue,
                  {
                    color:
                      sensorData.air_temp >= 20 && sensorData.air_temp <= 30
                        ? '#4CAF50'
                        : '#FF5722',
                  },
                ]}
              >
                {sensorData.air_temp >= 20 && sensorData.air_temp <= 30
                  ? 'Lý tưởng'
                  : 'Cần điều chỉnh'}
              </Text>
            </View>
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>Ánh sáng:</Text>
              <Text
                style={[
                  styles.statusValue,
                  { color: sensorData.light > 1000 ? '#4CAF50' : '#FF5722' },
                ]}
              >
                {sensorData.light > 1000 ? 'Đủ sáng' : 'Thiếu sáng'}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  refreshButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 45,
    alignItems: 'center',
  },
  refreshButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  lastUpdated: {
    textAlign: 'center',
    color: '#666',
    fontSize: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  sensorsContainer: {
    padding: 15,
  },
  sensorCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    borderLeftWidth: 4,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  sensorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  sensorIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  sensorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  sensorValue: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  summaryCard: {
    backgroundColor: '#fff',
    margin: 15,
    marginTop: 0,
    borderRadius: 12,
    padding: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  summaryContent: {
    gap: 10,
  },
  statusItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  statusLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '600',
  },
});

export default SensorDashboard;