import React from 'react';
import { View, Text } from 'react-native';
import { AppKitButton } from '@reown/appkit-ethers-react-native';

const ConnectWalletScreen = () => {

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 18, marginBottom: 20 }}>Kết nối ví Web3</Text>
      <AppKitButton />
    </View>
  );
};

export default ConnectWalletScreen;
