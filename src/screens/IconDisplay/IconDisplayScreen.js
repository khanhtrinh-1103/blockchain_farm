import React, {useState, useEffect, useMemo, useCallback} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  StyleSheet,
} from 'react-native';
import CommonHeader from '../../components/layout/header';
import {Colors} from '../../constants/themes';
import Config from 'react-native-config';

const IconDisplayScreen = ({navigation, route}) => {
  const {
    category,
    allButtons = [],
    excludeIds = [],
    onSelect,
  } = route.params || {};
  const [buttons, setButtons] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedButton, setSelectedButton] = useState(null);

  const filteredButtons = useMemo(() => {
    return allButtons.filter(button => !excludeIds.includes(button._id));
  }, [allButtons, excludeIds]);

  useEffect(() => {
    let filtered = [...filteredButtons];
    if (category) {
      filtered = filtered.filter(button => button.buttonCategory === category);
    }
    setButtons(filtered);
  }, [filteredButtons, category]);

  const handleButtonPress = useCallback(
    button => {
      onSelect(button);
      navigation.goBack();
    },
    [onSelect, navigation],
  );

  const handleInfoPress = useCallback((button, event) => {
    event.stopPropagation();
    setSelectedButton(button);
    setModalVisible(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalVisible(false);
    setSelectedButton(null);
  }, []);

  const getIconForCategory = useCallback(category => {
    switch (category?.toLowerCase()) {
      case 'button':
        return '⏺️';
      case 'controls':
        return '🎛️';
      case 'styled button':
        return '🎨';
      case 'icon button':
        return '⭐';
      case 'image button':
        return '🖼️';
      case 'slider':
        return '🎚️';
      case 'inputs & selectors':
        return '📝';
      default:
        return '📱';
    }
  }, []);

  const renderButtonItem = useCallback(
    (button, index) => {
      const imageUri =
        button.images && button.images.length > 0
          ? `${Config.API_URL}/api/upload/${button.images[0]}`
          : null;
      const categoryIcon = getIconForCategory(button.buttonCategory);

      return (
        <TouchableOpacity
          key={button._id || index}
          style={styles.buttonItem}
          onPress={() => handleButtonPress(button)}
          activeOpacity={0.7}>
          <View style={styles.buttonContent}>
            <View style={styles.leftIcon}>
              {imageUri ? (
                <Image
                  source={{uri: imageUri}}
                  style={styles.buttonIcon}
                  resizeMode="contain"
                  onError={e =>
                    console.log('Lỗi tải ảnh:', e.nativeEvent.error)
                  }
                />
              ) : (
                <View style={styles.placeholderIcon}>
                  <Text style={styles.categoryIconText}>{categoryIcon}</Text>
                </View>
              )}
            </View>
            <View style={styles.mainContent}>
              <Text style={styles.buttonName} numberOfLines={1}>
                {button.name || 'Không có tên'}
              </Text>
            </View>
            <View style={styles.rightContent}>
              <TouchableOpacity
                style={styles.infoButton}
                onPress={event => handleInfoPress(button, event)}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                <Text style={styles.infoIcon}>ⓘ</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      );
    },
    [handleButtonPress, handleInfoPress, getIconForCategory],
  );

  const renderInfoModal = useCallback(() => {
    if (!selectedButton) {
      return null;
    }

    const imageUri =
      selectedButton.images && selectedButton.images.length > 0
        ? `${Config.API_URL}/api/upload/${selectedButton.images[0]}`
        : null;

    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Thông tin chi tiết</Text>
              <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView
              style={styles.modalBody}
              showsVerticalScrollIndicator={false}>
              {imageUri && (
                <View style={styles.modalImageContainer}>
                  <Image
                    source={{uri: imageUri}}
                    style={styles.modalImage}
                    resizeMode="contain"
                  />
                </View>
              )}
              <View style={styles.infoSection}>
                <Text style={styles.infoLabel}>Tên:</Text>
                <Text style={styles.infoValue}>
                  {selectedButton.name || 'Không có tên'}
                </Text>
              </View>
              {selectedButton.description && (
                <View style={styles.infoSection}>
                  <Text style={styles.infoLabel}>Mô tả:</Text>
                  <Text style={styles.infoValue}>
                    {selectedButton.description}
                  </Text>
                </View>
              )}
              {selectedButton.buttonCategory && (
                <View style={styles.infoSection}>
                  <Text style={styles.infoLabel}>Danh mục:</Text>
                  <View style={styles.categoryBadgeModal}>
                    <Text style={styles.categoryTextModal}>
                      {selectedButton.buttonCategory}
                    </Text>
                  </View>
                </View>
              )}
              {selectedButton._id && (
                <View style={styles.infoSection}>
                  <Text style={styles.infoLabel}>ID:</Text>
                  <Text style={styles.infoValue}>{selectedButton._id}</Text>
                </View>
              )}
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.useButton}
                onPress={() => {
                  closeModal();
                  handleButtonPress(selectedButton);
                }}>
                <Text style={styles.useButtonText}>Sử dụng</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }, [selectedButton, modalVisible, closeModal, handleButtonPress]);

  const headerTitle = category ? `${category} Icons` : 'Widget Box';

  return (
    <View style={styles.container}>
      <CommonHeader
        showBackButton={true}
        title={headerTitle}
        rightActions={[
          {
            label: '⟳',
            onPress: () => {}, // No need to refresh since data is passed
            style: styles.refreshButton,
          },
        ]}
      />
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {buttons.length > 0 ? (
          <View style={styles.buttonsList}>
            {buttons.map((button, index) => renderButtonItem(button, index))}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>📭</Text>
            <Text style={styles.emptyMessage}>
              Không có button nào được tìm thấy
            </Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => {}}>
              <Text style={styles.retryText}>Thử lại</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
      {renderInfoModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1},
  content: {
    marginTop: 48,
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    backgroundColor: Colors.background,
  },
  buttonsList: {paddingBottom: 20},
  buttonItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    minHeight: 70,
  },
  leftIcon: {marginRight: 16},
  buttonIcon: {width: 40, height: 40},
  placeholderIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryIconText: {fontSize: 20},
  mainContent: {flex: 1, justifyContent: 'center'},
  buttonName: {fontSize: 16, fontWeight: '500', color: '#333'},
  rightContent: {flexDirection: 'row', alignItems: 'center'},
  infoButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E8E8E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoIcon: {fontSize: 14, color: 'black'},
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {fontSize: 48, marginBottom: 20},
  emptyMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {color: 'white', fontSize: 16, fontWeight: '600'},
  refreshButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {fontSize: 18, fontWeight: '600', color: '#333'},
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {fontSize: 16, color: '#666'},
  modalBody: {padding: 20, maxHeight: 400},
  modalImageContainer: {alignItems: 'center', marginBottom: 20},
  modalImage: {width: 80, height: 80},
  infoSection: {marginBottom: 16},
  infoLabel: {fontSize: 14, fontWeight: '600', color: '#666', marginBottom: 4},
  infoValue: {fontSize: 16, color: '#333', lineHeight: 24},
  categoryBadgeModal: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  categoryTextModal: {fontSize: 14, color: 'white', fontWeight: '500'},
  modalFooter: {padding: 20, borderTopWidth: 1, borderTopColor: '#f0f0f0'},
  useButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  useButtonText: {color: 'white', fontSize: 16, fontWeight: '600'},
});

export default IconDisplayScreen;
