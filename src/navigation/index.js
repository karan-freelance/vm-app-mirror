import React, {memo, useContext, useEffect, useState} from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import {Routes} from '@configs';
import {ActivityIndicator, StyleSheet, View} from 'react-native';
import {Colors} from '@configs';
import {getStorageData} from '@configs/authToken';
import {label} from '@configs/label';
import screenConfigs from './screenConfigs';
import {AuthContext} from '@context/AuthContext';
import { resetChatSession } from '@services/Chatservice';
const Stack = createStackNavigator();

// Define your screens configuration in an array

const RootStack = memo(() => {
  const {user, aloading} = useContext(AuthContext);
  const [initialRoute, setInitialRoute] = useState(null);

  const getInitialRoute = async () => {
    const checkLogin = await getStorageData(label.loginUser);
    if (!checkLogin) {
      const signUpStep = await getStorageData('signUpStep');
      if (signUpStep) {
        return signUpStep;
      }
      return Routes.OnBoarding;
    }
    return Routes.MainTab;
  };

  useEffect(() => {
    const fetchInitialRoute = async () => {
      try {
        const route = await getInitialRoute();
        setInitialRoute(route);
      } catch (error) {}
    };

    fetchInitialRoute();
  }, [user]);


  useEffect(() => {
    if (!user && !user?.id) {
      return;
    }
    const resetChatSessionApi = async () => {
      try {
        const response = await resetChatSession(`test-tunnel-cl-${user.id}`);
        console.log('response:', response);
      } catch (error) {
        console.error('Error resetting chat session:', error);
      }
    };
    resetChatSessionApi();
  }, [user]);

  if (aloading || !initialRoute) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="small" color={Colors.LogoColor} />
      </View>
    );
  }

  return (
    <Stack.Navigator initialRouteName={initialRoute}>
      {screenConfigs.map((screen, index) => (
        <Stack.Screen
          key={screen.name || index}
          name={screen.name}
          component={screen.component}
          options={screen.options || {}}
        />
      ))}
    </Stack.Navigator>
  );
});

export default RootStack;

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
