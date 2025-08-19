import React, {useState} from 'react';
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
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {launchImageLibrary} from 'react-native-image-picker';
import {roomService} from '../../../utils/roomsApi'; // Adjust the import path as necessary
import {Colors} from '../../../constants/themes';
import CommonHeader from '../../../components/layout/header';

const CreateRoomScreen = () => {
  const navigation = useNavigation();
  const [roomName, setRoomName] = useState('');
  const [roomDescription, setRoomDescription] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Chọn ảnh từ thư viện
  const selectImages = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      selectionLimit: 5, // Cho phép chọn tối đa 5 ảnh
    };

    launchImageLibrary(options, response => {
      if (response.didCancel || response.error) {
        return;
      }

      if (response.assets) {
        setSelectedImages(response.assets);
      }
    });
  };

  // Xóa ảnh đã chọn
  const removeImage = index => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  // Tạo room mới
  const createRoom = async () => {
    if (!roomName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên phòng');
      return;
    }

    if (selectedImages.length === 0) {
      Alert.alert('Lỗi', 'Vui lòng chọn ít nhất một ảnh');
      return;
    }

    try {
      setLoading(true);

      // Chuẩn bị dữ liệu để gửi
      const formData = new FormData();
      formData.append('name', roomName.trim());
      formData.append('description', roomDescription.trim());

      // Thêm ảnh vào FormData
      selectedImages.forEach((image, index) => {
        formData.append('images', {
          uri:
            Platform.OS === 'ios'
              ? image.uri.replace('file://', '')
              : image.uri,
          type: image.type || 'image/jpeg',
          name: image.fileName || `image_${index}.jpg`,
        });
      });

      const response = await roomService.createRoom(formData);

      if (response.success) {
        Alert.alert('Thành công', 'Tạo phòng thành công', [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
      } else {
        Alert.alert('Lỗi', response.message || 'Không thể tạo phòng');
      }
    } catch (error) {
      console.error('Lỗi khi tạo room:', error);
      Alert.alert('Lỗi', 'Không thể tạo phòng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        {/* Header */}
        <CommonHeader
          title=" Create rooms"
          showLogo={false}
          showBackButton={true}
          titleStyle={{fontSize: 20, fontWeight: 'bold', color: '#FFFFFF'}}
        />

        <View style={styles.content}>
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

          {/* Ảnh */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Hình ảnh *</Text>
            <TouchableOpacity
              style={styles.imageSelector}
              onPress={selectImages}>
              <Text style={styles.imageSelectorText}>
                {selectedImages.length > 0
                  ? `Đã chọn ${selectedImages.length} ảnh`
                  : 'Chọn ảnh'}
              </Text>
            </TouchableOpacity>

            {/* Hiển thị ảnh đã chọn */}
            {selectedImages.length > 0 && (
              <View style={styles.selectedImagesContainer}>
                {selectedImages.map((image, index) => (
                  <View key={index} style={styles.imagePreview}>
                    <Image
                      source={{uri: image.uri}}
                      style={styles.previewImage}
                    />
                    <TouchableOpacity
                      style={styles.removeImageButton}
                      onPress={() => removeImage(index)}>
                      <Text style={styles.removeImageText}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Nút tạo */}
          <TouchableOpacity
            style={[
              styles.createButton,
              loading && styles.createButtonDisabled,
            ]}
            onPress={createRoom}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.createButtonText}>Tạo phòng</Text>
            )}
          </TouchableOpacity>
        </View>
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
    marginTop:58,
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
  selectedImagesContainer: {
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
  createButton: {
    backgroundColor: '#44C485',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  createButtonDisabled: {
    backgroundColor: '#ccc',
  },
  createButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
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
    backgroundColor: '#44C485',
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

export default CreateRoomScreen;
