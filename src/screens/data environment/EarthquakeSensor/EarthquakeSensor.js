import React, {useState, useEffect, useMemo} from 'react';
import {View, Text, ScrollView, Animated, TouchableOpacity} from 'react-native';
import CommonHeader from '../../../components/layout/header';
import styles from './Styles'; // Assuming Styles.js is in the same directory

const EarthquakeSensor = () => {
  const [magnitude, setMagnitude] = useState(0);
  const [intensity, setIntensity] = useState(0);
  const [frequency, setFrequency] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [alertLevel, setAlertLevel] = useState(0);
  const shakeAnimation = useMemo(() => new Animated.Value(0), []);
  const pulseAnimation = useMemo(() => new Animated.Value(1), []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (isActive) {
        const newMagnitude = Math.random() * 7; // Thang Richter 0-7
        const newIntensity = Math.random() * 100;
        const newFrequency = 1 + Math.random() * 10; // Hz
        setMagnitude(newMagnitude);
        setIntensity(newIntensity);
        setFrequency(newFrequency);
        setLastUpdate(new Date());
        // Xác định mức cảnh báo
        if (newMagnitude > 5) {
          setAlertLevel(3); // Nguy hiểm
        } else if (newMagnitude > 3) {
          setAlertLevel(2); // Cảnh báo
        } else if (newMagnitude > 1) {
          setAlertLevel(1); // Nhẹ
        } else {
          setAlertLevel(0); // Bình thường
        }
        // Animation rung lắc
        if (newMagnitude > 2) {
          Animated.sequence([
            Animated.timing(shakeAnimation, {
              toValue: 10,
              duration: 100,
              useNativeDriver: true,
            }),
            Animated.timing(shakeAnimation, {
              toValue: -10,
              duration: 100,
              useNativeDriver: true,
            }),
            Animated.timing(shakeAnimation, {
              toValue: 0,
              duration: 100,
              useNativeDriver: true,
            }),
          ]).start();
        }
        // Animation pulse cho cảnh báo
        if (newMagnitude > 4) {
          Animated.loop(
            Animated.sequence([
              Animated.timing(pulseAnimation, {
                toValue: 1.2,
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
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive, shakeAnimation, pulseAnimation]);
  const getAlertInfo = () => {
    switch (alertLevel) {
      case 3:
        return {text: 'NGUY HIỂM', color: '#D32F2F', bgColor: '#FFEBEE'};
      case 2:
        return {text: 'CẢNH BÁO', color: '#F57C00', bgColor: '#FFF3E0'};
      case 1:
        return {text: 'NHẸ', color: '#FBC02D', bgColor: '#FFFDE7'};
      default:
        return {text: 'BÌNH THƯỜNG', color: '#388E3C', bgColor: '#E8F5E8'};
    }
  };

  const getMagnitudeDescription = () => {
    if (magnitude < 2) {return 'Không cảm nhận';}
    if (magnitude < 3) {return 'Cảm nhận nhẹ';}
    if (magnitude < 4) {return 'Cảm nhận rõ';}
    if (magnitude < 5) {return 'Rung lắc mạnh';}
    if (magnitude < 6) {return 'Gây thiệt hại';}
    return 'Rất nguy hiểm';
  };

  const alertInfo = getAlertInfo();

  // Định nghĩa hành động cho trạng thái hoạt động
  const rightActions = [
    {
      icon: (
        <View
          style={[
            styles.statusIndicator,
            {backgroundColor: isActive ? '#4CAF50' : '#F44336'},
          ]}>
          <Text style={styles.statusText}>
            {isActive ? 'HOẠT ĐỘNG' : 'TẠM DỪNG'}
          </Text>
        </View>
      ),
      onPress: () => setIsActive(!isActive),
    },
  ];

  return (
    <View style={styles.container}>
      <CommonHeader
        title="Cam biến động đất"
        rightActions={rightActions}
        showBackButton={true}
      />
      <ScrollView style={styles.scrollContent}>
        {/* Alert Card */}
        <Animated.View
          style={[
            styles.alertCard,
            {backgroundColor: alertInfo.bgColor},
            {transform: [{scale: alertLevel > 2 ? pulseAnimation : 1}]},
          ]}>
          <Text style={styles.alertIcon}>⚠️</Text>
          <Text style={[styles.alertText, {color: alertInfo.color}]}>
            {alertInfo.text}
          </Text>
        </Animated.View>

        {/* Magnitude Display */}
        <View style={styles.magnitudeCard}>
          <Text style={styles.magnitudeLabel}>CƯỜNG ĐỘ (RICHTER)</Text>
          <Text style={styles.magnitudeValue}>{magnitude.toFixed(2)}</Text>
          <Text style={styles.magnitudeDescription}>
            {getMagnitudeDescription()}
          </Text>
          <View style={styles.magnitudeScale}>
            {[1, 2, 3, 4, 5, 6, 7].map(level => (
              <View
                key={level}
                style={[
                  styles.scaleBar,
                  {
                    backgroundColor:
                      magnitude >= level
                        ? level <= 2
                          ? '#4CAF50'
                          : level <= 4
                          ? '#FF9800'
                          : '#F44336'
                        : '#E0E0E0',
                    height: level * 8,
                  },
                ]}
              />
            ))}
          </View>
        </View>

        {/* Sensor Data */}
        <View style={styles.dataGrid}>
          <View style={styles.dataCard}>
            <Text style={styles.dataIcon}>📊</Text>
            <Text style={styles.dataLabel}>Cường độ rung</Text>
            <Text style={styles.dataValue}>{intensity.toFixed(1)}%</Text>
          </View>
          <View style={styles.dataCard}>
            <Text style={styles.dataIcon}>🌊</Text>
            <Text style={styles.dataLabel}>Tần số</Text>
            <Text style={styles.dataValue}>{frequency.toFixed(1)} Hz</Text>
          </View>
        </View>

        {/* Waveform Visualization */}
        <View style={styles.waveformCard}>
          <Text style={styles.waveformTitle}>BIỂU ĐỒ SÓNG RUNG</Text>
          <View style={styles.waveform}>
            {Array.from({length: 50}, (_, i) => {
              const height =
                Math.sin(i * 0.3 + Date.now() * 0.01) * magnitude * 2 + 20;
              return (
                <View
                  key={i}
                  style={[
                    styles.waveBar,
                    {
                      height: Math.max(2, height),
                      backgroundColor: magnitude > 3 ? '#F44336' : '#2196F3',
                    },
                  ]}
                />
              );
            })}
          </View>
        </View>

        {/* Last Update */}
        <View style={styles.updateCard}>
          <Text style={styles.updateLabel}>Cập nhật lần cuối:</Text>
          <Text style={styles.updateTime}>
            {lastUpdate.toLocaleTimeString('vi-VN')}
          </Text>
        </View>

        {/* Control Panel */}
        <View style={styles.controlPanel}>
          <TouchableOpacity
            style={[
              styles.controlButton,
              {backgroundColor: isActive ? '#F44336' : '#4CAF50'},
            ]}
            onPress={() => setIsActive(!isActive)}>
            <Text style={styles.buttonText}>
              {isActive ? 'TẠM DỪNG' : 'KHỞI ĐỘNG'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.controlButton, styles.calibrateButton]}>
            <Text style={styles.buttonText}>HIỆU CHỈNH</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default EarthquakeSensor;
