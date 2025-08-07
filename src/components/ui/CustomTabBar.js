import React, {useEffect, useRef, useCallback, memo} from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Text,
  Easing,
} from 'react-native';
import { isUserLoggedIn } from '../../utils/auth';

const styles = StyleSheet.create({
  tabBarContainer: {
    paddingTop: 0,
    flexDirection: 'row',
    height: 80,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    backgroundColor: '#fff',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tabButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    marginTop: 4,
  },
});

// Hàm animation độc lập
const animateTab = (value, isFocused) => {
  Animated.timing(value, {
    toValue: isFocused ? 1.35 : 1,
    duration: 200,
    easing: Easing.out(Easing.quad),
    useNativeDriver: true,
  }).start();
};

const CustomTabBar = ({state, descriptors, navigation}) => {
  // Khởi tạo animatedValues với số lượng cố định dựa trên state.routes ban đầu
  const animatedValues = useRef(
    state.routes.map(
      () =>
        new Animated.Value(
          state.index === state.routes.indexOf(state.routes[0]) ? 1.35 : 1,
        ),
    ),
  ).current;

  // Memo hóa hàm onPress
  const onPress = useCallback(
    (route, index) => {
      const isHome = route.name === 'Home'; // tên tab Home

      if (!isHome && !isUserLoggedIn()) {
        navigation.navigate('NoBottontabNavigator', { screen: 'Started' });
        return;
      }

      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });

      if (!event.defaultPrevented) {
        navigation.navigate(route.name);
      }

      // Animation
      Animated.spring(animatedValues[index], {
        toValue: 1.35,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }).start();
    },
    [navigation, animatedValues],
  );

  // Chỉ cập nhật animation khi state.index thay đổi
  useEffect(() => {
    animatedValues.forEach((value, index) => {
      if (index === state.index) {
        animateTab(value, true);
      } else if (value._value !== 1) {
        animateTab(value, false);
      }
    });
  }, [state.index, animatedValues]);

  return (
    <View style={styles.tabBarContainer}>
      {state.routes.map((route, index) => {
        const {options} = descriptors[route.key];
        const label = options.tabBarLabel ?? route.name;
        const isFocused = state.index === index;

        // Hợp nhất logic cho tabBarButton và tab thông thường
        const TabComponent = options.tabBarButton || TouchableOpacity;

        return (
          <TabComponent
            key={route.key}
            onPress={() => onPress(route, index)}
            style={[styles.tabButton, options.tabBarButton && {flex: 1}]}
            activeOpacity={options.tabBarButton ? undefined : 0.7}>
            <Animated.View
              style={{transform: [{scale: animatedValues[index]}]}}>
              {options.tabBarIcon({
                color: isFocused ? '#46C586' : '#aaa',
                size: 28,
              })}
            </Animated.View>
            {/* {label && (
              <Text
                style={[
                  styles.label,
                  { color: isFocused ? '#e91e63' : '#aaa' },
                ]}
              >
                {label}
              </Text>
            )} */}
          </TabComponent>
        );
      })}
    </View>
  );
};

export default memo(CustomTabBar);
