import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/Home/HomeScreen';
import CustomTabBar from '../components/ui/CustomTabBar';
import { AiIcon, HomeIcon, InfoIcon, SettingsIcon } from '../assets/icons/Icons';
import WorkManagementApp from '../screens/FarmerDailyTasks/FarmerDailyTasks';
import SettingScreen from '../screens/SettingScreen/SettingScreen';
import TemplateListScreen from '../screens/TemplateList/TemplateListScreen';
import IconDisplayScreen from '../screens/IconDisplay/IconDisplayScreen';
import AiSeasonalSuggestions from '../screens/AiSeasonalSuggestions/AiSeasonalSuggestions';
const Tab = createBottomTabNavigator();

const BottomTabNavigator = () => {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        tabBarShowLabel: true,
        tabBarActiveTintColor: '#e91e63',
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          // tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => <HomeIcon name="home" color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Wishlist"
        component={WorkManagementApp}
        options={{
          // tabBarLabel: 'Wishlist',
          tabBarIcon: ({ color, size }) => <SettingsIcon name="heart" color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Search"
        component={AiSeasonalSuggestions}
        options={{
          // tabBarLabel: 'Search',
          tabBarIcon: ({ color, size }) => <AiIcon name="search" color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingScreen}
        options={{
          // tabBarLabel: 'Setting',
          tabBarIcon: ({ color, size }) => <InfoIcon name="settings" color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;
