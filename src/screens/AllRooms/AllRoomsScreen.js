import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Image,
  ImageBackground,
  Dimensions,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {
  BedIcon,
  BellIcon,
  GaraIcon,
  GoBackIcon,
  KitchenIcon,
  LogoIcon,
  SofaIcon,
  SwitchIcon,
} from '../../assets/icons/Icons';
import Images from '../../assets/images/Images';
import {Colors} from '../../constants/themes';
import { useNavigation } from '@react-navigation/native';


const {width, height} = Dimensions.get('window');

const AllRoomsScreen = () => {
  const navigation = useNavigation();


  const roomsData = [
    {
      id: 1,
      title: 'Living Room',
      devices: 8,
      members: 4,
      icon: SofaIcon,
      color: '#2E7D32',
    },
    {
      id: 2,
      title: 'Bedroom',
      devices: 6,
      members: 4,
      icon: BedIcon,
      color: '#4CAF50',
    },
    {
      id: 3,
      title: 'Kitchen',
      devices: 6,
      members: 4,
      icon: KitchenIcon,
      color: '#2E7D32',
    },
    {
      id: 4,
      title: 'Parking',
      devices: 1,
      members: 4,
      icon: GaraIcon,
      color: '#4CAF50',
    },
    {
      id: 5,
      title: 'Garden',
      devices: 3,
      members: 4,
      icon: GaraIcon,
      color: '#2E7D32',
    },
    {
      id: 6,
      title: 'Reading Room',
      devices: 6,
      members: 4,
      icon: SofaIcon,
      color: '#4CAF50',
    },
    {
      id: 7,
      title: 'Reading Room',
      devices: 6,
      members: 4,
      icon: SofaIcon,
      color: '#4CAF50',
    },
    {
      id: 8,
      title: 'Reading Room',
      devices: 6,
      members: 4,
      icon: SofaIcon,
      color: '#4CAF50',
    },
    {
      id: 9,
      title: 'Reading Room',
      devices: 6,
      members: 4,
      icon: SofaIcon,
      color: '#4CAF50',
    },
  ];

  const RoomCard = ({room, index}) => {
    const row = Math.floor(index / 2);
    const col = index % 2;
    const backgroundColor = (row + col) % 2 === 0 ? '#00944B' : '#44C485';

    return (
      <TouchableOpacity style={[styles.card, {backgroundColor}]}>
        <View style={styles.iconContainer}>
          {room.icon({size: 40, color: 'white'})}
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.deviceCount}>{room.devices} Devices</Text>
          <Text style={styles.memberCount}>
            {room.members} Members has access
          </Text>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <Text style={styles.roomTitle}>{room.title}</Text>

          <TouchableOpacity style={styles.infoButton}>
            <SwitchIcon />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      {/* Header with Background Image */}
      <ImageBackground
        source={Images.common.header}
        style={styles.headerBackground}
        resizeMode="cover"
      />
      <View style={styles.header}>
        <View style={styles.headerLeft}>
            <TouchableOpacity style={{flexDirection:'row',alignItems:'center'}} onPress={() => navigation.goBack()}>
              <GoBackIcon name="arrow-back-outline" size={28} color="white" />
              <Text style={{marginLeft:15}}>Back</Text>
            </TouchableOpacity>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.notificationIcon}>
            <BellIcon name="notifications-outline" size={24} color="white" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.profileContainer}>
            <Image source={Images.common.avt} style={styles.profileImage} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollContainer}>
        <Text style={{fontSize:25, fontWeight:'bold', margin:10}}>All Rooms</Text>
        <View style={styles.grid}>
          {roomsData.map((room, index) => (
            <RoomCard key={room.id} room={room} index={index} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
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
  scrollContainer: {
    marginTop: 50,
    flex: 1,
    paddingHorizontal: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  card: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    position: 'relative',
    justifyContent: 'space-between',
  },
  iconContainer: {
    alignSelf: 'flex-start',
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  deviceCount: {
    color: Colors.black,
    fontSize: 14,
    marginBottom: 4,
  },
  memberCount: {
    color: Colors.black,
    fontSize: 14,
    lineHeight: 16,
  },
  roomTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
  },
  infoButton: {
    top: 15,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
  },
});

export default AllRoomsScreen;
