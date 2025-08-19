import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
  ScrollView,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import { roomService } from '../../../utils/roomsApi';
import { Colors } from '../../../constants/themes';
import Config from 'react-native-config';
import CommonHeader from '../../../components/layout/header';

const EditRoomScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { roomId, roomData } = route.params;

  const [roomName, setRoomName] = useState(roomData?.title || '');
  const [roomDescription, setRoomDescription] = useState('');
  const [existingImages, setExistingImages] = useState(roomData?.images || []);
  const [newImages, setNewImages] = useState([]);
  const [imagesToDelete, setImagesToDelete] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (roomData) {
      setRoomName(roomData.title || '');
      setRoomDescription(roomData.description || '');
      setExistingImages(roomData.images || []);
    }
  }, [roomData]);

  // Chọn ảnh mới từ thư viện
  const selectNewImages = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      selectionLimit: 5,
    };

    launchImageLibrary(options, (response) => {
      if (response.didCancel || response.error) {
        return;
      }

      if (response.assets) {
        setNewImages(prev => [...prev, ...response.assets]);
      }
    });
  };

  // Xóa ảnh cũ
  const removeExistingImage = (imageId) => {
    setExistingImages(prev => prev.filter(img => img !== imageId));
    setImagesToDelete(prev => [...prev, imageId]);
  };

  // Xóa ảnh mới
  const removeNewImage = (index) => {
    setNewImages(prev => prev.filter((_, i) => i !== index));
  };

  // Cập nhật room
  const updateRoom = async () => {
    if (!roomName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên phòng');
      return;
    }

    // Kiểm tra phải có ít nhất 1 ảnh (cũ hoặc mới)
    if (existingImages.length === 0 && newImages.length === 0) {
      Alert.alert('Lỗi', 'Phòng phải có ít nhất một ảnh');
      return;
    }

    try {
      setLoading(true);

      // Chuẩn bị dữ liệu để gửi
      const formData = new FormData();
      formData.append('id', roomId);
      formData.append('name', roomName.trim());
      formData.append('description', roomDescription.trim());

      // Thêm ảnh mới (nếu có)
      if (newImages.length > 0) {
        newImages.forEach((image, index) => {
          formData.append('images', {
            uri: image.uri,
            type: image.type,
            name: image.fileName || `image_${index}.jpg`,
          });
        });
      }

      // Thêm danh sách ảnh cần xóa (nếu có)
      if (imagesToDelete.length > 0) {
        formData.append('deleteImages', JSON.stringify(imagesToDelete));
      }

      const response = await roomService.updateRoom(formData);

      if (response.success) {
        Alert.alert('Thành công', 'Cập nhật phòng thành công', [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
      } else {
        Alert.alert('Lỗi', response.message || 'Không thể cập nhật phòng');
      }
    } catch (error) {
      console.error('Lỗi khi cập nhật room:', error);
      Alert.alert('Lỗi', 'Không thể cập nhật phòng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <CommonHeader
          title=" Update rooms"
          showLogo={false}
          showBackButton={true}
          titleStyle={{fontSize: 20, fontWeight: 'bold', color: '#FFFFFF'}}
        />

        <ScrollView style={styles.content}>
          {/* Tên phòng */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Tên phòng *</Text>
            <TextInput
              style={styles.textInput}
              value={roomName}
              onChangeText={setRoomName}
              placeholder="Nhập tên phòng..."
              placeholderTextColor="#999"
            />
          </View>

          {/* Mô tả */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Mô tả</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={roomDescription}
              onChangeText={setRoomDescription}
              placeholder="Mô tả về phòng..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Ảnh hiện tại */}
          {existingImages.length > 0 && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Ảnh hiện tại</Text>
              <View style={styles.imagesContainer}>
                {existingImages.map((imageId, index) => (
                  <View key={index} style={styles.imagePreview}>
                    <Image 
                      source={{ uri: `${Config.API_URL}/uploads/${imageId}` }} 
                      style={styles.previewImage} 
                    />
                    <TouchableOpacity
                      style={styles.removeImageButton}
                      onPress={() => removeExistingImage(imageId)}
                    >
                      <Text style={styles.removeImageText}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Thêm ảnh mới */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Thêm ảnh mới</Text>
            <TouchableOpacity style={styles.imageSelector} onPress={selectNewImages}>
              <Text style={styles.imageSelectorText}>
                {newImages.length > 0 
                  ? `Đã chọn ${newImages.length} ảnh mới` 
                  : 'Chọn ảnh mới'}
              </Text>
            </TouchableOpacity>

            {/* Hiển thị ảnh mới đã chọn */}
            {newImages.length > 0 && (
              <View style={styles.imagesContainer}>
                {newImages.map((image, index) => (
                  <View key={index} style={styles.imagePreview}>
                    <Image source={{ uri: image.uri }} style={styles.previewImage} />
                    <TouchableOpacity
                      style={styles.removeImageButton}
                      onPress={() => removeNewImage(index)}
                    >
                      <Text style={styles.removeImageText}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Nút cập nhật */}
          <TouchableOpacity
            style={[styles.updateButton, loading && styles.updateButtonDisabled]}
            onPress={updateRoom}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.updateButtonText}>Cập nhật phòng</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    marginTop: 56,
    backgroundColor: Colors.background,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  imageSelector: {
    borderWidth: 2,
    borderColor: '#44C485',
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 20,
    alignItems: 'center',
    backgroundColor: 'white',
  },
  imageSelectorText: {
    fontSize: 16,
    color: '#44C485',
    fontWeight: '500',
  },
  imagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },
  imagePreview: {
    width: 80,
    height: 80,
    marginRight: 10,
    marginBottom: 10,
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'red',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeImageText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  updateButton: {
    backgroundColor: '#44C485',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  updateButtonDisabled: {
    backgroundColor: '#ccc',
  },
  updateButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default EditRoomScreen;