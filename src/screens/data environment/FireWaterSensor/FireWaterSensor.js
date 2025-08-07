import React, {useState, useEffect, useMemo} from 'react';
import {View, Text, ScrollView, Animated, TouchableOpacity} from 'react-native';
import CommonHeader from '../../../components/layout/header';
import styles from './Styles';

const FireWaterSensor = () => {
  const [fireLevel, setFireLevel] = useState(0);
  const [waterLevel, setWaterLevel] = useState(0);
  const [temperature, setTemperature] = useState(25);
  const [humidity, setHumidity] = useState(60);
  const [isConnected, setIsConnected] = useState(true);

  const fireAnimation = useMemo(() => new Animated.Value(0), []);
  const waterAnimation = useMemo(() => new Animated.Value(0), []);

  useEffect(() => {
    const interval = setInterval(() => {
      // Mô phỏng dữ liệu cảm biến thực tế
      const newFireLevel = Math.random() * 100;
      const newWaterLevel = Math.random() * 100;
      const newTemperature = 20 + Math.random() * 40;
      const newHumidity = 30 + Math.random() * 60;

      setFireLevel(newFireLevel);
      setWaterLevel(newWaterLevel);
      setTemperature(newTemperature);
      setHumidity(newHumidity);

      // Animation cho fire
      Animated.timing(fireAnimation, {
        toValue: newFireLevel,
        duration: 1000,
        useNativeDriver: false,
      }).start();

      // Animation cho water
      Animated.timing(waterAnimation, {
        toValue: newWaterLevel,
        duration: 1000,
        useNativeDriver: false,
      }).start();
    }, 2000);

    return () => clearInterval(interval);
  }, [
    fireAnimation,
    waterAnimation,
    setFireLevel,
    setWaterLevel,
    setTemperature,
    setHumidity,
  ]);
  const getFireStatus = () => {
    if (fireLevel > 70) {
      return {text: 'NGUY HIỂM', color: '#FF4444'};
    }
    if (fireLevel > 40) {
      return {text: 'CẢNH BÁO', color: '#FF8800'};
    }
    return {text: 'AN TOÀN', color: '#44AA44'};
  };

  const getWaterStatus = () => {
    if (waterLevel < 30) {
      return {text: 'THIẾU NƯỚC', color: '#FF4444'};
    }
    if (waterLevel < 60) {
      return {text: 'TRUNG BÌNH', color: '#FF8800'};
    }
    return {text: 'ĐỦ NƯỚC', color: '#44AA44'};
  };
  const fireStatus = getFireStatus();
  const waterStatus = getWaterStatus();
  const rightActions = [
    {
      icon: (
        <View
          style={[
            styles.connectionStatus,
            {backgroundColor: isConnected ? '#44AA44' : '#FF4444'},
          ]}>
          <Text style={styles.connectionText}>
            {isConnected ? 'KẾT NỐI' : 'MẤT KẾT NỐI'}
          </Text>
        </View>
      ),
      onPress: () => setIsConnected(!isConnected),
    },
  ];

  return (
    <ScrollView>
      <CommonHeader
        title="CẢM BIẾN LỬA & NƯỚC"
        rightActions={rightActions}
        showBackButton={true}
      />
      <View style={styles.container}>
        {/* Fire Sensor */}
        <View style={styles.sensorCard}>
          <View style={styles.sensorHeader}>
            <Text style={styles.sensorIcon}>🔥</Text>
            <Text style={styles.sensorTitle}>CẢM BIẾN LỬA</Text>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <Animated.View
                style={[
                  styles.progressFill,
                  styles.fireProgress,
                  {
                    width: fireAnimation.interpolate({
                      inputRange: [0, 100],
                      outputRange: ['0%', '100%'],
                    }),
                  },
                ]}
              />
            </View>
            <Text style={styles.progressText}>{fireLevel.toFixed(1)}%</Text>
          </View>

          <View
            style={[styles.statusBadge, {backgroundColor: fireStatus.color}]}>
            <Text style={styles.statusText}>{fireStatus.text}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Nhiệt độ:</Text>
            <Text style={styles.detailValue}>{temperature.toFixed(1)}°C</Text>
          </View>
        </View>

        {/* Water Sensor */}
        <View style={styles.sensorCard}>
          <View style={styles.sensorHeader}>
            <Text style={styles.sensorIcon}>💧</Text>
            <Text style={styles.sensorTitle}>CẢM BIẾN NƯỚC</Text>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <Animated.View
                style={[
                  styles.progressFill,
                  styles.waterProgress,
                  {
                    width: waterAnimation.interpolate({
                      inputRange: [0, 100],
                      outputRange: ['0%', '100%'],
                    }),
                  },
                ]}
              />
            </View>
            <Text style={styles.progressText}>{waterLevel.toFixed(1)}%</Text>
          </View>

          <View
            style={[styles.statusBadge, {backgroundColor: waterStatus.color}]}>
            <Text style={styles.statusText}>{waterStatus.text}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Độ ẩm:</Text>
            <Text style={styles.detailValue}>{humidity.toFixed(1)}%</Text>
          </View>
        </View>

        {/* Control Panel */}
        <View style={styles.controlPanel}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => setIsConnected(!isConnected)}>
            <Text style={styles.buttonText}>
              {isConnected ? 'NGẮT KẾT NỐI' : 'KẾT NỐI LẠI'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.controlButton, styles.resetButton]}>
            <Text style={styles.buttonText}>RESET CẢM BIẾN</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

export default FireWaterSensor;
