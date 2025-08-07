import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import Images from '../../assets/images/Images';
import {Colors} from '../../constants/themes';
import {useNavigation} from '@react-navigation/native';

const {width, height} = Dimensions.get('window');

const Started = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      {/* Background Group 1 */}
      <Image source={Images.common.group1} style={styles.backgroundTop} />

      {/* Background Group 2 */}
      <Image source={Images.common.group2} style={styles.backgroundBottom} />

      <View style={styles.content}>
        {/* Logo Container */}
        <View style={styles.logoContainer}>
          <View style={styles.logoWrapper}>
            <Image source={Images.common.logo_login} style={styles.logo} />
          </View>
        </View>

        {/* Description Text */}
        <View style={styles.textContainer}>
          <Text style={styles.descriptionText}>
            Trong thế giới IoT, dữ liệu không chỉ là con số – đó là từa khóa vào
            hạnh vì thông. Khi công nghệ cảm biến và kết nối lên tiếc, chúng tôi
            không chỉ đo lường, mà còn hiểu và hành động thông minh, giúp doanh
            nghiệp ra quyết định nhanh, chính xác và linh hoạt.
          </Text>
        </View>

        {/* Buttons Container */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.createAccountButton}
            onPress={() => navigation.navigate('Register')}>
            <Text style={styles.createAccountText}>Create an account</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.signInButton}
            onPress={() => navigation.navigate('Login')}>
            <Text style={styles.signInText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f9ff',
    position: 'relative',
  },
  backgroundTop: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: width,
    height: height * 0.25,
    resizeMode: 'cover',
  },
  backgroundBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: width * 0.6,
    height: height * 0.3,
    resizeMode: 'cover',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    paddingVertical: 60,
    zIndex: 1,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: height * 0.15,
  },
  logoWrapper: {
    marginTop: 30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
  },
  logo: {
    width: 80,
    height: 80,
    resizeMode: 'contain',
  },
  textContainer: {
    marginVertical: 40,
    paddingHorizontal: 8,
  },
  descriptionText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#4b5563',
    textAlign: 'center',
    fontWeight: '400',
  },
  buttonContainer: {
    gap: 16,
  },
  createAccountButton: {
    backgroundColor: '#ff6b35',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    shadowColor: '#ff6b35',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  createAccountText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  signInButton: {
    backgroundColor: Colors.white,
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    shadowColor: '#ff6b35',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  signInText: {
    color: '#ff6b35',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default Started;
