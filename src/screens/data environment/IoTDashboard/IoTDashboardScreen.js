import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import {io} from 'socket.io-client';
import CommonHeader from '../../../components/layout/header';
import styles from './Styles';

const SOCKET_URL = 'https://iot-zz0v.onrender.com/api/';

// Định nghĩa SensorCard bên ngoài IoTDashboardScreen
const SensorCard = ({title, value, unit, color, status, icon, progress}) => (
  <View style={[styles.sensorCard, {borderLeftColor: color}]}>
    <View style={styles.cardHeader}>
      <Text style={styles.cardIcon}>{icon}</Text>
      <Text style={styles.cardTitle}>{title}</Text>
    </View>
    <View style={styles.cardContent}>
      <Text style={[styles.cardValue, {color}]}>
        {value}
        {unit}
      </Text>
      <Text style={[styles.cardStatus, {color}]}>{status}</Text>
    </View>
    {progress && (
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.min(progress, 100)}%`,
              backgroundColor: color,
            },
          ]}
        />
      </View>
    )}
  </View>
);

// Định nghĩa LiveDataHeader bên ngoài IoTDashboardScreen
const LiveDataHeader = ({
  latestData,
  getMoistureColor,
  getTemperatureColor,
  getLightColor,
}) => {
  if (!latestData) {
    return null;
  }

  return (
    <View style={styles.liveDataContainer}>
      <Text style={styles.liveDataTitle}>📊 Dữ liệu trực tiếp</Text>
      <View style={styles.liveDataGrid}>
        <View style={styles.liveDataItem}>
          <Text style={styles.liveDataLabel}>Đất</Text>
          <Text
            style={[
              styles.liveDataValue,
              {color: getMoistureColor(latestData.moistureSoil || 0)},
            ]}>
            {latestData.moistureSoil || 0}%
          </Text>
        </View>
        <View style={styles.liveDataItem}>
          <Text style={styles.liveDataLabel}>Không khí</Text>
          <Text
            style={[
              styles.liveDataValue,
              {color: getMoistureColor(latestData.moistureAir || 0)},
            ]}>
            {latestData.moistureAir || 0}%
          </Text>
        </View>
        <View style={styles.liveDataItem}>
          <Text style={styles.liveDataLabel}>Nhiệt độ</Text>
          <Text
            style={[
              styles.liveDataValue,
              {color: getTemperatureColor(latestData.temperature || 0)},
            ]}>
            {latestData.temperature || 0}°C
          </Text>
        </View>
        <View style={styles.liveDataItem}>
          <Text style={styles.liveDataLabel}>Ánh sáng</Text>
          <Text
            style={[
              styles.liveDataValue,
              {color: getLightColor(latestData.light || 0)},
            ]}>
            {latestData.light || 0}
          </Text>
        </View>
      </View>
    </View>
  );
};

const IoTDashboardScreen = () => {
  const [sensorData, setSensorData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [socket, setSocket] = useState(null);
  const [latestData, setLatestData] = useState(null);

  useEffect(() => {
    const socketInstance = io(SOCKET_URL, {
      transports: ['websocket'],
    });

    socketInstance.on('connect', () => {
      console.log('Đã kết nối tới Socket.IO server');
      setSocket(socketInstance);
      setLoading(false);
    });

    socketInstance.on('sensor-data', data => {
      if (data) {
        const newData = {
          _id: Date.now().toString(),
          ...data,
          createdAt: new Date().toISOString(),
        };
        setSensorData([newData]);
        setLatestData(newData);
      }
    });

    socketInstance.on('disconnect', () => {
      console.log('Socket ngắt kết nối');
      setSocket(null);
    });

    socketInstance.on('connect_error', err => {
      console.error('Lỗi kết nối socket:', err);
      Alert.alert('Lỗi', 'Không thể kết nối tới server WebSocket');
      setLoading(false);
    });

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    setSensorData([]);
    if (socket) {
      socket.emit('request-latest-data');
    }
    setRefreshing(false);
  };

  const formatDate = dateString => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getMoistureColor = moisture => {
    if (moisture < 20) {
      return '#FF6B6B';
    }
    if (moisture < 40) {
      return '#FFA500';
    }
    if (moisture < 60) {
      return '#FFD700';
    }
    if (moisture < 80) {
      return '#90EE90';
    }
    return '#4169E1';
  };

  const getMoistureStatus = moisture => {
    if (moisture < 20) {
      return 'Khô';
    }
    if (moisture < 40) {
      return 'Hơi khô';
    }
    if (moisture < 60) {
      return 'Bình thường';
    }
    if (moisture < 80) {
      return 'Ẩm';
    }
    return 'Rất ẩm';
  };

  const getTemperatureColor = temp => {
    if (temp < 15) {
      return '#4169E1';
    }
    if (temp < 25) {
      return '#90EE90';
    }
    if (temp < 35) {
      return '#FFD700';
    }
    return '#FF6B6B';
  };

  const getTemperatureStatus = temp => {
    if (temp < 15) {return 'Lạnh';}
    if (temp < 25) {return 'Mát';}
    if (temp < 35) {return 'Ấm';}
    return 'Nóng';
  };

  const getLightColor = light => {
    if (light < 200) {return '#4B0082';}
    if (light < 500) {return '#8A2BE2';}
    if (light < 800) {return '#FFD700';}
    return '#FF8C00';
  };

  const getLightStatus = light => {
    if (light < 200) {return 'Tối';}
    if (light < 500) {return 'Yếu';}
    if (light < 800) {return 'Trung bình';}
    return 'Sáng';
  };

  const renderSensorItem = ({item}) => (
    <View style={styles.itemContainer}>
      <View style={styles.itemHeader}>
        <Text style={styles.itemTitle}>Dữ liệu cảm biến</Text>
        <Text style={styles.itemDate}>{formatDate(item.createdAt)}</Text>
      </View>

      <View style={styles.sensorsGrid}>
        <SensorCard
          title="Độ ẩm đất"
          value={item.moistureSoil || 0}
          unit="%"
          color={getMoistureColor(item.moistureSoil || 0)}
          status={getMoistureStatus(item.moistureSoil || 0)}
          icon="🌱"
          progress={item.moistureSoil || 0}
        />
        <SensorCard
          title="Độ ẩm không khí"
          value={item.moistureAir || 0}
          unit="%"
          color={getMoistureColor(item.moistureAir || 0)}
          status={getMoistureStatus(item.moistureAir || 0)}
          icon="💨"
          progress={item.moistureAir || 0}
        />
        <SensorCard
          title="Nhiệt độ"
          value={item.temperature || 0}
          unit="°C"
          color={getTemperatureColor(item.temperature || 0)}
          status={getTemperatureStatus(item.temperature || 0)}
          icon="🌡️"
          progress={Math.min((item.temperature || 0) * 2, 100)}
        />
        <SensorCard
          title="Ánh sáng"
          value={item.light || 0}
          unit=" lux"
          color={getLightColor(item.light || 0)}
          status={getLightStatus(item.light || 0)}
          icon="☀️"
          progress={Math.min((item.light || 0) / 10, 100)}
        />
      </View>
    </View>
  );

  const rightActions = [
    {
      icon: (
        <View style={styles.statusIndicator}>
          <View
            style={[
              styles.statusDot,
              {backgroundColor: socket ? '#4CAF50' : '#FF6B6B'},
            ]}
          />
          <Text style={styles.statusText}>
            {socket ? 'Đang kết nối' : 'Mất kết nối'}
          </Text>
        </View>
      ),
      style: {paddingHorizontal: 12, paddingVertical: 6},
      onPress: () => {},
    },
  ];

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <CommonHeader
          title="🌿 IoT Dashboard"
          subtitle="Giám sát môi trường thông minh"
          rightActions={rightActions}
          showLogo={false}
          showBackButton={true}
          titleStyle={{fontSize: 28, fontWeight: 'bold', color: 'white'}}
          subtitleStyle={{
            fontSize: 16,
            color: 'white',
            opacity: 0.9,
            marginTop: 5,
          }}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <CommonHeader
        title="🌿 IoT Dashboard"
        subtitle="Giám sát môi trường thông minh"
        rightActions={rightActions}
        showLogo={false}
        showBackButton={true}
        titleStyle={{fontSize: 28, fontWeight: 'bold', color: 'white'}}
        subtitleStyle={{
          fontSize: 16,
          color: 'white',
          opacity: 0.9,
          marginTop: 5,
        }}
      />
      <FlatList
        data={sensorData}
        renderItem={renderSensorItem}
        keyExtractor={item => item._id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#4CAF50']}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        ListHeaderComponent={
          <LiveDataHeader
            latestData={latestData}
            getMoistureColor={getMoistureColor}
            getTemperatureColor={getTemperatureColor}
            getLightColor={getLightColor}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>📡 Chưa có dữ liệu cảm biến</Text>
            <Text style={styles.emptySubtext}>Kéo xuống để làm mới</Text>
          </View>
        }
      />
      <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
        <Text style={styles.refreshButtonText}>🔄 Làm mới</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default IoTDashboardScreen;
