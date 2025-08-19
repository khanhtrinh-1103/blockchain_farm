import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Image,
  StyleSheet,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import { LeftIcon} from '../../assets/icons/Icons'; // Giả sử bạn có CloseIcon
import CommonHeader from '../../components/layout/header';
import {Colors} from '../../constants/themes';
import {createTemplate, updateTemplate} from '../../utils/templateApi';
import {launchImageLibrary} from 'react-native-image-picker';
import Config from 'react-native-config';

const CreateTemplateStep1Screen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {template} = route.params || {};
  const [templateName, setTemplateName] = useState(template?.name || '');
  const [description, setDescription] = useState(template?.description || '');
  const [image, setImage] = useState(null); // Ảnh mới được chọn
  const [existingImages, setExistingImages] = useState(template?.images || []); // Ảnh hiện tại từ template

  // Cấu hình nút quay lại
  const leftActions = [
    {
      icon: <LeftIcon size={24} color="white" />,
      onPress: () => navigation.goBack(),
      style: styles.backButton,
    },
  ];

  // Cập nhật giá trị ban đầu nếu đang chỉnh sửa
  useEffect(() => {
    if (template) {
      setTemplateName(template.name || '');
      setDescription(template.description || '');
      setExistingImages(template.images || []);
    }
  }, [template]);

  // Xử lý chọn ảnh từ thư viện
  const handleSelectImage = () => {
    launchImageLibrary({mediaType: 'photo', quality: 1}, response => {
      if (response.didCancel) {
        console.log('Người dùng hủy chọn ảnh');
      } else if (response.errorCode) {
        console.error('Lỗi chọn ảnh:', response.errorMessage);
      } else if (response.assets && response.assets.length > 0) {
        setImage(response.assets[0]);
      }
    });
  };

  // Xóa ảnh hiện tại
  const handleRemoveImage = imageToRemove => {
    setExistingImages(existingImages.filter(img => img !== imageToRemove));
  };

  // Xử lý khi nhấn nút Tiếp tục - Tách logic tạo và cập nhật
  const handleContinue = async () => {
    if (!templateName.trim()) {
      console.error('Tên template không được để trống');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('name', templateName.trim());
      formData.append('description', description.trim());

      // Xử lý ảnh mới
      if (image && image.uri) {
        formData.append('images', {
          uri: image.uri,
          type: image.type || 'image/jpeg',
          name: image.fileName,
        });
      }

      let data;
      if (template) {
        // Trường hợp cập nhật: sử dụng template.id
        const templateId = template.id;
        if (!templateId) {
          console.error(
            'Không tìm thấy id trong template khi cập nhật:',
            template,
          );
          return;
        }
        formData.append('id', templateId); // Sử dụng id cho cập nhật

        // Xử lý xóa ảnh hiện tại
        // Xử lý xóa ảnh hiện tại
        if (existingImages.length < (template.images?.length || 0)) {
          const deletedImages = (template.images || []).filter(
            img => !existingImages.includes(img),
          );
          if (deletedImages.length > 0) {
            deletedImages.forEach(img => {
              formData.append('deleteImages', img); // gửi từng ảnh với key deleteImages[]
            });
          }
        }

        data = await updateTemplate(formData);
        console.log('Cập nhật template với id:', templateId);
      } else {
        // Trường hợp tạo mới: không cần id, sử dụng _id từ phản hồi
        data = await createTemplate(formData);
        console.log('Tạo template mới');
      }

      if (data.success) {
        console.log('Phản hồi từ API:', data); // Log để kiểm tra
        const templateId = template ? template.id : data.data._id; // Sử dụng id khi cập nhật, _id khi tạo mới
        if (!templateId) {
          console.error('Không tìm thấy id hoặc _id trong phản hồi API');
          return;
        }
        navigation.navigate('CreateTemplate2', {
          templateName: templateName.trim(),
          templateId,
        });
      } else {
        console.error(
          `${template ? 'Cập nhật' : 'Tạo'} template thất bại:`,
          data.message,
        );
      }
    } catch (error) {
      console.error(
        `Lỗi khi ${template ? 'cập nhật' : 'tạo'} template:`,
        error,
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <CommonHeader
        leftActions={leftActions}
        title={template ? 'Chỉnh sửa Template' : 'Bước 1'}
        showLogo={false}
        showBackButton={true}
      />

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.createTemplateContainer}>
          <View style={styles.topSection}>
            <Text style={styles.createTitle}>
              {template ? 'Chỉnh sửa Template' : 'Đặt Tên Template'}
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Tên Template</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Nhà"
                placeholderTextColor="#B0BEC5"
                value={templateName}
                onChangeText={setTemplateName}
                autoFocus={true}
                returnKeyType="done"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Mô Tả (Không bắt buộc)</Text>
              <TextInput
                style={[styles.textInput, styles.descriptionInput]}
                placeholder="Nhập mô tả"
                placeholderTextColor="#B0BEC5"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Ảnh</Text>
              {template && existingImages.length > 0 && (
                <View style={styles.existingImagesContainer}>
                  {existingImages.map((img, index) => (
                    <View key={index} style={styles.existingImageWrapper}>
                      <Image
                        source={{
                          uri: `${Config.API_URL}/api/upload/${img}`,
                        }}
                        style={styles.existingImage}
                        resizeMode="cover"
                      />
                      <TouchableOpacity
                        style={styles.removeImageButton}
                        onPress={() => handleRemoveImage(img)}>
                        <Text style={{color: 'white', fontSize: 12}}>X</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
              <TouchableOpacity
                style={styles.imagePickerButton}
                onPress={handleSelectImage}>
                <Text style={styles.imagePickerText}>
                  {image || (template && existingImages.length > 0)
                    ? 'Thêm/Thay đổi ảnh'
                    : 'Chọn ảnh'}
                </Text>
              </TouchableOpacity>
              {image && (
                <Image
                  source={{uri: image.uri}}
                  style={styles.previewImage}
                  resizeMode="cover"
                />
              )}
            </View>
          </View>

          <View style={styles.bottomSection}>
            <View style={styles.progressContainer}>
              <Text style={styles.progressText}>1/2</Text>
              <View style={styles.progressBar}>
                <View style={styles.progressFill} />
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.continueButton,
                !templateName.trim() && styles.continueButtonDisabled,
              ]}
              onPress={handleContinue}
              disabled={!templateName.trim()}>
              <Text
                style={[
                  styles.continueButtonText,
                  !templateName.trim() && styles.continueButtonTextDisabled,
                ]}>
                Tiếp tục
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    marginTop: 59,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  backButton: {
    marginLeft: 16,
  },
  createTemplateContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  topSection: {
    flex: 1,
    paddingTop: 40,
  },
  createTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 50,
    textAlign: 'left',
  },
  inputContainer: {
    marginBottom: 40,
  },
  inputLabel: {
    fontSize: 16,
    color: '#2E7D32',
    marginBottom: 12,
    fontWeight: '600',
  },
  textInput: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    color: '#333',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  descriptionInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  imagePickerButton: {
    backgroundColor: '#E0E0E0',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  imagePickerText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  previewImage: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    marginTop: 12,
  },
  existingImagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  existingImageWrapper: {
    position: 'relative',
    marginRight: 10,
    marginBottom: 10,
  },
  existingImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 10,
    padding: 2,
  },
  bottomSection: {
    paddingBottom: 20,
  },
  progressContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    fontWeight: '500',
  },
  progressBar: {
    width: 200,
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    width: '50%',
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 2,
  },
  continueButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 25,
    paddingVertical: 16,
    alignItems: 'center',
    marginHorizontal: 0,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  continueButtonDisabled: {
    backgroundColor: '#C8E6C9',
    elevation: 0,
    shadowOpacity: 0,
  },
  continueButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  continueButtonTextDisabled: {
    color: '#A5D6A7',
  },
});

export default CreateTemplateStep1Screen;
