import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Image,
  TouchableOpacity,
  SafeAreaView,
  ImageBackground,
  Dimensions,
} from 'react-native';
import { getFarmsByUserId } from '../../../utils/apiFarm';
import Images from '../../../assets/images/Images';
import Config from 'react-native-config';
import CommonHeader from '../../../components/layout/header'; // Giả sử CommonHeader nằm cùng thư mục hoặc điều chỉnh đường dẫn import
import { Colors } from '../../../constants/themes';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2; // 2 cột với padding

const MyFarmScreen = ({ navigation }) => {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log('useEffect triggered at:', new Date().toLocaleString());
    fetchFarms();
  }, []);

const fetchFarms = async () => {
  try {
    setLoading(true);
    const response = await getFarmsByUserId();
    console.log('API response:', response);
    const rawData = response?.data;
    const normalizedFarms = Array.isArray(rawData) ? rawData : rawData ? [rawData] : [];
    setFarms(normalizedFarms);
    setLoading(false);
  } catch (err) {
    console.error('Error fetching farms:', err);
    setError(err.message);
    setLoading(false);
    Alert.alert('Lỗi', 'Không thể tải danh sách trang trại: ' + err.message);
  }
};

  console.log('Farms fetched:', farms);

  const handleFarmPress = farmItem => {
    navigation.navigate('NoBottontabNavigator', {
      screen: 'FarmDetail',
      params: { farm: farmItem },
    });
  };

  const handleAddFarm = () => {
    navigation.navigate('Auth', {
      screen: 'RegisterManage',
    });
  };

  const renderFarmItem = ({ item }) => {
    const API_URL = Config.API_URL;

    console.log('Rendering farm item:', item);
    return (
      <TouchableOpacity
        style={styles.farmCard}
        onPress={() => handleFarmPress(item)}
        activeOpacity={0.8}>
        <View style={styles.imageContainer}>
          <Image
            source={{
            uri:
              item.image && item.image.length > 0
                ? item.image[0]
                : 'default.jpg',
          }}
            style={styles.farmImage}
            resizeMode="cover"
          />
          <View style={styles.heartIcon}>
            <Text style={styles.heartText}>♡</Text>
          </View>
        </View>
        <View style={styles.farmInfo}>
          <Text style={styles.farmName} numberOfLines={1}>
            {item.nameFarm || 'Trang trại không tên'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderAddFarmCard = () => {
    return (
      <TouchableOpacity
        style={styles.addFarmCard}
        onPress={handleAddFarm}
        activeOpacity={0.8}>
        <View style={styles.addFarmContent}>
          <View style={styles.plusIcon}>
            <Text style={styles.plusText}>+</Text>
          </View>
          <Text style={styles.addFarmText}>Thêm trang trại mới</Text>
        </View>
      </TouchableOpacity>
    );
  };

const renderContent = () => {
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0E9F58" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  const dataWithAddCard = farms ? [...farms, {isAddCard: true}] : [{isAddCard: true}];
  return (
    <FlatList
      data={dataWithAddCard}
      renderItem={({item}) =>
        item.isAddCard ? renderAddFarmCard() : renderFarmItem({item})
      }
      keyExtractor={(item, index) =>
        item.isAddCard ? 'add-card' : (item._id || `farm-${index}`).toString()
      }
      numColumns={2}
      contentContainerStyle={styles.list}
      columnWrapperStyle={styles.row}
      showsVerticalScrollIndicator={false}
      initialNumToRender={6}
    />
  );
};

  return (
    <ImageBackground
      source={Images.common.farm}
      style={styles.backgroundImage}
      resizeMode="cover">
      <SafeAreaView style={styles.container}>
        <CommonHeader
          showBackButton={true}
          title="Trang trại của tôi"
          style={styles.header}
          rightActions={[
            {
              icon: <Text style={styles.notificationText}>🔔</Text>,
              onPress: () => console.log('Notification pressed'),
            },
          ]}
        />
        <View style={styles.content}>{renderContent()}</View>
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({

  backgroundImage: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  content: {
    marginTop: 47,
    flex: 1,
    padding: 16,
    backgroundColor: Colors.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  farmCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    width: CARD_WIDTH,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
  },
  farmImage: {
    width: '100%',
    height: 150,
  },
  heartIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 12,
    padding: 4,
  },
  heartText: {
    color: '#fff',
    fontSize: 12,
  },
  farmInfo: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#0E9F58',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  farmName: {
    width: '60%',
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    lineHeight: 18,
  },
  addFarmCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    width: CARD_WIDTH,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderStyle: 'dashed',
  },
  addFarmContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#0E9F58',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  plusText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  addFarmText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: 'red',
    textAlign: 'center',
  },
  list: {
    paddingBottom: 16,
  },
  row: {
    justifyContent: 'space-between',
  },
  notificationText: {
    color: '#fff',
    fontSize: 18,
  },
});

export default MyFarmScreen;