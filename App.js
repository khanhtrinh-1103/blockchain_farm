// App.js
import 'react-native-gesture-handler';
import * as React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import MainNavigator from './src/navigations/MainNavigator';
import { ChatBotProvider } from './src/components/ChatBot/ChatBotContext';
import { AppKit } from '@reown/appkit-ethers-react-native';

import './src/Metamask/appKit';
import FlashMessage from 'react-native-flash-message';

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <ChatBotProvider>
          <FlashMessage position="top" />
          <MainNavigator />
          <AppKit/>
        </ChatBotProvider>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}