import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ImageBackground,
  StatusBar,
  Alert,
  ActivityIndicator,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import {useNavigation} from '@react-navigation/native';
import {getUserProfile, updateUserProfile} from '../../utils/auth';
import {GoBackIcon} from '../../assets/icons/Icons';
import Images from '../../assets/images/Images';
import Config from 'react-native-config';
import {Colors} from '../../constants/themes';

const UpdateProfileScreen = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [originalData, setOriginalData] = useState(null);
  const [avatar, setAvatar] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    userName: '',
    email: '',
    phone: '',
    yearOfBirth: '',
    address: '',
    gender: 'other',
    nationality: '',
  });

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      const result = await getUserProfile();
      if (result.success) {
        const profile = result.data;
        console.log('Loaded profile data:', profile); // Debug: Kiểm tra dữ liệu từ API
        const userData = {
          fullName: profile.fullName || '',
          userName: profile.userName || '',
          email: profile.email || '',
          phone: profile.phone || '',
          yearOfBirth: profile.yearOfBirth?.toString() || '', // Chuyển số thành chuỗi
          address: profile.address || '',
          gender: profile.gender || 'other',
          nationality: profile.nationality || '',
        };
        setFormData(userData);
        setOriginalData(userData);
        setAvatar(profile.avatar);
        console.log('Set formData:', userData); // Debug: Kiểm tra dữ liệu sau khi set
      } else {
        Alert.alert('Lỗi', result.message);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Lỗi', 'Không thể tải thông tin tài khoản');
    } finally {
      setLoading(false);
    }
  };

  const hasDataChanged = () => {
    if (!originalData) {
      return false;
    }
    if (avatar && avatar.uri) {
      return true;
    }
    return Object.keys(formData).some(key => {
      const currentValue = formData[key]?.toString().trim() || '';
      const originalValue = originalData[key]?.toString().trim() || '';
      return currentValue !== originalValue;
    });
  };

  const handleSelectImage = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 500,
      maxHeight: 500,
    };

    launchImageLibrary(options, response => {
      if (response.didCancel) {
        return;
      }
      if (response.error) {
        Alert.alert('Lỗi', 'Không thể chọn ảnh');
        return;
      }
      if (response.assets && response.assets[0]) {
        const asset = response.assets[0];
        setAvatar({
          uri: asset.uri,
          type: asset.type,
          fileName: asset.fileName,
        });
      }
    });
  };

  const handleUpdateProfile = async () => {
    try {
      if (!formData.fullName.trim()) {
        Alert.alert('Lỗi', 'Vui lòng nhập họ và tên');
        return;
      }

      if (!formData.userName.trim()) {
        Alert.alert('Lỗi', 'Vui lòng nhập tên đăng nhập');
        return;
      }

      setUpdating(true);

      const updateData = {
        fullName: formData.fullName.trim(),
        userName: formData.userName.trim(),
        email: formData.email.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        yearOfBirth: formData.yearOfBirth.trim() || undefined,
        address: formData.address.trim() || undefined,
        gender: formData.gender,
        nationality: formData.nationality.trim() || undefined,
      };

      // Thêm avatar vào updateData nếu có
      if (avatar && avatar.uri) {
        updateData.avatar = avatar;
      }

      // Loại bỏ các trường rỗng hoặc undefined, giữ yearOfBirth nếu có
      Object.keys(updateData).forEach(key => {
        if (
          key !== 'yearOfBirth' &&
          (updateData[key] === '' || updateData[key] === undefined)
        ) {
          delete updateData[key];
        }
      });

      console.log('Cập nhật hồ sơ với dữ liệu:', updateData);

      const result = await updateUserProfile(updateData);

      if (result.success) {
        if (result.data?.avatar) {
          setAvatar({uri: result.data.avatar});
        }

        if (
          updateData.phone &&
          updateData.phone !== originalData?.phone &&
          result.data?.otp
        ) {
          navigation.navigate('OtpVerification', {
            userId: result.data.userId || result.data._id,
            verifyType: 'verify-phone-again',
            phone: updateData.phone,
            otp: result.data.otp,
            onSuccess: async () => {
              const updateResult = await updateUserProfile({
                ...updateData,
                verify: true,
              });
              if (updateResult.success) {
                Alert.alert(
                  'Thành công',
                  'Cập nhật thông tin và xác thực OTP thành công',
                  [{text: 'OK', onPress: () => navigation.goBack()}],
                );
              } else {
                Alert.alert(
                  'Lỗi',
                  updateResult.message || 'Không thể hoàn tất cập nhật',
                );
              }
            },
          });
        } else {
          Alert.alert(
            'Thành công',
            result.message || 'Cập nhật thông tin thành công',
            [{text: 'OK', onPress: () => navigation.goBack()}],
          );
        }
      } else {
        Alert.alert('Lỗi', result.message || 'Không thể cập nhật thông tin');
      }
    } catch (error) {
      console.error('Lỗi cập nhật hồ sơ:', error);
      Alert.alert('Lỗi', 'Đã xảy ra lỗi khi cập nhật thông tin');
    } finally {
      setUpdating(false);
    }
  };

  const handleInputChange = (field, value) => {
    let updatedValue = value;
    if (field === 'yearOfBirth') {
      updatedValue = value.replace(/[^0-9]/g, '').slice(0, 4);
      console.log(`Year of Birth input: ${updatedValue}`); // Debug input
    }
    setFormData(prev => ({
      ...prev,
      [field]: updatedValue,
    }));
  };

  const handleGenderSelect = gender => {
    setFormData(prev => ({
      ...prev,
      gender: gender,
    }));
  };

  if (loading) {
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
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <GoBackIcon name="arrow-back-outline" size={28} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Cập nhật thông tin</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00C638" />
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
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <GoBackIcon name="arrow-back-outline" size={28} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cập nhật thông tin</Text>
      </View>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          {/* Avatar Section */}
          <View style={styles.avatarSection}>
            <TouchableOpacity
              style={styles.avatarContainer}
              onPress={handleSelectImage}>
              <Image
                source={
                  avatar && avatar.uri
                    ? {uri: avatar.uri}
                    : avatar
                    ? {
                        uri: `${
                          Config.API_URL
                        }/api/upload/${avatar}?t=${Date.now()}`,
                      }
                    : Images.common.profile1
                }
                style={styles.avatar}
              />
              <View style={styles.avatarOverlay}>
                <Text style={styles.avatarOverlayText}>📷</Text>
              </View>
            </TouchableOpacity>
            <Text style={styles.avatarHint}>Nhấn để thay đổi ảnh đại diện</Text>
          </View>
          <View style={styles.form}>
            {/* Input Fields */}
            {[
              {key: 'fullName', label: 'Họ tên', required: true},
              {key: 'userName', label: 'Tên đăng nhập', required: true},
              {key: 'email', label: 'Email'},
              {key: 'phone', label: 'Số điện thoại'},
              {key: 'yearOfBirth', label: 'Năm sinh'},
              {key: 'address', label: 'Địa chỉ', multiline: true},
              {key: 'nationality', label: 'Quốc tịch'},
            ].map(field => (
              <View key={field.key} style={styles.inputGroup}>
                <Text style={styles.label}>
                  {field.label}
                  {field.required && <Text style={styles.required}> *</Text>}
                </Text>
                <TextInput
                  style={[styles.input, field.multiline && styles.textArea]}
                  value={formData[field.key] || ''} // Đảm bảo giá trị là chuỗi
                  onChangeText={text => handleInputChange(field.key, text)}
                  placeholder={`Nhập ${field.label.toLowerCase()}`}
                  placeholderTextColor="#999"
                  multiline={field.multiline}
                  numberOfLines={field.multiline ? 3 : 1}
                  keyboardType={
                    field.key === 'email'
                      ? 'email-address'
                      : field.key === 'phone'
                      ? 'phone-pad'
                      : field.key === 'yearOfBirth'
                      ? 'numeric'
                      : 'default'
                  }
                  autoCapitalize={field.key === 'email' ? 'none' : 'sentences'}
                />
              </View>
            ))}

            {/* Gender Selector */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Giới tính</Text>
              <View style={styles.genderContainer}>
                {['male', 'female', 'other'].map(gender => (
                  <TouchableOpacity
                    key={gender}
                    style={[
                      styles.genderButton,
                      formData.gender === gender && styles.genderButtonActive,
                    ]}
                    onPress={() => handleGenderSelect(gender)}>
                    <Text
                      style={[
                        styles.genderButtonText,
                        formData.gender === gender &&
                          styles.genderButtonTextActive,
                      ]}>
                      {gender === 'male'
                        ? 'Nam'
                        : gender === 'female'
                        ? 'Nữ'
                        : 'Khác'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Update Button */}
            <TouchableOpacity
              style={[
                styles.updateButton,
                updating && styles.updateButtonDisabled,
              ]}
              onPress={handleUpdateProfile}
              disabled={updating}>
              {updating ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text style={styles.updateButtonText}>
                  📱 Cập nhật thông tin
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 270,
    zIndex: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 20,
    zIndex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginLeft: 20,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    marginTop: 30,
  },
  scrollContent: {
    paddingBottom: 40,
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
  form: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  inputGroup: {
    marginBottom: 20,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 10,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#00C638',
  },
  avatarOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#00C638',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  avatarOverlayText: {
    fontSize: 12,
    color: 'white',
  },
  avatarHint: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  required: {
    color: '#FF5722',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  genderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  genderButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#FAFAFA',
    marginHorizontal: 5,
    alignItems: 'center',
  },
  genderButtonActive: {
    backgroundColor: '#00C638',
    borderColor: '#00C638',
  },
  genderButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  genderButtonTextActive: {
    color: 'white',
    fontWeight: '600',
  },
  updateButton: {
    backgroundColor: '#00C638',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  updateButtonDisabled: {
    backgroundColor: '#A0A0A0',
    opacity: 0.6,
  },
  updateButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default UpdateProfileScreen;
