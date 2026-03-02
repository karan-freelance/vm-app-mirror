import React, {memo, useCallback, useContext, useState} from 'react';
import {View, StyleSheet, Image, ScrollView} from 'react-native';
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
import AccountItem from '@components/AccountItem/Index';
import {useTheme} from '@configs/Theme';
import Content from '@components/Layout/Content';
import Container from '@components/Layout/Container';
import Layout from '@components/Layout/Layout';
import scale from '@utils/scale';
import {AuthContext} from '@context/AuthContext';
import api from '@configs/api';
import RNRestart from 'react-native-restart';
import SettingItem from '@components/SettingItem';
import useCustomBack from '@hooks/useCustomBack';

export const ACCOUNT_SAMPLE = {
  id: 1,
  name: 'Martin Wallace',
  email: 'onesampleemail@doctor.plus',
  accountType: 'Prime Account',
};

const Setting = memo(() => {
  const {navigate} = useNavigation();
  const {logout, user} = useContext(AuthContext);
  const [account, setAccount] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const {theme, toggleTheme} = useTheme();

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    toggleTheme();
  };
  useCustomBack(Routes.MainTab);

  useFocusEffect(
    useCallback(() => {
      setAccount(ACCOUNT_SAMPLE);
    }, []),
  );

  const onPatientRegForm = () => {
    navigate(Routes.setting.patientFormSettings);
  };

  const onaddtherapyPackage = () => {
    navigate(Routes.setting.masterTherapyPackage);
  };

  const onuniqueIdSettings = () => {
    navigate(Routes.setting.uniqueIdSettingsList);
  };

  // Define settings items array
  const settingsItems = [
    {
      id: 1,
      name: 'Patient Registration Form',
      icon: 'account-plus',
      iconType: 'MaterialCommunityIcons',
      onPress: onPatientRegForm,
      lineBottom: true,
    },
    {
      id: 1,
      name: 'History Form Master',
      icon: 'clipboard-list-outline',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigate(Routes.setting.HistoryFormGroupList);
      },
      lineBottom: true,
    },
    {
      id: 1,
      name: 'History Form Group Visibility',
      icon: 'eye-settings-outline',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigate(Routes.setting.HistoryFormGroupVisibility);
      },
      lineBottom: true,
    },
    {
      id: 1,
      name: 'Appointment Settings',
      icon: 'calendar',
      iconType: 'Feather',
      onPress: () => {
        navigate(Routes.setting.AppointmentSetting);
      },
      lineBottom: true,
    },
    {
      id: 3,
      name: 'Therapy Category',
      icon: 'clipboard-list',
      iconType: 'FontAwesome5',
      onPress: null,
      lineBottom: true,
      onPress: () => {
        navigate(Routes.setting.TherapyCategoryList);
      },
    },
    {
      id: 2,
      name: 'Therapy',
      icon: 'meditation',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigate(Routes.setting.MasterTherapyList);
      },
      lineBottom: true,
    },
    {
      id: 4,
      name: 'Therapy Room',
      icon: 'sofa',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigate(Routes.setting.TherapyRoomList);
      },
      lineBottom: true,
    },
    {
      id: 5,
      name: 'Package',
      icon: 'gift',
      iconType: 'FontAwesome',
      onPress: onaddtherapyPackage,
      lineBottom: true,
    },
    {
      id: 5,
      name: 'Unique Number Setting',
      icon: 'cog',
      iconType: 'FontAwesome',
      onPress: onuniqueIdSettings,
      lineBottom: true,
    },
    {
      id: 6,
      name: 'Consultation Department',
      icon: 'hospital-building',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigate(Routes.setting.consultationDepartment);
      },
      lineBottom: false,
    },
    {
      id: 6,
      name: 'Sub Department',
      icon: 'hospital-building',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigate(Routes.setting.SubDepartment);
      },
      lineBottom: false,
    },
    {
      id: 8,
      name: 'Source Panel',
      icon: 'database',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigate(Routes.setting.MasterSourcePanelList);
      },
      lineBottom: false,
    },
    {
      id: 8,
      name: 'Lead Source',
      icon: 'database',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigate(Routes.setting.MasterLeadSourceList);
      },
      lineBottom: false,
    },
    {
      id: 7,
      name: 'Roles & Permissions',
      icon: 'account-group',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigate(Routes.setting.MasterRoles);
      },
    },
    {
      id: 7,
      name: 'Users',
      icon: 'account-group',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigate(Routes.setting.UserList);
      },
    },
    {
      id: 8,
      name: 'Sms & WhatsApp Settings',
      icon: 'message-text',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigate(Routes.setting.SmsWhatsappList);
      },
    },
    {
      id: 9,
      name: 'Print Template Settings',
      icon: 'printer-settings',
      iconType: 'MaterialCommunityIcons',
      onPress: () => {
        navigate(Routes.setting.PrintTemplates);
      },
    },
  ];

  const getItemStyle = (index, totalItems) => {
    if (index === 0) {
      return styles.firstView;
    } else if (index === totalItems - 1) {
      return styles.lastView;
    } else {
      return styles.middleView;
    }
  };

  const getItemBottomLine = (index, totalItems) => {
    if (index === 0) {
      return true;
    } else if (index === totalItems - 1) {
      return false;
    } else {
      return true;
    }
  };

  return (
    <Content
      style={styles.container}
      scrollEventThrottle={16}
      bounces={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contentContainerStyle}>
      <Layout style={styles.content}>
        {settingsItems.map((item, index) => (
          <SettingItem
            key={index}
            onPress={item.onPress}
            style={getItemStyle(index, settingsItems.length)}
            icon={item.icon}
            iconType={item.iconType}
            name={item.name}
            lineBottom={getItemBottomLine(index, settingsItems.length)}
          />
        ))}
      </Layout>
    </Content>
  );
});

export default Setting;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: scale(10, true),
  },
  infoView: {
    ...Theme.flexRowSpace,
    marginHorizontal: scale(24),
    marginBottom: scale(32),
  },
  avatar: {
    width: scale(64),
    height: scale(64),
    marginRight: scale(16),
  },
  icon: {
    tintColor: Colors.White,
    alignSelf: 'center',
  },
  name: {
    fontSize: scale.font(15),
    fontWeight: 'bold',
    marginBottom: scale(4),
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
    paddingRight: scale(16),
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
