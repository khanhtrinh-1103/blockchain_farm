import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Image,
  Modal,
  Dimensions,
} from 'react-native';
import {
  AirConditionerIcon,
  FanIcon,
  LightBulbIcon,
  SwitchIcon,
} from '../../assets/icons/Icons';
import Images from '../../assets/images/Images';
import {Colors} from '../../constants/themes';
import { useNavigation } from '@react-navigation/native';

const { height: screenHeight } = Dimensions.get('window');

const SmartHomeScreen = () => {
  const navigation = useNavigation();
  const [showAddDeviceModal, setShowAddDeviceModal] = useState(false);

  // Dữ liệu cho Running Devices
  const runningDevices = [
    {
      id: '1',
      name: 'Light',
      subtitle: 'turned on 4 hours',
      icon: FanIcon,
      isActive: true,
    },
    {
      id: '2',
      name: 'Air conditioning',
      subtitle: 'on for last 1 hour',
      icon: AirConditionerIcon,
      isActive: true,
    },
    {
      id: '3',
      name: 'Fan',
      subtitle: 'turned on 4 hours',
      icon: FanIcon,
      isActive: true,
    },
  ];

  // Dữ liệu cho Add Device options
  const addDeviceOptions = [
    {
      id: '1',
      title: 'Find devices nearby',
      subtitle: 'Find and connect nearby devices',
      icon: Images.common.laptop,
    },
    {
      id: '2',
      title: 'Scan Qr-code',
      subtitle: 'Have a Qr-code or other number to activate device?',
      icon: Images.common.qr,
    },
    {
      id: '3',
      title: 'Manually from template',
      subtitle: 'Create a new device from existing template',
      icon: Images.common.application,
    },
  ];

  const renderDeviceItem = ({item}) => (
    <TouchableOpacity style={styles.deviceCard}>
      <View style={styles.deviceInfo}>
        <Text style={styles.deviceName}>{item.name}</Text>
        <Text style={styles.deviceSubtitle}>{item.subtitle}</Text>
        <View style={styles.deviceIconContainer}>
          <item.icon width={130} height={70} fill="#fff" />
        </View>
      </View>

      <View style={styles.deviceStatus}>
        <Text style={styles.roomLabel}>
          {item.name === 'Light'
            ? 'Living room'
            : item.name === 'Air conditioning'
            ? 'Sansa'
            : 'ganya'}
        </Text>

        <SwitchIcon />
      </View>
    </TouchableOpacity>
  );

  const renderAddDeviceOption = ({item}) => (
    <TouchableOpacity
      style={styles.addDeviceOption}
      onPress={() => {
        setShowAddDeviceModal(false);
        if (item.title === 'Find devices nearby') {
          navigation.navigate('NoBottontabNavigator', {screen:'BluetoothApp'});
        } else  if(item.title === 'Scan Qr-code') {
          navigation.navigate('NoBottontabNavigator', {screen:'QRCodeScanner'});
        } else  if(item.title === 'Manually from template') {
          navigation.navigate('NoBottontabNavigator', {screen:'TemplateList'});
        }
        else {
          console.log(`Selected: ${item.title}`);
        }
      }}
    >
      <View style={[styles.addDeviceIcon, item.iconStyle]}>
        <Image 
          source={item.icon} 
          style={styles.addDeviceIconImage}
          resizeMode="contain"
        />
      </View>
      <View style={styles.addDeviceContent}>
        <Text style={styles.addDeviceTitle}>{item.title}</Text>
        <Text style={styles.addDeviceSubtitle}>{item.subtitle}</Text>
      </View>
    </TouchableOpacity>
  );

  const AddDeviceBottomSheet = () => (
    <Modal
      visible={showAddDeviceModal}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowAddDeviceModal(false)}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity 
          style={styles.modalBackground}
          activeOpacity={1}
          onPress={() => setShowAddDeviceModal(false)}
        />
        <View style={styles.bottomSheet}>
          <View style={styles.bottomSheetHeader}>
            <Text style={styles.bottomSheetTitle}>Add New Device</Text>
          </View>
          
          <FlatList
            data={addDeviceOptions}
            renderItem={renderAddDeviceOption}
            keyExtractor={item => item.id}
            style={styles.addDeviceList}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Running Devices</Text>
          <TouchableOpacity onPress={() => navigation.navigate('NoBottontabNavigator', { screen: 'AllRoomsScreen' })}>
            <Text style={styles.viewAllText}>View all</Text>
          </TouchableOpacity>
        </View>

        {/* Running Devices FlatList */}
        <FlatList
          data={runningDevices}
          renderItem={renderDeviceItem}
          keyExtractor={item => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.devicesList}
          style={styles.flatList}
        />

        {/* Smart Home Devices Banner */}
        <TouchableOpacity style={styles.banner}>
          <View
            style={{
              flexDirection: 'row',
              flex: 1,
              alignItems: 'center',
              padding: 5,
            }}>
            <View style={styles.bannerIcon}>
              <Image source={Images.common.light} />
            </View>
            <View style={styles.bannerContent}>
              <Text style={styles.bannerTitle}>light+ Smart home Devices</Text>
              <Text style={styles.bannerSubtitle}>
                Bring new life experiences in this digital world
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.closeButton}>
            <Text style={styles.x}>x</Text>
          </TouchableOpacity>
        </TouchableOpacity>

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          {/* Explore Blueprints */}
          <TouchableOpacity style={styles.menuItem}>
            <View style={[styles.menuIcon]}>
              <Image
                source={Images.common.explore}
                style={{width: 24, height: 24}}
              />
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>Explore Blueprints</Text>
              <Text style={styles.menuSubtitle}>
                Ready-to-use projects that include code examples and
                step-by-step guide to create functional devices in minutes
              </Text>
            </View>
          </TouchableOpacity>

          {/* Add Device */}
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => setShowAddDeviceModal(true)}
          >
            <View style={[styles.menuIcon]}>
              <Image
                source={Images.common.add}
                style={{width: 24, height: 24}}
              />
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>Add Device</Text>
              <Text style={styles.menuSubtitle}>
                Have open-sourced device that is ready to be connected to Blynk
                IoT? Let's
              </Text>
            </View>
          </TouchableOpacity>

          {/* Developer Zone */}
          <TouchableOpacity style={styles.menuItem}>
            <View style={[styles.menuIcon]}>
              <Image
                source={Images.common.setting}
                style={{width: 24, height: 24}}
              />
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>Developer Zone</Text>
              <Text style={styles.menuSubtitle}>
                Set and configure your templates here
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Add Device Bottom Sheet */}
      <AddDeviceBottomSheet />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  headerBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: -1,
    height: 300,
    width: '100%',
  },
  header: {
    marginTop: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  notificationIcon: {
    padding: 5,
  },
  profileContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  headerTitle: {
    marginBottom: 20,
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  viewAllText: {
    fontSize: 14,
    color: '#666',
  },
  flatList: {
    marginBottom: 20,
  },
  devicesList: {
    paddingHorizontal: 16,
  },
  deviceCard: {
    backgroundColor: '#44C485',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    width: 160,
    height: 220,
    justifyContent: 'space-between',
  },
  deviceIconContainer: {
    alignSelf: 'flex-start',
    marginTop: 18,
  },
  deviceInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  deviceSubtitle: {
    fontSize: 12,
    color: Colors.black,
    opacity: 0.8,
  },
  deviceStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roomLabel: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.9,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
    opacity: 0.5,
  },
  statusActive: {
    opacity: 1,
  },
  banner: {
    backgroundColor: '#38A3A5',
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 20,
    padding: 10,
    flexDirection: 'row',
  },
  bannerIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  bannerContent: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.8,
  },
  x: {
    fontSize: 15,
    color: Colors.white,
    backgroundColor: Colors.black,
    borderRadius: 40,
    paddingHorizontal: 9,
    width: 25,
    height: 25,
  },
  menuContainer: {
    paddingHorizontal: 16,
  },
  menuItem: {
    backgroundColor: '#005355',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  menuIcon: {
    backgroundColor: Colors.white,
    padding: 15,
    borderRadius: 30,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.white,
    marginBottom: 4,
  },
  menuSubtitle: {
    fontSize: 12,
    color: Colors.white,
    lineHeight: 16,
  },
  // Bottom Sheet Styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Thêm màu xám đen với opacity 0.5
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'transparent', // Để transparent vì overlay đã có màu
  },
  bottomSheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingBottom: 40,
    maxHeight: screenHeight * 0.6,
  },
  bottomSheetHeader: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  bottomSheetTitle: {
    fontSize: 20,
    fontWeight: '６00',
    color: '#333',
    textAlign: 'left',
  },
  addDeviceList: {
    paddingHorizontal: 20,
  },
  addDeviceOption: {
    backgroundColor: '#38A3A5',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  addDeviceIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  addDeviceIconImage: {
    width: 50,
    height: 40,
  },
  addDeviceContent: {
    flex: 1,
  },
  addDeviceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  addDeviceSubtitle: {
    fontSize: 13,
    color: '#FFFFFF',
    opacity: 0.9,
    lineHeight: 18,
  },
});

export default SmartHomeScreen;