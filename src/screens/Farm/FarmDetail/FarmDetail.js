import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  ImageBackground,
  SafeAreaView,
} from 'react-native';
import { getFarmById } from '../../../utils/apiFarm';
import { useRoute } from '@react-navigation/native';
import Images from '../../../assets/images/Images';
import styles from './Style';
import CommonHeader from '../../../components/layout/header';

const FarmDetail = ({ navigation }) => {
  const route = useRoute();
  const { farm } = route.params || {};
  const [farmData, setFarmData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeFarmData = async () => {
      if (!farm) {
        setFarmData(null);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        let farmToUse = farm;
        if (!farm?._id) {
          farmToUse = await getFarmById(farm._id);
          if (!farmToUse?._id) {
            console.warn('⚠️ Không có dữ liệu trang trại hợp lệ:', farmToUse);
            setFarmData(null);
            return;
          }
        }
        setFarmData(farmToUse);
      } catch (error) {
        console.error('❌ Lỗi khi lấy chi tiết trang trại:', error.response?.data || error.message);
        setFarmData(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeFarmData();
  }, [farm]);

  const renderImage = (imageUri, style) => (
    <Image source={{ uri: imageUri }} style={style} resizeMode="cover" />
  );

  const InfoRow = ({ label, value, isLast = false }) => (
    <View style={[styles.infoRow, isLast && styles.infoRowLast]}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );

  const renderImageGallery = () => (
    <View style={styles.imageGallery}>
      {farmData.image?.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {farmData.image.slice(1).map((img, index) => (
            <View key={index}>
              {renderImage(img, styles.galleryImage)}
            </View>
          ))}
        </ScrollView>
      ) : (
        renderImage('default.jpg', styles.galleryImage)
      )}
    </View>
  );

  const renderFarmInfo = () => {

    return (
      <View style={styles.farmInfo}>
        <View style={styles.titleSection}>
          <Text style={styles.farmTitle}>{farmData.nameFarm }</Text>
          <View style={styles.farmIdBadge}>
            <Text style={styles.farmIdText}>#{farmData._id?.slice(-6) }</Text>
          </View>
        </View>

        <View style={styles.infoSection}>
          <InfoRow label="Quốc gia" value={farmData.country } />
          <InfoRow label="Vị trí" value={farmData.location || 'Chưa cập nhật'} />
          <InfoRow label="Diện tích" value={farmData.area}  />
        </View>

        {renderImageGallery()}

        <View style={styles.descriptionSection}>
          <Text style={styles.sectionTitle}>Mô tả</Text>
          <Text style={styles.description}>
            {farmData.description || 'Chưa có mô tả chi tiết'}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.processButton}
          onPress={() =>
            navigation.navigate('Agricultural', {
              farmData: farmData, // Truyền toàn bộ farmData thay vì chỉ nameFarm và images
            })
          }>
          <Text style={styles.processButtonText}>Quy trình nông nghiệp</Text>
          <View style={styles.buttonIcon}>
            <Text style={styles.buttonIconText}>→</Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const LoadingView = () => (
    <ImageBackground source={Images.common.farm} style={styles.backgroundImage}>
      <SafeAreaView style={styles.container}>
        <CommonHeader showBackButton title="Chi tiết" navigation={navigation} />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Đang tải...</Text>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );

  const EmptyView = () => (
    <ImageBackground source={Images.common.farm} style={styles.backgroundImage}>
      <SafeAreaView style={styles.container}>
        <CommonHeader showBackButton title="Chi tiết" navigation={navigation} />
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>Không tìm thấy trang trại</Text>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );

  if (isLoading) return <LoadingView />;
  if (!farmData) return <EmptyView />;

  return (
    <ImageBackground source={Images.common.farm} style={styles.backgroundImage}>
      <SafeAreaView style={styles.container}>
        <CommonHeader showBackButton title="Chi tiết" navigation={navigation} styles={styles.header}/>
        <ScrollView style={styles.contentContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.heroSection}>
            {renderImage(
                  farmData.image?.length > 0
                    ? farmData.image[0]
                    : 'default.jpg',
                  styles.heroImage,
                )}
          </View>
          {renderFarmInfo()}
        </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default FarmDetail;
