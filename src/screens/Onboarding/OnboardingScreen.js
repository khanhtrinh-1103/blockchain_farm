import React, {useState, useRef, useEffect, memo} from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  FlatList,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import {MMKV} from 'react-native-mmkv';
import Button from '../../components/ui/ButtonComponent'; // Điều chỉnh đường dẫn
import {Colors, FontSizes, FontWeights, Shadows} from '../../constants/themes'; // Điều chỉnh đường dẫn
import Images from '../../assets/images/Images';
import {isUserLoggedIn} from '../../utils/auth'; // Điều chỉnh đường dẫn
import LinearGradient from 'react-native-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';

const storage = new MMKV();
const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

// Memoize renderOnboardingItem để tránh tái render không cần thiết
const RenderOnboardingItem = memo(({item}) => (
  <View style={styles.slide}>
    <View style={styles.content}>
      <View style={styles.titleContainer}>
        {item.id === 1 ? (
          <>
            <Text style={[styles.title, styles.welcomeText]}>
              {item.welcomeText}
            </Text>
            <MaskedView
              maskElement={
                <Text
                  style={[
                    styles.title,
                    styles.largeTitle,
                    {textAlign: 'center'},
                  ]}>
                  {item.title}
                </Text>
              }>
              <LinearGradient
                colors={['#2AFCFF', '#F55B07']}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}>
                <Text style={[styles.title, styles.largeTitle, {opacity: 0}]}>
                  {item.title}
                </Text>
              </LinearGradient>
            </MaskedView>
          </>
        ) : (
          <Text style={styles.title}>{item.title}</Text>
        )}
      </View>
      <View style={styles.imageContainer}>
        <Image source={item.image} style={styles.image} resizeMode="contain" />
      </View>
      {/* Thêm title mới cho trang đầu tiên */}
      {item.id === 1 && (
        <Text style={styles.firstSlideSubTitle}>
          IoT - Sức mạnh của dữ liệu thông minh.
        </Text>
      )}
      <Text
        style={[
          styles.description,
          item.id === 1 && styles.firstSlideDescription,
        ]}>
        {item.description}
      </Text>
    </View>
  </View>
));

