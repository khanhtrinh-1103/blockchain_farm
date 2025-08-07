import React from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  ImageBackground,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Images from '../../assets/images/Images';
import { LogoIcon, GoBackIcon } from '../../assets/icons/Icons';

const CommonHeader = ({
  showLogo = false,
  showBackButton = false,
  title = '',
  rightActions = [],
}) => {
  const navigation = useNavigation();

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
          {showBackButton && (
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <GoBackIcon name="arrow-back-outline" size={2} color="white" />
            </TouchableOpacity>
          )}
          {showLogo && (
            <LogoIcon name="snow-outline" size={28} color="white" style={styles.logo} />
          )}
          {title && (
            <Text style={[styles.title, (showBackButton || showLogo) && styles.titleWithElements]}>
              {title}
            </Text>
          )}
        </View>
        <View style={styles.headerRight}>
          {rightActions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={action.style || styles.actionButton}
              onPress={action.onPress}
            >
              {action.icon ? (
                action.icon
              ) : (
                <Text style={styles.actionText}>{action.label}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  headerBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: -1,
    height: 300,
    width: '100%',
  },
  header: {
    marginTop: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    zIndex: 1,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  logo: {
    marginRight: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  titleWithElements: {
    marginLeft: 10, // Khoảng cách khi có nút quay lại hoặc logo
  },
  actionButton: {
    padding: 5,
  },
  actionText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default CommonHeader;