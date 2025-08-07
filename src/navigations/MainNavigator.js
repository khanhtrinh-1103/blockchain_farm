import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BottomTabNavigator from './BottomTabNavigator';
import NoBottontabNavigator from './NoBottontabNavigator';

const Stack = createNativeStackNavigator();

const MainNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="NoBottontabNavigator"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="NoBottontabNavigator" component={NoBottontabNavigator} />
      <Stack.Screen name="MainTab" component={BottomTabNavigator} />
    </Stack.Navigator>
  );
};

export default MainNavigator;