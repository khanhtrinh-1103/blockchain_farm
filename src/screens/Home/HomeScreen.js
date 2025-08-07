import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  BellIcon,
  FourIcon,
  MeterIcon,
} from '../../assets/icons/Icons';
import Images from '../../assets/images/Images';
import { getRefreshToken, getToken, logout } from '../../utils/auth';
import SmartHomeScreen from './HomeSmart';
import { storage } from '../../utils/storage';
import { ChatBotModal, FloatingChatButton } from '../../components/ChatBot';
import CommonHeader from '../../components/layout/header';
import styles from './styles';

const HomeScreen = () => {
  const navigation = useNavigation();


  const rightActions = [
    {
      icon: <BellIcon name="notifications-outline" size={24} color="white" />,
      onPress: () => console.log('Nhấn thông báo'),
      style: styles.notificationIcon,
    },
    {
      icon: <Image source={Images.common.avt} style={styles.profileImage} />,
      onPress: () => console.log('Nhấn hồ sơ'),
      style: styles.profileContainer,
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <CommonHeader rightActions={rightActions} showLogo={true} />
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.dashboardCard}>
          <View style={styles.statsGrid}>
            <View style={{ flexDirection: 'column', flex: 1 }}>
              <View style={styles.statsRow}>
                <View style={[styles.statCard, styles.dayUnitsCard]}>
                  <Text style={styles.statNumber}>54</Text>
                  <Text style={styles.statLabel}>Day units</Text>
                </View>

                <View style={[styles.statCard, styles.monthlyUnitsCard]}>
                  <Text style={styles.statNumber}>446</Text>
                  <Text style={styles.statLabel}>Monthly Units</Text>
                </View>
              </View>

              {/* Row 2 */}
              <View style={styles.statsRow}>
                {/* Usage Meter */}
                <View style={[styles.statCard, styles.usageMeterCard]}>
                  <View style={styles.meterIcon}>
                    <MeterIcon width={40} height={40} fill="white" />
                  </View>
                  <Text style={styles.statLabel}>Usage Meter</Text>
                </View>

                {/* Pay */}
                <View style={[styles.statCard, styles.payCard]}>
                  <Text style={styles.statNumber}>2642</Text>
                  <Text style={styles.statLabel}>Pay</Text>
                </View>
              </View>
            </View>

            {/* Row 3 */}
            <View style={{ justifyContent: 'space-between' }}>
              {/* Options Menu */}
              <View style={styles.optionsMenu}>
                <FourIcon />
              </View>
              {/* Weather Info */}
              <View style={styles.weatherInfo}>
                <View style={styles.weatherItem}>
                  <View style={styles.weatherIcon}>
                    <Image
                      source={Images.common.cloud}
                      style={styles.cloudIcon}
                    />
                  </View>
                  <Text style={styles.weatherTemp}>25° C</Text>
                </View>
                <View style={styles.weatherItem}>
                  <View style={styles.weatherIcon}>
                    <Image
                      source={Images.common.cloud}
                      style={styles.cloudIcon}
                    />
                  </View>
                  <Text style={styles.weatherTemp}>18° C</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Sensor Navigation Section */}
        <View style={styles.sensorSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Sensor Monitoring</Text>
            <View style={styles.sectionSubtitle}>
              <Text style={styles.sectionSubtitleText}>
                Real-time monitoring
              </Text>
              <View style={styles.liveDot} />
            </View>
          </View>

          <View style={styles.sensorGrid}>
            {/* Earthquake Sensor */}
            <TouchableOpacity
              style={[styles.sensorCard, styles.earthquakeSensorCard]}
              onPress={() =>
                navigation.navigate('NoBottontabNavigator', {
                  screen: 'EarthquakeSensor',
                })
              }
              activeOpacity={0.8}
            >
              <View style={styles.sensorCardHeader}>
                <View style={styles.sensorIconContainer}>
                  <Text style={styles.sensorIcon}>🌍</Text>
                </View>
                <View style={styles.sensorStatus}>
                  <View
                    style={[styles.statusDot, { backgroundColor: '#4CAF50' }]}
                  />
                  <Text style={styles.statusText}>Active</Text>
                </View>
              </View>
              <View style={styles.sensorCardContent}>
                <Text style={styles.sensorTitle}>Earthquake</Text>
                <Text style={styles.sensorSubtitle}>
                  Seismic Activity Monitor
                </Text>
                <View style={styles.sensorMetrics}>
                  <Text style={styles.metricValue}>0.2</Text>
                  <Text style={styles.metricUnit}>magnitude</Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* Fire Water Sensor */}
            <TouchableOpacity
              style={[styles.sensorCard, styles.fireWaterSensorCard]}
              onPress={() =>
                navigation.navigate('NoBottontabNavigator', {
                  screen: 'FireWaterSensor',
                })
              }
              activeOpacity={0.8}
            >
              <View style={styles.sensorCardHeader}>
                <View style={styles.sensorIconContainer}>
                  <Text style={styles.sensorIcon}>🔥</Text>
                </View>
                <View style={styles.sensorStatus}>
                  <View
                    style={[styles.statusDot, { backgroundColor: '#FF9800' }]}
                  />
                  <Text style={styles.statusText}>Monitoring</Text>
                </View>
              </View>
              <View style={styles.sensorCardContent}>
                <Text style={styles.sensorTitle}>Fire & Water</Text>
                <Text style={styles.sensorSubtitle}>
                  Safety Detection System
                </Text>
                <View style={styles.sensorMetrics}>
                  <Text style={styles.metricValue}>Safe</Text>
                  <Text style={styles.metricUnit}>status</Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* Farm Manager */}
            <TouchableOpacity
              style={[styles.sensorCard, styles.farmManagerCard]}
              onPress={() =>
                navigation.navigate('NoBottontabNavigator', {
                  screen: 'FarmManager',
                })
              }
              activeOpacity={0.8}
            >
              <View style={styles.sensorCardHeader}>
                <View style={styles.sensorIconContainer}>
                  <Text style={styles.sensorIcon}>🌾</Text>
                </View>
                <View style={styles.sensorStatus}>
                  <View
                    style={[styles.statusDot, { backgroundColor: '#8BC34A' }]}
                  />
                  <Text style={styles.statusText}>Optimal</Text>
                </View>
              </View>
              <View style={styles.sensorCardContent}>
                <Text style={styles.sensorTitle}>Farm Manager</Text>
                <Text style={styles.sensorSubtitle}>
                  Crop Management System
                </Text>
                <View style={styles.sensorMetrics}>
                  <Text style={styles.metricValue}>12</Text>
                  <Text style={styles.metricUnit}>fields</Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* Soil pH Sensor */}
            <TouchableOpacity
              style={[styles.sensorCard, styles.soilPHSensorCard]}
              onPress={() =>
                navigation.navigate('NoBottontabNavigator', {
                  screen: 'SoilPHSensor',
                })
              }
              activeOpacity={0.8}
            >
              <View style={styles.sensorCardHeader}>
                <View style={styles.sensorIconContainer}>
                  <Text style={styles.sensorIcon}>🌱</Text>
                </View>
                <View style={styles.sensorStatus}>
                  <View
                    style={[styles.statusDot, { backgroundColor: '#4CAF50' }]}
                  />
                  <Text style={styles.statusText}>Active</Text>
                </View>
              </View>
              <View style={styles.sensorCardContent}>
                <Text style={styles.sensorTitle}>Soil pH</Text>
                <Text style={styles.sensorSubtitle}>Soil Quality Monitor</Text>
                <View style={styles.sensorMetrics}>
                  <Text style={styles.metricValue}>6.8</Text>
                  <Text style={styles.metricUnit}>pH level</Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* Sensor Dashboard */}
            <TouchableOpacity
              style={[styles.sensorCard, styles.dashboardSensorCard]}
              onPress={() =>
                navigation.navigate('NoBottontabNavigator', {
                  screen: 'SensorDashboard',
                })
              }
              activeOpacity={0.8}
            >
              <View style={styles.sensorCardHeader}>
                <View style={styles.sensorIconContainer}>
                  <Text style={styles.sensorIcon}>📊</Text>
                </View>
                <View style={styles.sensorStatus}>
                  <View
                    style={[styles.statusDot, { backgroundColor: '#2196F3' }]}
                  />
                  <Text style={styles.statusText}>Online</Text>
                </View>
              </View>
              <View style={styles.sensorCardContent}>
                <Text style={styles.sensorTitle}>Dashboard</Text>
                <Text style={styles.sensorSubtitle}>Analytics Overview</Text>
                <View style={styles.sensorMetrics}>
                  <Text style={styles.metricValue}>5</Text>
                  <Text style={styles.metricUnit}>sensors</Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* Fire Water Sensor */}
            <TouchableOpacity
              style={[styles.sensorCard, styles.fireWaterSensorCard]}
              onPress={() =>
                navigation.navigate('NoBottontabNavigator', {
                  screen: 'IoTDashboard',
                })
              }
              activeOpacity={0.8}
            >
              <View style={styles.sensorCardHeader}>
                <View style={styles.sensorIconContainer}>
                  <Text style={styles.sensorIcon}>🔥</Text>
                </View>
                <View style={styles.sensorStatus}>
                  <View
                    style={[styles.statusDot, { backgroundColor: '#FF9800' }]}
                  />
                  <Text style={styles.statusText}>Monitoring</Text>
                </View>
              </View>
              <View style={styles.sensorCardContent}>
                <Text style={styles.sensorTitle}>Fire & Water</Text>
                <Text style={styles.sensorSubtitle}>
                  Safety Detection System
                </Text>
                <View style={styles.sensorMetrics}>
                  <Text style={styles.metricValue}>Safe</Text>
                  <Text style={styles.metricUnit}>status</Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* Sensor Dashboard (Duplicate) */}
            <TouchableOpacity
              style={[styles.sensorCard, styles.soilPHSensorCard]}
              onPress={() =>
                navigation.navigate('NoBottontabNavigator', {
                  screen: 'SensorDashboard',
                })
              }
              activeOpacity={0.8}
            >
              <View style={styles.sensorCardHeader}>
                <View style={styles.sensorIconContainer}>
                  <Text style={styles.sensorIcon}>🌱</Text>
                </View>
                <View style={styles.sensorStatus}>
                  <View
                    style={[styles.statusDot, { backgroundColor: '#4CAF50' }]}
                  />
                  <Text style={styles.statusText}>Active</Text>
                </View>
              </View>
              <View style={styles.sensorCardContent}>
                <Text style={styles.sensorTitle}>SensorDashboard</Text>
                <Text style={styles.sensorSubtitle}>Soil Quality Monitor</Text>
                <View style={styles.sensorMetrics}>
                  <Text style={styles.metricValue}>6.8</Text>
                  <Text style={styles.metricUnit}>pH level</Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* View All Sensors */}
            <TouchableOpacity
              style={[styles.sensorCard, styles.viewAllCard]}
              onPress={() => {
                console.log('View all sensors');
              }}
              activeOpacity={0.8}
            >
              <View style={styles.viewAllContent}>
                <View style={styles.viewAllIcon}>
                  <Text style={styles.viewAllIconText}>+</Text>
                </View>
                <Text style={styles.viewAllTitle}>View All</Text>
                <Text style={styles.viewAllSubtitle}>Sensors</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <SmartHomeScreen />

        {/* Floating Chat Button */}
        <FloatingChatButton />

        {/* Chat Modal */}
        <ChatBotModal />
      </ScrollView>
    </SafeAreaView>
  );
};


export default HomeScreen;