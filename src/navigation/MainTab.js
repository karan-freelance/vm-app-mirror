import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React, { memo, useMemo } from 'react';
import { View, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Routes, Colors } from '@configs';
import HomeStack from '@navigation/HomeStack';
import MyWorkStack from '@navigation/MyWorkStack';
import AccountStack from '@navigation/AccountStack';
import { getBottomSpace } from 'react-native-iphone-x-helper';
import { SOURCE_ICON } from '@images';
import Theme from '@style/Theme';
import ModalVideoCall from '@components/ModalVideoCall';
import HealthFeedStack from '@navigation/HealthFeedStack';
import PrivateChatStack from '@navigation/PrivateChatStack';
import Container from '@components/Layout/Container';
import { useTheme } from '@configs/Theme';
import Layout from '@components/Layout/Layout';

const Tab = createBottomTabNavigator();
const MainTab = memo(() => {
  return (
    <Container style={{ flex: 1 }}>
      <Tab.Navigator tabBar={(props) => <MyTabBar {...props} />} screenOptions={{
        lazy: true,
      }}>
        <Tab.Screen name={Routes.HomeStack} component={HomeStack} />
        <Tab.Screen
          name={Routes.PrivateChatStack}
          component={PrivateChatStack}
        />
        <Tab.Screen name={Routes.HealthFeedStack} component={HealthFeedStack} />
        <Tab.Screen name={Routes.MyWorkStack} component={MyWorkStack} />
        <Tab.Screen name={Routes.AccountStack} component={AccountStack} />
      </Tab.Navigator>
      {/* <ModalVideoCall /> */}
    </Container>
  );
});

const MyTabBar = ({ state, descriptors, navigation }) => {
  const focusedOptions = descriptors[state.routes[state.index].key].options;

  if (focusedOptions.tabBarVisible === false) {
    return null;
  }
  return useMemo(() => {
    return (
      <Layout style={styles.container}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            options.tabBarLabel !== undefined
              ? options.tabBarLabel
              : options.title !== undefined
                ? options.title
                : route.name;

          const isFocused = state.index === index;

          const onPress = () => {
            return navigation.navigate(route.name);
          };

          const getNameIcon = () => {
            switch (index) {
              case 0:
                return isFocused ? 'home' : 'home-outline';
              case 1:
                return isFocused ? 'notification' : 'notification-outline';
              case 2:
                return isFocused ? 'new-feed' : 'new-feed-outline';
              case 3:
                return isFocused ? 'new-feed' : 'my-work-outline';
              case 4:
                return isFocused ? 'account' : 'account-outline';
              default:
                return 'home';
            }
          };
          return (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              style={styles.btn}
              key={index}
              activeOpacity={1}
            >
              <View
                style={[styles.borderButton, isFocused && styles.borderActive]}
              >
                <Image source={SOURCE_ICON[getNameIcon()]} />
              </View>
            </TouchableOpacity>
          );
        })}
      </Layout>
    );
  }, [state, descriptors, navigation]);
};

const styles = StyleSheet.create({
  btn: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: 52 + getBottomSpace(),
    paddingBottom: getBottomSpace(),
  },
  container: {
    flexDirection: 'row',
    // backgroundColor: "rgba(247, 247, 247, 0.9)",
  },
  borderButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    ...Theme.center,
  },
  borderActive: {
    backgroundColor: Colors.TealBlue20,
  },
});

export default MainTab;
