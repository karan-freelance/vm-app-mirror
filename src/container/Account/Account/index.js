import React, {memo, useCallback, useContext, useMemo, useState} from 'react';
import {View, StyleSheet, Image, Linking} from 'react-native';
import Text from '@components/Text';
import {Colors, Routes} from '@configs';
import Theme from '@style/Theme';
import {AVATAR} from '@images/avatar';
import {SOURCE_ICON} from '@images';
import {getBottomSpace, getStatusBarHeight} from 'react-native-iphone-x-helper';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import ButtonIcon from '@components/Buttons/ButtonIcon';
import {ACCOUNT_IMAGE} from '@images/Account';
import ButtonText from '@components/Buttons/ButtonText';
import {useTheme} from '@configs/Theme';
import Content from '@components/Layout/Content';
import Container from '@components/Layout/Container';
import Layout from '@components/Layout/Layout';
import scale from '@utils/scale';
import {AuthContext} from '@context/AuthContext';
import api from '@configs/api';
import SettingItem from '@components/SettingItem';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import {FEATURES} from '@configs/featureFlags';
export const ACCOUNT_SAMPLE = {
  id: 1,
  name: 'Martin Wallace',
  email: 'onesampleemail@doctor.plus',
  accountType: 'Prime Account',
};

const Account = memo(() => {
  const {navigate} = useNavigation();
  const {logout, user} = useContext(AuthContext);
  const [account, setAccount] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const {toggleTheme} = useTheme();
  const software_type = user?.software_type;
  // console.log('user', user);
  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    toggleTheme();
  };

  useFocusEffect(
    useCallback(() => {
      setAccount(ACCOUNT_SAMPLE);
    }, []),
  );

  const onBankDeposit = () => navigate(Routes.BankDeposit);
  const onInviteExpert = () => navigate(Routes.AccountInviteExpert);
  const onLogout = async () => {
    try {
      const response = await api.post('logout');
      await logout();
    } catch (error) {
      // Even if backend fails, logout from app
      await logout();
    }
  };

  const labels = useMemo(() => {
    const defaultLabels = {
      nameLabel: 'Clinic Profile',
      icon: 'hospital-building',
      iconType: 'MaterialCommunityIcons',
    };

    switch (software_type) {
      case 1:
        return {
          nameLabel: 'Clinic Profile',
          icon: 'hospital-building',
          iconType: 'MaterialCommunityIcons',
        };
      case 2:
      case 3:
        return {
          nameLabel: 'Hospital Profile',
          icon: 'hospital-building',
          iconType: 'MaterialCommunityIcons',
        };
      case 4:
        return {
          nameLabel: 'College/Institution Profile',
          icon: 'school',
          iconType: 'MaterialIcons',
        };
      case 5:
        return {
          nameLabel: 'Resort Profile',
          icon: 'spa',
          iconType: 'MaterialIcons',
        };
      case 6:
        return {
          nameLabel: 'Therapist Center Profile',
          icon: 'meditation',
          iconType: 'MaterialCommunityIcons',
        };
      default:
        return defaultLabels;
    }
  }, [software_type]);

  const accountItems = [];

  if (user?.is_doctor == 1) {
    accountItems.push({
      id: 10,
      name: 'Doctor Profile',
      icon: 'stethoscope',
      iconType: 'FontAwesome5',
      onPress: () => navigate(Routes.setting.DoctorProfile),
    });
  }
  if (user?.is_admin_user == 1) {
    accountItems.push({
      id: 10,
      name: 'My Plan',
      icon: 'clipboard-list',
      iconType: 'FontAwesome5',
      onPress: () => navigate(Routes.setting.MySubscriptionPlan),
    });
  }

  // ✅ Add other common items
  accountItems.push(
    {
      id: 11,
      name: labels.nameLabel,
      icon: labels.icon,
      iconType: labels.iconType,
      onPress: () => navigate(Routes.setting.HospitalProfile),
    },
    {
      id: 1,
      name: 'Change Password',
      icon: 'key',
      iconType: 'Feather',
      onPress: () => navigate(Routes.setting.ChangePassword),
    },
  );
  if (FEATURES.ENABLE_BRANCHES) {
    accountItems.push({
      id: 1,
      name: 'Branches',
      icon: 'domain',
      iconType: 'MaterialCommunityIcons',
      onPress: () => navigate(Routes.setting.BranchList),
    });
  }
  accountItems.push(
    {
      id: 2,
      name: 'Setting',
      icon: 'cog',
      iconType: 'FontAwesome',
      onPress: () => navigate(Routes.setting.main),
    },
    // {
    //   id: 3,
    //   name: 'Dark Mode',
    //   icon: 'theme-light-dark',
    //   iconType: 'MaterialCommunityIcons',
    //   isToggle: true,
    //   switchValue: darkMode,
    //   onValueChange: toggleDarkMode,
    // },
  );

  const supportItems = [
    {
      id: 4,
      name: 'About Vaidya Manager',
      icon: 'information',
      iconType: 'MaterialCommunityIcons',
      onPress: () => Linking.openURL('https://app.vaidyamanager.com/'),
    },
    {
      id: 5,
      name: 'Help & Support',
      icon: 'help-circle-outline',
      iconType: 'MaterialCommunityIcons',
      onPress: () => Linking.openURL('https://app.vaidyamanager.com/'),
    },
    {
      id: 6,
      name: 'Privacy and Policy',
      icon: 'shield-lock-outline',
      iconType: 'MaterialCommunityIcons',
      onPress: () => Linking.openURL('https://app.vaidyamanager.com/privacy'),
    },
    {
      id: 7,
      name: 'Logout',
      icon: 'logout',
      iconType: 'MaterialCommunityIcons',
      onPress: onLogout,
    },
  ];

  const renderItem = (item, index, total) => (
    <SettingItem
      key={index}
      onPress={item.onPress}
      icon={item.icon}
      iconType={item.iconType}
      name={item.name}
      isToggle={item.isToggle}
      switchValue={item.switchValue}
      onValueChange={item.onValueChange}
      style={
        index === 0
          ? styles.firstView
          : index === total - 1
          ? styles.lastView
          : styles.middleView
      }
      lineBottom={index !== total - 1}
    />
  );

  return (
    <Content
      style={styles.container}
      scrollEventThrottle={16}
      bounces={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contentContainerStyle}>
      <Container style={styles.infoView}>
        <View style={Theme.flexRow}>
          <Image
            source={{uri: user?.profile_picture}}
            style={styles.avatar}
            resizeMode="contain"
          />
          <View>
            <Text size={15} bold marginBottom={4}>
              {user?.name}
            </Text>
            <Text style={styles.email}>{user?.email}</Text>
            <Text style={styles.type}>{account.accountType}</Text>
          </View>
        </View>
        <ButtonIcon
          icon={{name: 'edit', type: 'MaterialIcons'}}
          style={styles.icon}
          onPress={() => navigate(Routes.setting.MyProfile)}
        />
      </Container>

      <Layout style={styles.content}>
        {accountItems.map((item, i) =>
          renderItem(item, i, accountItems.length),
        )}
      </Layout>

      <Layout style={styles.content}>
        {supportItems.map((item, i) =>
          renderItem(item, i, supportItems.length),
        )}

        {/* <View style={styles.lastItem}>
          <View style={Theme.flexRow}>
            <Image style={styles.imageInvite} source={ACCOUNT_IMAGE.invite} />
            <View>
              <Text style={styles.text}>
                Invite experts and get $100 referral for you!
              </Text>
              <ButtonText
                white
                title="Invite Now!"
                titleColor={Colors.White}
                style={styles.button}
                onPress={onInviteExpert}
              />
            </View>
          </View>
        </View> */}
      </Layout>
    </Content>
  );
});

