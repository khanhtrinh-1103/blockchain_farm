import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { routerNoBottomtab } from './routers/routeNoBottomtab';

const Stack = createNativeStackNavigator();

const NoBottontabNavigator = () => {
  return (
    <Stack.Navigator initialRouteName={routerNoBottomtab[0].name}>
      {routerNoBottomtab.map((router) => (
        <Stack.Screen
          key={router.name}
          name={router.name}
          component={router.component}
          options={router.options}
        />
      ))}
    </Stack.Navigator>
  );
};

export default NoBottontabNavigator;