const OnboardingScreen = ({navigation}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hasViewedAll, setHasViewedAll] = useState(false);
  const flatListRef = useRef(null);

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        const hasCompletedOnboarding = storage.getString(
          'hasCompletedOnboarding',
        );
        // const hasCompletedOnboarding = storage.delete('hasCompletedOnboarding');
        if (hasCompletedOnboarding === 'true') {
          const isLoggedIn = isUserLoggedIn();
          const targetScreen = isLoggedIn ? 'MainTab' : 'Login';
          navigation.replace(targetScreen);
        }
      } catch (error) {
        console.error('Lỗi khi kiểm tra trạng thái onboarding:', error);
      }
    };

    checkOnboardingStatus();
  }, [navigation]);

  const onboardingData = [
    {
      id: 1,
      welcomeText: 'Welcome To',
      title: 'Blockchain\nFarm',
      description:
        'Cảm nhận sự hiện đại và thông minh từ bàn tay của bạn với ứng dụng nông nghiệp tiên tiến, đơn giản và dễ hiểu với mọi người gần như quyền chủ động.',
      image: Images.common.boading1,
    },
    {
      id: 2,
      title: 'Từ cảm biến đến hành động, mọi thứ đều thông minh.',
      description:
        'Cập nhật giá cả, sản lượng và xu hướng nông sản theo thời gian thực - để bạn ra quyết định chuẩn xác và nhanh nhất.',
      image: Images.common.boading2,
    },
    {
      id: 3,
      title: 'Mạng lưới thiết bị – Hệ sinh thái thông minh.',
      description:
        'Hệ thống biểu đồ thực giản, báo cáo và dự đoán giúp bạn hiểu rõ thị trường nông sản - cần sở trực quan và chính xác.',
      image: Images.common.boading3,
    },
    {
      id: 4,
      title: 'IoT: Kết nối thông minh, vận hành tối ưu.',
      description:
        'Nhận thông báo kịp thời về thị trường biến động mạnh, dự đoán xu hướng giá để bạn quyết định đúng thời cơ.',
      image: Images.common.boading4,
    },
  ];

  const handleComplete = () => {
    try {
      storage.set('hasCompletedOnboarding', 'true');
      const isLoggedIn = isUserLoggedIn();
      const targetScreen = isLoggedIn ? 'MainTab' : 'Register';
      navigation.replace(targetScreen);
    } catch (error) {
      console.error('Lỗi khi lưu trạng thái onboarding:', error);
    }
  };

  const handleNext = () => {
    if (currentIndex < onboardingData.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      flatListRef.current?.scrollToIndex({index: nextIndex, animated: true});
      if (nextIndex === onboardingData.length - 1) {
        setHasViewedAll(true);
      }
    } else {
      handleComplete();
    }
  };

  const onViewableItemsChanged = ({viewableItems}) => {
    if (viewableItems.length > 0) {
      const newIndex = viewableItems[0].index;
      setCurrentIndex(newIndex);
      if (newIndex === onboardingData.length - 1) {
        setHasViewedAll(true);
      }
    }
  };

  const viewabilityConfig = {itemVisiblePercentThreshold: 50};

  const renderItem = ({item}) => <RenderOnboardingItem item={item} />; // Sử dụng hàm wrapper

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent
      />

      {/* Background Images */}
      <View style={styles.backgroundContainer}>
        {currentIndex === 0 ? (
          // Background riêng cho trang đầu tiên
          <>
            <Image
              source={Images.common.group3}
              style={styles.backgroundImage3}
              resizeMode="cover"
            />
            <Image
              source={Images.common.group2}
              style={styles.backgroundImage2}
              resizeMode="cover"
            />
          </>
        ) : (
          // Background cho các trang khác
          <>
            <Image
              source={Images.common.group1}
              style={styles.backgroundImage1}
              resizeMode="cover"
            />
            <Image
              source={Images.common.group2}
              style={styles.backgroundImage2}
              resizeMode="cover"
            />
          </>
        )}
      </View>

      {/* Content */}
      <View style={styles.contentWrapper}>
        <FlatList
          ref={flatListRef}
          data={onboardingData}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          scrollEnabled={true}
          initialNumToRender={1}
          maxToRenderPerBatch={1}
          windowSize={3}
          // ✅ Thêm đoạn này:
          onScrollToIndexFailed={info => {
            // Đợi FlatList render xong rồi scroll lại
            setTimeout(() => {
              flatListRef.current?.scrollToIndex({
                index: info.index,
                animated: true,
              });
            }, 300); // delay để đảm bảo item đã render
          }}
        />

        <View style={styles.bottomContainer}>
          <View style={styles.buttonContainer}>
            <Button.main
              title={
                currentIndex === onboardingData.length - 1
                  ? 'Get Started'
                  : 'Continue'
              }
              onPress={handleNext}
              style={[
                styles.nextButton,
                currentIndex === onboardingData.length - 1 &&
                  styles.getStartedButton,
              ]}
              textStyle={styles.buttonText}
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  backgroundContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  backgroundImage3: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: screenWidth,
    height: screenHeight * 0.6,
  },

  backgroundImage1: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: screenWidth,
    height: screenHeight * 0.55,
  },
  backgroundImage2: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: screenWidth,
    height: screenHeight * 0.4,
  },
  // Background cho trang đầu tiên
  firstSlideBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  firstSlideTopSection: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: screenHeight * 0.45,
    backgroundColor: '#4ECDC4', // Màu xanh gradient giống trong ảnh
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 80,
  },
  firstSlideBottomSection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: screenHeight * 0.4,
    backgroundColor: '#4ECDC4', // Màu xanh gradient giống trong ảnh
    borderTopLeftRadius: 80,
    borderTopRightRadius: 0,
  },
  contentWrapper: {
    flex: 1,
    zIndex: 1,
  },
  slide: {
    width: screenWidth,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  // Style cho content trang đầu tiên - căn trái
  firstSlideContent: {
    alignItems: 'flex-start',
    paddingLeft: 40,
    paddingRight: 60,
  },
  imageContainer: {
    flex: 0.5,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  // Style cho image container trang đầu tiên
  firstSlideImageContainer: {
    alignItems: 'flex-start',
    marginLeft: -10,
  },
  image: {
    width: screenWidth * 0.4,
    height: screenWidth * 0.4,
    maxHeight: 250,
    marginBottom: 20,
  },
  titleContainer: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  // Style cho title container trang đầu tiên - căn trái
  firstSlideTitleContainer: {
    alignItems: 'flex-start',
    width: '100%',
  },
  title: {
    fontSize: FontSizes.xxlarge,
    fontWeight: FontWeights.bold,
    color: Colors.black,
    textAlign: 'center',
    marginBottom: 110,
    lineHeight: FontSizes.xxlarge * 1.3,
  },
  // Style cho title trang đầu tiên - căn trái
  firstSlideTitle: {
    textAlign: 'left',
    marginBottom: 80,
  },
  largeTitle: {
    fontSize: 40,
    lineHeight: 50,
  },
  welcomeText: {
    fontSize: FontSizes.xxlarge,
    fontWeight: FontWeights.bold,
    color: Colors.black,
    textAlign: 'center',
    marginBottom: 10,
  },
  // Style cho subtitle mới của trang đầu tiên
  firstSlideSubTitle: {
    fontSize: FontSizes.large,
    fontWeight: FontWeights.bold,
    color: Colors.black,
    textAlign: 'left',
    marginBottom: 15,
    alignSelf: 'flex-start',
  },
  description: {
    fontSize: FontSizes.regular,
    fontWeight: FontWeights.regular,
    color: Colors.black,
    textAlign: 'center',
    lineHeight: FontSizes.regular * 1.5,
    paddingHorizontal: 10,
  },
  // Style cho description trang đầu tiên - căn trái
  firstSlideDescription: {
    textAlign: 'left',
    paddingHorizontal: 0,
    alignSelf: 'flex-start',
    fontSize: FontSizes.small,
    lineHeight: FontSizes.small * 1.6,
  },
  bottomContainer: {
    paddingHorizontal: 30,
    paddingBottom: 40,
    alignItems: 'center',
    zIndex: 2,
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
  },
  nextButton: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.black,
    paddingVertical: 18, // Tăng từ 14 lên 18 để cao hơn
    paddingHorizontal: 40,
    borderRadius: 25,
    width: '80%',
    minHeight: 55, // Thêm chiều cao tối thiểu
    ...Shadows.medium,
  },
  getStartedButton: {
    backgroundColor: Colors.primary,
  },
  buttonText: {
    color: Colors.white,
    fontSize: FontSizes.regular,
    fontWeight: FontWeights.bold,
  },
});

export default OnboardingScreen;
