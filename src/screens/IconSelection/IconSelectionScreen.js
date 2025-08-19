import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ImageBackground,
  StatusBar,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
  Modal,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import Images from '../../assets/images/Images';
import {GoBackIcon, QRCodeIcon} from '../../assets/icons/Icons';
import {Colors} from '../../constants/themes';
import {
  getButtonsByFrame,
  addButtonsToFrame,
  deleteButtonsFromFrame,
  getAllButtons,
} from '../../utils/buttonFrameApi';
import Config from 'react-native-config';

const colorPalette = [
  '#4CAF50',
  '#FFC107',
  '#2196F3',
  '#9C27B0',
  '#FF5722',
  '#795548',
  '#607D8B',
  '#00BCD4',
  '#FF9800',
  '#F44336',
  '#3F51B5',
  '#E91E63',
  '#8BC34A',
  '#FFEB3B',
  '#03A9F4',
];

const categories = [
  'Displays',
  'Controls',
  'Inputs & Selectors',
  'Media & Utilities',
];

const IconSelectionScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {frameId} = route.params || {};

  const [selectedIconIndex, setSelectedIconIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [iconSlots, setIconSlots] = useState(
    Array(17)
      .fill(null)
      .map((_, index) => ({
        id: index,
        buttonFrameId: null,
        buttonId: null,
        icon: null,
        name: '',
        color: null,
        stt: index + 1,
        category: null,
      })),
  );
  const [allButtons, setAllButtons] = useState([]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [pendingSlotIndex, setPendingSlotIndex] = useState(null);

useEffect(() => {
  const loadData = async () => {
    if (!frameId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // Load frame buttons
      const frameResponse = await getButtonsByFrame(frameId);
      if (frameResponse.success) {
        const buttons = frameResponse.data || [];
        console.log('Dữ liệu từ getButtonsByFrame:', buttons); // Debug

        setIconSlots((prevSlots) => {
          const updatedSlots = [...prevSlots];
          buttons.forEach((button, index) => {
            if (index < 17) {
              updatedSlots[index] = {
                id: index,
                buttonFrameId: button._id,
                buttonId: button.buttonId,
                icon:
                  button.images && button.images.length > 0
                    ? `${Config.API_URL}/api/upload/${button.images[0]}`
                    : '❓',
                name: button.name || 'Unknown',
                color: colorPalette[index % colorPalette.length],
                stt: index + 1,
                category: button.buttonCategory || 'Không xác định',
              };
            }
          });
          console.log('Updated iconSlots:', updatedSlots); // Debug
          return updatedSlots;
        });
      } else {
        Alert.alert('Lỗi', 'Không thể tải danh sách nút từ API');
      }

      // Load all buttons
      const allResponse = await getAllButtons();
      if (allResponse.success) {
        setAllButtons(allResponse.data || []);
      } else {
        Alert.alert('Lỗi', 'Không thể tải tất cả nút từ API');
      }
    } catch (error) {
      console.error('Lỗi khi tải dữ liệu:', error);
      Alert.alert('Lỗi', 'Có lỗi xảy ra khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  loadData();
}, [frameId]);

  const handleIconSlotPress = index => {
    setPendingSlotIndex(index);
    setShowCategoryModal(true);
  };

  const handleCategorySelect = (category) => {
    setShowCategoryModal(false);
    const usedButtonIds = iconSlots
      .filter(slot => slot.buttonId)
      .map(slot => slot.buttonId);
    navigation.navigate('IconDisplay', {
      category,
      allButtons,
      excludeIds: usedButtonIds,
      onSelect: selectedButton => handleSelectIcon(selectedButton, pendingSlotIndex),
    });
  };

  const handleSelectIcon = async (selectedButton, slotIndex) => {
    if (slotIndex === null || !frameId) {
      return;
    }

    try {
      setSaving(true);
      const currentSlot = iconSlots[slotIndex];

      if (currentSlot.buttonFrameId) {
        await deleteButtonsFromFrame([currentSlot.buttonFrameId]);
      }
      const buttonData = [
        {
          buttonId: selectedButton._id,
          stt: currentSlot.stt,
        },
      ];
      const response = await addButtonsToFrame(frameId, buttonData);

      if (response.success) {
        const buttonFrameId =
          response.data.ids && response.data.ids.length > 0
            ? response.data.ids[0]
            : response.data._id || response.data.buttonFrameId || null;

        if (buttonFrameId) {
          const updatedSlots = [...iconSlots];
          updatedSlots[slotIndex] = {
            ...updatedSlots[slotIndex],
            buttonFrameId,
            buttonId: selectedButton._id,
            icon:
              selectedButton.images && selectedButton.images.length > 0
                ? `${Config.API_URL}/api/upload/${selectedButton.images[0]}`
                : '❓',
            name: selectedButton.name || 'Không có tên',
            color: colorPalette[slotIndex % colorPalette.length],
            category: selectedButton.buttonCategory || 'Không xác định',
          };
          setIconSlots(updatedSlots);
          Alert.alert('Thành công', 'Đã thêm nút thành công');
        } else {
          Alert.alert('Cảnh báo', 'Không tạo được button-frame mới');
        }
      } else {
        Alert.alert('Lỗi', 'Không thể thêm nút');
      }
    } catch (error) {
      console.error('Lỗi khi thêm nút:', error.response?.data || error.message);
      Alert.alert('Lỗi', 'Có lỗi xảy ra khi thêm nút');
    } finally {
      setSaving(false);
    }
  };

  // Xử lý xóa nút
  const handleRemoveIcon = async index => {
    const slot = iconSlots[index];
    if (!slot.buttonFrameId) {
      return;
    }

    Alert.alert('Xác nhận xóa', 'Bạn có chắc chắn muốn xóa nút này?', [
      {text: 'Hủy', style: 'cancel'},
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            setSaving(true);
            const response = await deleteButtonsFromFrame([slot.buttonFrameId]);
            if (response.success) {
              const updatedSlots = [...iconSlots];
              updatedSlots[index] = {
                id: index,
                buttonFrameId: null,
                buttonId: null,
                icon: null,
                name: '',
                color: null,
                stt: index + 1,
                category: null,
              };
              setIconSlots(updatedSlots);
              Alert.alert('Thành công', 'Đã xóa nút thành công');
            } else {
              Alert.alert('Lỗi', 'Không thể xóa nút');
            }
          } catch (error) {
            console.error('Lỗi khi xóa nút:', error);
            Alert.alert('Lỗi', 'Có lỗi xảy ra khi xóa nút');
          } finally {
            setSaving(false);
          }
        },
      },
    ]);
  };

  // Render slot
  const renderIconSlot = (item, index) => {
    const isEmpty = !item.icon;
    return (
      <TouchableOpacity
        key={index}
        style={[
          styles.iconSlot,
          isEmpty
            ? styles.emptySlot
            : {backgroundColor: item.color || '#E0E0E0'},
        ]}
        onPress={() => handleIconSlotPress(index)}
        onLongPress={() => !isEmpty && handleRemoveIcon(index)}>
        {isEmpty ? (
          <Text style={styles.addIcon}>+</Text>
        ) : (
          <View style={styles.iconContainer}>
            {item.icon && item.icon.startsWith('http') ? (
              <Image
                source={{uri: item.icon}}
                style={styles.iconImage}
                resizeMode="contain"
                onError={e =>
                  console.log('Lỗi tải ảnh slot:', e.nativeEvent.error)
                }
              />
            ) : (
              <Text style={styles.iconText}>{item.icon}</Text>
            )}
            {/* <Text style={styles.iconName} numberOfLines={2}>{item.name || 'Không có tên'}</Text> */}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderCategoryModal = () => (
    <Modal
      visible={showCategoryModal}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setShowCategoryModal(false)}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Chọn loại</Text>
          {categories.map((cat, idx) => (
            <TouchableOpacity
              key={idx}
              style={styles.categoryButton}
              onPress={() => handleCategorySelect(cat)}>
              <Text style={styles.categoryText}>{cat}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={[styles.categoryButton, styles.cancelButton]}
            onPress={() => setShowCategoryModal(false)}>
            <Text style={styles.categoryText}>Hủy</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Đang tải...</Text>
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
      <ImageBackground
        source={Images.common.header}
        style={styles.headerBackground}
        resizeMode="cover"
      />
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <GoBackIcon name="arrow-back-outline" size={28} color="white" />
          </TouchableOpacity>
        </View>
        <View style={styles.headerIconRow}>
          {[12, 13, 14, 15].map(index => (
            <TouchableOpacity
              key={index}
              style={[
                styles.headerIconSlot,
                !iconSlots[index]?.icon && styles.headerEmptySlot,
              ]}
              onPress={() => handleIconSlotPress(index)}
              onLongPress={() =>
                iconSlots[index]?.icon && handleRemoveIcon(index)
              }>
              {iconSlots[index]?.icon ? (
                iconSlots[index].icon.startsWith('http') ? (
                  <Image
                    source={{uri: iconSlots[index].icon}}
                    style={styles.headerIconImage}
                    resizeMode="contain"
                    onError={e =>
                      console.log('Lỗi tải ảnh header:', e.nativeEvent.error)
                    }
                  />
                ) : (
                  <Text style={styles.headerIconText}>
                    {iconSlots[index].icon}
                  </Text>
                )
              ) : (
                <Text style={styles.headerAddIcon}>+</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.contentContainer}>
          <Text style={styles.sectionTitle}>Chọn thiết bị</Text>
          <Text style={styles.instructionText}>
            Nhấn để thêm, nhấn giữ để xóa
          </Text>
          <View style={styles.iconGrid}>
            {iconSlots
              .slice(0, 12)
              .map((item, index) => renderIconSlot(item, index))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomContainer}>
        <TouchableOpacity style={styles.addDeviceButton} onPress={()=>navigation.navigate('TemplateList')}>
          <Text style={styles.addDeviceText}>Lưu</Text>
        </TouchableOpacity>
      </View>
      {renderCategoryModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  headerBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 0,
    height: 550,
    width: '100%',
  },
  header: {
    marginTop: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    zIndex: 1,
  },
  headerLeft: {
    flex: 1,
  },
  headerIconRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 0,
    paddingVertical: 15,
    zIndex: 1,
  },
  headerIconSlot: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  headerEmptySlot: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderStyle: 'dashed',
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  headerIconImage: {
    width: 30,
    height: 30,
  },
  headerIconText: {
    fontSize: 20,
  },
  headerAddIcon: {
    fontSize: 20,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    zIndex: 1,
    marginTop: 40,
  },
  contentContainer: {
    marginTop: 40,
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 120,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 10,
  },
  instructionText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  iconSlot: {
    width: '22%',
    aspectRatio: 1,
    borderRadius: 12,
    marginBottom: 15,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emptySlot: {
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
  },
  addIcon: {
    fontSize: 24,
    color: '#BDBDBD',
    fontWeight: 'bold',
  },
  iconContainer: {
    alignItems: 'center',
    padding: 4,
  },
  iconImage: {
    width: 40,
    height: 40,
    marginBottom: 2,
  },
  iconText: {
    fontSize: 24,
    marginBottom: 2,
  },
  iconName: {
    fontSize: 8,
    color: 'white',
    textAlign: 'center',
    fontWeight: '600',
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1,
  },
  addDeviceButton: {
    backgroundColor: '#00C638',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  addDeviceIcon: {
    position: 'absolute',
    color: 'white',
  },
  addDeviceText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    width: '80%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  categoryButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 10,
    width: '100%',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F44336',
  },
  categoryText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default IconSelectionScreen;