import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Image,
  Dimensions,
  StatusBar,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import {Colors} from '../../constants/themes';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {roomService} from '../../utils/roomsApi';
import CommonHeader from '../../components/layout/header';
import Config from 'react-native-config';

const {width, height} = Dimensions.get('window');

// Hàm lấy màu ngẫu nhiên cho room card
const getRoomColor = index => {
  const colors = ['#00944B', '#44C485', '#2E7D32', '#4CAF50'];
  return colors[index % colors.length];
};

// Component RoomCard được định nghĩa bên ngoài AllRoomsScreen
const RoomCard = ({room, index, navigation, deleteRoom}) => {
  const row = Math.floor(index / 2);
  const col = index % 2;
  const backgroundColor = (row + col) % 2 === 0 ? '#00944B' : '#44C485';

  return (
    <TouchableOpacity
      style={[styles.card, {backgroundColor}]}
      onPress={() => {
        navigation.navigate('RoomDetails', {roomId: room.id, roomData: room});
      }}>
      {room.image ? (
        <Image
          source={{
            uri: `${Config.API_URL}/api/upload/${room.image}`,
          }}
          style={styles.roomImage}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.noImageContainer}>
          <Text style={styles.noImageText}>Không có ảnh</Text>
        </View>
      )}

      <View style={styles.infoContainer}>
        <Text style={styles.roomTitle}>{room.title}</Text>
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() =>
              navigation.navigate('EditRoom', {roomId: room.id, roomData: room})
            }>
            <Text style={styles.actionButtonText}>Sửa</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => deleteRoom(room.id)}>
            <Text style={styles.actionButtonText}>Xóa</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const AllRoomsScreen = () => {
  const navigation = useNavigation();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load danh sách rooms từ API
  const loadRooms = useCallback(async () => {
    try {
      setLoading(true);
      const response = await roomService.getRooms();

      if (response.success) {
        const transformedRooms = response.data.map((room, index) => ({
          id: room.id,
          title: room.name,
          image: room.images && room.images.length > 0 ? room.images[0] : null,
          color: getRoomColor(index),
          createdAt: room.createdAt,
          updatedAt: room.updatedAt,
        }));

        setRooms(transformedRooms);
      } else {
        Alert.alert('Lỗi', 'Không thể lấy danh sách phòng');
      }
    } catch (error) {
      console.error('Lỗi khi load rooms:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      Alert.alert('Lỗi', 'Không thể kết nối đến server');
    } finally {
      setLoading(false);
    }
  }, []);

  // Xóa room
  const deleteRoom = useCallback(async roomId => {
    try {
      Alert.alert('Xác nhận', 'Bạn có chắc chắn muốn xóa phòng này?', [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await roomService.deleteRoom(roomId);
              if (response.success) {
                setRooms(prevRooms =>
                  prevRooms.filter(room => room.id !== roomId),
                );
                Alert.alert('Thành công', 'Xóa phòng thành công');
              } else {
                Alert.alert('Lỗi', 'Không thể xóa phòng');
              }
            } catch (error) {
              console.error('Lỗi khi xóa room:', error);
              Alert.alert('Lỗi', 'Không thể xóa phòng');
            }
          },
        },
      ]);
    } catch (error) {
      console.error('Lỗi:', error);
    }
  }, []);

  // Refresh data
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadRooms();
    setRefreshing(false);
  }, [loadRooms]);

  // Load data khi component mount và khi focus lại screen
  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  useFocusEffect(
    useCallback(() => {
      loadRooms();
    }, [loadRooms]),
  );

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar
          translucent
          backgroundColor="transparent"
          barStyle="light-content"
        />
        <CommonHeader
          title=" All rooms"
          showLogo={false}
          showBackButton={true}
          titleStyle={{fontSize: 20, fontWeight: 'bold', color: '#FFFFFF'}}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00944B" />
          <Text style={styles.loadingText}>Đang tải danh sách phòng...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <CommonHeader
        title=" All rooms"
        showLogo={false}
        showBackButton={true}
        titleStyle={{fontSize: 20, fontWeight: 'bold', color: '#FFFFFF'}}
      />
      <ScrollView
        style={styles.scrollContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>All Rooms ({rooms.length})</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('CreateRoom')}>
            <Text style={{color: 'white', fontSize: 17}}>+</Text>
          </TouchableOpacity>
        </View>

        {rooms.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Chưa có phòng nào</Text>
            <TouchableOpacity
              style={styles.createFirstRoomButton}
              onPress={() => navigation.navigate('CreateRoom')}>
              <Text style={styles.createFirstRoomText}>Tạo phòng đầu tiên</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.grid}>
            {rooms.map((room, index) => (
              <RoomCard
                key={room.id}
                room={room}
                index={index}
                navigation={navigation}
                deleteRoom={deleteRoom}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  scrollContainer: {
    backgroundColor: Colors.background,
    flex: 1,
    paddingHorizontal: 20,
    marginTop: 56,

  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop:25,

  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: Colors.black,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#00944B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  card: {
    width: '48%',
    aspectRatio: 0.8,
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    position: 'relative',
    justifyContent: 'flex-start',
  },
  roomImage: {
    width: '100%',
    height: '60%',
    borderRadius: 10,
    marginBottom: 10,
  },
  noImageContainer: {
    width: '100%',
    height: '60%',
    borderRadius: 10,
    backgroundColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  noImageText: {
    color: '#666',
    fontSize: 14,
  },
  infoContainer: {
    flex: 1,
  },
  roomTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'white',
    borderRadius: 8,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  deleteButton: {
    borderColor: '#ff4444',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    marginLeft: 5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 100,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: Colors.black,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  createFirstRoomButton: {
    backgroundColor: '#00944B',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createFirstRoomText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AllRoomsScreen;
