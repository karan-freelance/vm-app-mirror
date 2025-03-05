import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import React, {memo, useMemo} from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  Dimensions,
} from 'react-native';
import {Routes, Colors} from '@configs';
import HomeStack from '@navigation/HomeStack';
import MyWorkStack from '@navigation/MyWorkStack';
import AccountStack from '@navigation/AccountStack';
import {getBottomSpace} from 'react-native-iphone-x-helper';
import {SOURCE_ICON} from '@images';
import Theme from '@style/Theme';
import ModalVideoCall from '@components/ModalVideoCall';
import HealthFeedStack from '@navigation/HealthFeedStack';
import PrivateChatStack from '@navigation/PrivateChatStack';
import PatientStack from '@navigation/PatientStack';
import Container from '@components/Layout/Container';
import {useTheme} from '@configs/Theme';
import Layout from '@components/Layout/Layout';
import Text from '@components/Text';
import {ScrollView} from 'react-native-gesture-handler';
import scale from '../utils/scale';
import {useNavigation} from '@react-navigation/native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
const SCREEN_WIDTH = Dimensions.get('window').width;
const TABS_VISIBLE = 5; // Number of tabs visible on the screen at a time
const TAB_WIDTH = SCREEN_WIDTH / TABS_VISIBLE; // Dynamic width for each tab
const Tab = createBottomTabNavigator();
const MainTab = memo(() => {
  const {navigate} = useNavigation();
  return (
    <Container style={{flex: 1}}>
      <Tab.Navigator
        tabBar={props => <MyTabBar {...props} />}
        screenOptions={{
          lazy: true,
        }}>
        <Tab.Screen name={Routes.HomeStack} component={HomeStack} />
        <Tab.Screen
          name={Routes.PatientStack}
          component={PatientStack}
          options={{
            headerTitle: 'Patients',
            headerRight: () => (
              <TouchableOpacity
                style={styles.headerButton}
                onPress={() => navigate(Routes.PatientCreate)}>
                <Text size={14} bold={true} style={styles.headerButtonText}>
                  + Add Patient
                </Text>
              </TouchableOpacity>
            ),
          }}
        />
        <Tab.Screen name={Routes.HealthFeedStack} component={HealthFeedStack} />
        <Tab.Screen name={Routes.MyWorkStack} component={MyWorkStack} />
        <Tab.Screen name={Routes.AccountStack} component={AccountStack} />
      </Tab.Navigator>
      {/* <ModalVideoCall /> */}
    </Container>
  );
});

const MyTabBar = ({state, descriptors, navigation}) => {
  const focusedOptions = descriptors[state.routes[state.index].key].options;

  if (focusedOptions.tabBarVisible === false) {
    return null;
  }
  return useMemo(() => {
    return (
      <View style={styles.container}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContainer}
          contentInset={{left: 20, right: 20}}>
          {state.routes.map((route, index) => {
            const {options} = descriptors[route.key];
            const isFocused = state.index === index;

            const onPress = () => {
              return navigation.navigate(route.name);
            };

            const getNameIcon = () => {
              switch (index) {
                case 0:
                  return 'home';
                case 1:
                  return 'user';
                case 2:
                  return 'pie-chart';
                case 3:
                  return 'server';
                case 4:
                  return 'vcard';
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
                style={[styles.btn, {width: TAB_WIDTH}]} // Dynamically set tab width
                key={index}
                activeOpacity={1}>
                <View
                  style={[
                    styles.borderButton,
                    isFocused && styles.borderActive,
                  ]}>
                  {/* <Image
                    source={SOURCE_ICON[getNameIcon()]}
                    style={styles.icon} // Style for image
                    resizeMode="contain"
                  /> */}
                  <FontAwesome
                    name={getNameIcon()}
                    size={24}
                    color={
                      isFocused ? Colors.LogoColor : Colors.LogoColorLightShade
                    }
                    style={styles.icon}
                  />
                  <Text
                    bold={true}
                    style={[
                      styles.tabLabel,
                      {color: isFocused ? Colors.LogoColor : Colors.GrayDark},
                    ]}>
                    {route.name}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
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
  headerButton: {
    marginRight: scale(10), // Align the button to the right
    paddingVertical: scale(8),
    paddingHorizontal: scale(12),
    backgroundColor: Colors.TiffanyBlue,
    borderRadius: scale(8),
  },
  headerButtonText: {
    color: '#FFF',
  },
  container: {
    flexDirection: 'row',
    backgroundColor: 'rgba(247, 247, 247, 0.9)',
  },
  scrollContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  borderButton: {
    width: 52,
    height: 52,
    borderRadius: 12,
    ...Theme.center,
  },
  borderActive: {
    backgroundColor: Colors.TealBlue20,
  },
  icon: {
    width: 24, // Adjust icon size
    height: 24,
    marginBottom: 4, // Space between image and text
  },
  tabLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
});

export default MainTab;