export default Account;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: getStatusBarHeight() + scale(32, true),
  },
  infoView: {
    ...Theme.flexRowSpace,
    marginHorizontal: scale(24),
    marginBottom: scale(32),
  },
  avatar: {
    width: scale(64),
    height: scale(64),
    borderRadius: scale(32),
    marginRight: scale(16),
  },
  icon: {
    tintColor: Colors.White,
    alignSelf: 'center',
  },
  email: {
    fontSize: scale.font(13),
    marginBottom: scale(8),
  },
  type: {
    fontSize: scale.font(13),
    color: Colors.GrayBlue,
  },
  content: {
    marginHorizontal: scale(24),
    marginVertical: scale(8),
    borderRadius: scale(16),
  },
  firstView: {
    ...Theme.flexRowSpace,
    paddingTop: scale(24),
    paddingHorizontal: scale(24),
    paddingBottom: scale(10),
    borderTopLeftRadius: scale(16),
    borderTopRightRadius: scale(16),
  },
  middleView: {
    ...Theme.flexRowSpace,
    paddingTop: scale(16),
    paddingHorizontal: scale(24),
    paddingBottom: scale(10),
  },
  lastView: {
    ...Theme.flexRowSpace,
    paddingTop: scale(16),
    paddingHorizontal: scale(24),
    paddingBottom: scale(10),
    borderBottomEndRadius: scale(16),
    borderBottomStartRadius: scale(16),
  },
  lastItem: {
    ...Theme.flexRowSpace,
    paddingTop: scale(16),
    paddingHorizontal: scale(24),
    paddingRight: scale(16),
    borderBottomEndRadius: scale(16),
    marginBottom: getBottomSpace(),
    borderBottomStartRadius: scale(16),
    paddingBottom: scale(40),
  },
  button: {
    width: scale(90),
    height: scale(30),
    borderRadius: scale(8),
    backgroundColor: Colors.DodgerBlue,
  },
  text: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: scale(200),
    lineHeight: scale(25),
    fontSize: scale.font(13),
  },
  contentContainerStyle: {
    paddingBottom: getBottomSpace() + scale(100),
    ...Theme.shadow,
  },
  imageInvite: {
    marginRight: scale(18),
  },
});
