import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  Animated,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import CommonHeader from '../../../components/layout/header';
import { Colors } from '../../../constants/themes';

const { width, height } = Dimensions.get('window');

const SoilPHSensor = () => {
  const [phValue, setPhValue] = useState(7.0);
  const [soilMoisture, setSoilMoisture] = useState(0);
  const [temperature, setTemperature] = useState(25);
  const [conductivity, setConductivity] = useState(0);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [lastCalibration, setLastCalibration] = useState(new Date());
  const [isConnected, setIsConnected] = useState(true);

  // Sử dụng useMemo để tạo Animated.Value một lần
  const phAnimation = useMemo(() => new Animated.Value(7), []);
  const colorAnimation = useMemo(() => new Animated.Value(0), []);
  const pulseAnimation = useMemo(() => new Animated.Value(1), []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!isCalibrating && isConnected) {
        const newPhValue = 4 + Math.random() * 6;
        const newMoisture = 20 + Math.random() * 60;
        const newTemperature = 15 + Math.random() * 20;
        const newConductivity = 0.5 + Math.random() * 2;

        setPhValue(newPhValue);
        setSoilMoisture(newMoisture);
        setTemperature(newTemperature);
        setConductivity(newConductivity);

        Animated.timing(phAnimation, {
          toValue: newPhValue,
          duration: 1500,
          useNativeDriver: false,
        }).start();

        Animated.timing(colorAnimation, {
          toValue: newPhValue,
          duration: 1500,
          useNativeDriver: false,
        }).start();
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isCalibrating, isConnected, phAnimation, colorAnimation, setPhValue, setSoilMoisture, setTemperature, setConductivity]);

  useEffect(() => {
    if (isCalibrating) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnimation, {
            toValue: 1.1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnimation, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    }
  }, [isCalibrating, pulseAnimation]);

  const getPhStatus = () => {
    if (phValue < 5.5) {
      return {
        text: 'CHUA',
        color: '#F44336',
        recommendation: 'Cần bổ sung vôi để tăng pH',
        plantSuitable: 'Thích hợp: Blueberry, Azalea',
      };
    }
    if (phValue < 6.5) {
      return {
        text: 'HƠI CHUA',
        color: '#FF9800',
        recommendation: 'Có thể trồng cây ưa chua',
        plantSuitable: 'Thích hợp: Khoai tây, Cà rốt',
      };
    }
    if (phValue < 7.5) {
      return {
        text: 'TRUNG TÍNH',
        color: '#4CAF50',
        recommendation: 'Thích hợp cho hầu hết cây trồng',
        plantSuitable: 'Thích hợp: Rau xanh, Cà chua',
      };
    }
    if (phValue < 8.5) {
      return {
        text: 'HƠI KIỀM',
        color: '#FF9800',
        recommendation: 'Cần bổ sung chất hữu cơ',
        plantSuitable: 'Thích hợp: Bắp cải, Cải bó xôi',
      };
    }
    return {
      text: 'KIỀM',
      color: '#F44336',
      recommendation: 'Cần cải tạo đất bằng lưu huỳnh',
      plantSuitable: 'Khó trồng hầu hết cây',
    };
  };

  const getPhColor = () => {
    const interpolatedColor = colorAnimation.interpolate({
      inputRange: [4, 5.5, 7, 8.5, 10],
      outputRange: ['#F44336', '#FF9800', '#4CAF50', '#FF9800', '#F44336'],
    });
    return interpolatedColor;
  };

  const getMoistureStatus = () => {
    if (soilMoisture < 30) {
      return { text: 'KHÔ', color: '#F44336' };
    }
    if (soilMoisture < 60) {
      return { text: 'TRUNG BÌNH', color: '#FF9800' };
    }
    return { text: 'ẨM', color: '#4CAF50' };
  };

  const getConductivityStatus = () => {
    if (conductivity < 1.0) {
      return { text: 'THẤP', color: '#4CAF50' };
    }
    if (conductivity < 2.0) {
      return { text: 'TRUNG BÌNH', color: '#FF9800' };
    }
    return { text: 'CAO', color: '#F44336' };
  };

  const phStatus = getPhStatus();
  const moistureStatus = getMoistureStatus();
  const conductivityStatus = getConductivityStatus();

  const calibrate = () => {
    setIsCalibrating(true);
    setTimeout(() => {
      setIsCalibrating(false);
      setLastCalibration(new Date());
    }, 3000);
  };

  const rightActions = [
    {
      label: isCalibrating
        ? 'ĐANG HIỆU CHỈNH'
        : isConnected
        ? 'KẾT NỐI'
        : 'MẤT KẾT NỐI',
      style: [
        styles.statusBadge,
        {
          backgroundColor: isCalibrating
            ? '#FF9800'
            : isConnected
            ? '#4CAF50'
            : '#F44336',
        },
      ],
      onPress: () => {},
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <CommonHeader
        title="CẢM BIẾN pH ĐẤT"
        rightActions={rightActions}
        showLogo={false}
        showBackButton={true}
        titleStyle={{ fontSize: 24 }}
      />

      <ScrollView style={styles.content}>
        <Animated.View
          style={[
            styles.phMainCard,
            { transform: [{ scale: isCalibrating ? pulseAnimation : 1 }] },
          ]}>
          <Text style={styles.phLabel}>GIÁ TRỊ pH</Text>
          <Animated.Text style={[styles.phValue, { color: getPhColor() }]}>
            {phValue.toFixed(2)}
          </Animated.Text>

          <View
            style={[styles.phStatusBadge, { backgroundColor: phStatus.color }]}>
            <Text style={styles.phStatusText}>{phStatus.text}</Text>
          </View>

          <View style={styles.phScale}>
            <View style={styles.scaleLabels}>
              <Text style={styles.scaleLabel}>CHUA</Text>
              <Text style={styles.scaleLabel}>TRUNG TÍNH</Text>
              <Text style={styles.scaleLabel}>KIỀM</Text>
            </View>

            <View style={styles.scaleBar}>
              <View style={[styles.scaleGradient, styles.acidSection]} />
              <View style={[styles.scaleGradient, styles.neutralSection]} />
              <View style={[styles.scaleGradient, styles.alkalineSection]} />

              <Animated.View
                style={[
                  styles.scaleIndicator,
                  {
                    left: phAnimation.interpolate({
                      inputRange: [0, 14],
                      outputRange: ['0%', '100%'],
                    }),
                  },
                ]}
              />
            </View>

            <View style={styles.scaleNumbers}>
              {[0, 2, 4, 6, 8, 10, 12, 14].map(num => (
                <Text key={num} style={styles.scaleNumber}>
                  {num}
                </Text>
              ))}
            </View>
          </View>
        </Animated.View>

        <View style={styles.dataGrid}>
          <View style={styles.dataCard}>
            <Text style={styles.dataIcon}>💧</Text>
            <Text style={styles.dataLabel}>Độ ẩm đất</Text>
            <Text style={styles.dataValue}>{soilMoisture.toFixed(1)}%</Text>
            <View
              style={[
                styles.miniStatusBadge,
                { backgroundColor: moistureStatus.color },
              ]}>
              <Text style={styles.miniStatusText}>{moistureStatus.text}</Text>
            </View>
          </View>

          <View style={styles.dataCard}>
            <Text style={styles.dataIcon}>🌡️</Text>
            <Text style={styles.dataLabel}>Nhiệt độ</Text>
            <Text style={styles.dataValue}>{temperature.toFixed(1)}°C</Text>
            <View
              style={[styles.miniStatusBadge, { backgroundColor: '#2196F3' }]}>
              <Text style={styles.miniStatusText}>BÌNH THƯỜNG</Text>
            </View>
          </View>
        </View>

        <View style={styles.conductivityCard}>
          <View style={styles.conductivityHeader}>
            <Text style={styles.conductivityIcon}>⚡</Text>
            <Text style={styles.conductivityTitle}>Độ dẫn điện</Text>
          </View>

          <Text style={styles.conductivityValue}>
            {conductivity.toFixed(2)} mS/cm
          </Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: conductivityStatus.color },
            ]}>
            <Text style={styles.statusText}>{conductivityStatus.text}</Text>
          </View>

          <View style={styles.conductivityBar}>
            <View
              style={[
                styles.conductivityFill,
                { width: `${Math.min((conductivity / 3) * 100, 100)}%` },
              ]}
            />
          </View>
        </View>

        <View style={styles.recommendationCard}>
          <Text style={styles.recommendationTitle}>🌱 KHUYẾN NGHỊ</Text>
          <Text style={styles.recommendationText}>
            {phStatus.recommendation}
          </Text>
          <Text style={styles.plantSuitableText}>{phStatus.plantSuitable}</Text>
        </View>

        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>BIỂU ĐỒ pH THEO THỜI GIAN</Text>
          <View style={styles.chart}>
            {Array.from({ length: 20 }, (_, i) => {
              const value = 4 + Math.random() * 6;
              const height = (value / 14) * 100;
              const color =
                value < 5.5 ? '#F44336' : value < 7.5 ? '#4CAF50' : '#FF9800';
              return (
                <View
                  key={i}
                  style={[
                    styles.chartBar,
                    {
                      height: `${height}%`,
                      backgroundColor: color,
                    },
                  ]}
                />
              );
            })}
          </View>
          <View style={styles.chartLabels}>
            <Text style={styles.chartLabel}>20 phút trước</Text>
            <Text style={styles.chartLabel}>Hiện tại</Text>
          </View>
        </View>

        <View style={styles.calibrationCard}>
          <Text style={styles.calibrationTitle}>THÔNG TIN HIỆU CHỈNH</Text>
          <View style={styles.calibrationRow}>
            <Text style={styles.calibrationLabel}>Lần cuối:</Text>
            <Text style={styles.calibrationValue}>
              {lastCalibration.toLocaleString('vi-VN')}
            </Text>
          </View>
          <View style={styles.calibrationRow}>
            <Text style={styles.calibrationLabel}>Trạng thái:</Text>
            <Text style={[styles.calibrationValue, { color: '#4CAF50' }]}>
              Chính xác
            </Text>
          </View>
        </View>

        <View style={styles.controlPanel}>
          <TouchableOpacity
            style={[
              styles.controlButton,
              { backgroundColor: isCalibrating ? '#9E9E9E' : '#FF9800' },
            ]}
            onPress={calibrate}
            disabled={isCalibrating}>
            <Text style={styles.buttonText}>
              {isCalibrating ? 'ĐANG HIỆU CHỈNH...' : 'HIỆU CHỈNH'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.controlButton,
              { backgroundColor: isConnected ? '#F44336' : '#4CAF50' },
            ]}
            onPress={() => setIsConnected(!isConnected)}>
            <Text style={styles.buttonText}>
              {isConnected ? 'NGẮT KẾT NỐI' : 'KẾT NỐI LẠI'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    backgroundColor: Colors.background,
    marginTop: 49,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  phMainCard: {
    backgroundColor: 'white',
    margin: 15,
    padding: 25,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  phLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
    fontWeight: '600',
  },
  phValue: {
    fontSize: 72,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  phStatusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 25,
  },
  phStatusText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  phScale: {
    width: '100%',
    marginTop: 10,
  },
  scaleLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  scaleLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  scaleBar: {
    height: 12,
    borderRadius: 6,
    flexDirection: 'row',
    overflow: 'hidden',
    position: 'relative',
  },
  scaleGradient: {
    flex: 1,
    height: '100%',
  },
  acidSection: {
    backgroundColor: '#F44336',
  },
  neutralSection: {
    backgroundColor: '#4CAF50',
  },
  alkalineSection: {
    backgroundColor: '#FF9800',
  },
  scaleIndicator: {
    position: 'absolute',
    top: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#333',
    borderWidth: 3,
    borderColor: 'white',
  },
  scaleNumbers: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  scaleNumber: {
    fontSize: 10,
    color: '#999',
  },
  dataGrid: {
    flexDirection: 'row',
    margin: 15,
    gap: 10,
  },
  dataCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dataIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  dataLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
    textAlign: 'center',
  },
  dataValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  miniStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  miniStatusText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 10,
  },
  conductivityCard: {
    backgroundColor: 'white',
    margin: 15,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  conductivityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  conductivityIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  conductivityTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  conductivityValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  conductivityBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    marginTop: 15,
  },
  conductivityFill: {
    height: '100%',
    backgroundColor: '#2196F3',
    borderRadius: 4,
  },
  recommendationCard: {
    backgroundColor: 'white',
    margin: 15,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recommendationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  recommendationText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 8,
  },
  plantSuitableText: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
  },
  chartCard: {
    backgroundColor: 'white',
    margin: 15,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 100,
    marginBottom: 10,
  },
  chartBar: {
    width: 12,
    borderRadius: 2,
    minHeight: 4,
  },
  chartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  chartLabel: {
    fontSize: 12,
    color: '#666',
  },
  calibrationCard: {
    backgroundColor: 'white',
    margin: 15,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  calibrationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  calibrationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  calibrationLabel: {
    fontSize: 14,
    color: '#666',
  },
  calibrationValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  controlPanel: {
    padding: 15,
  },
  controlButton: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default SoilPHSensor;
