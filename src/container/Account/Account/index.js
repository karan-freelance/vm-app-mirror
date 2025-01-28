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
  const {theme, toggleTheme} = useTheme();

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    toggleTheme();
  };

  useFocusEffect(
    useCallback(() => {
      setAccount(ACCOUNT_SAMPLE);
    }, []),
  );

  const onBankDeposit = () => {
    navigate(Routes.BankDeposit);
  };

  const onInviteExpert = () => {
    navigate(Routes.AccountInviteExpert);
  };
  const onLogout = async () => {
    try {
      const response = await api.post('logout');
      await logout();
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  const onEditButton = () => {};

  return (
    <Content
      style={styles.container}
      scrollEventThrottle={16}
      bounces={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contentContainerStyle}>
      <Container style={styles.infoView}>
        <View style={Theme.flexRow}>
          <Image source={AVATAR.wallace} style={styles.avatar} />
          <View>
            <Text size={15} bold marginBottom={4}>
              {user?.name}
            </Text>
            <Text style={styles.email}>{user?.email}</Text>
            <Text style={styles.type}>{account.accountType}</Text>
          </View>
        </View>
        <ButtonIcon icon="edit" style={styles.icon} onPress={onEditButton} />
      </Container>
      <Layout style={styles.content}>
        <AccountItem
          onPress={onBankDeposit}
          style={styles.firstView}
          icon={SOURCE_ICON.payment}
          name="Bank Deposit"
          lineBottom
        />
        <AccountItem
          style={styles.middleView}
          icon={SOURCE_ICON.setting}
          name="Setting"
          lineBottom
        />
        <AccountItem
          style={styles.lastView}
          icon={SOURCE_ICON.themeMode}
          name="Dark Mode"
          isToggle={true}
          switchValue={darkMode}
          onPress={toggleDarkMode}
          onValueChange={toggleDarkMode}
        />
      </Layout>
      <Layout style={styles.content}>
        <AccountItem
          style={styles.firstView}
          icon={SOURCE_ICON.home}
          name="About Doctor Plus"
          lineBottom
        />
        <AccountItem
          style={styles.middleView}
          icon={SOURCE_ICON.help}
          lineBottom
          name="Help & Support"
        />
        <AccountItem
          style={styles.middleView}
          lineBottom
          icon={SOURCE_ICON.term}
          name="Privacy and Policy"
        />
        <AccountItem
          style={styles.middleView}
          lineBottom
          icon={SOURCE_ICON.sideEffect}
          name="Logout"
          onPress={onLogout}
        />
        <View style={styles.lastItem}>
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
        </View>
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
    marginHorizontal: 24,
    marginBottom: 32,
  },
  avatar: {
    width: 64,
    height: 64,
    marginRight: 16,
  },
  icon: {
    tintColor: Colors.White,
    alignSelf: 'center',
  },
  name: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  email: {
    fontSize: 13,
    marginBottom: 8,
  },
  type: {
    fontSize: 13,
    color: Colors.GrayBlue,
  },
  content: {
    marginHorizontal: 24,
    marginVertical: 8,
    borderRadius: 16,
  },
  firstView: {
    ...Theme.flexRowSpace,

    paddingTop: 24,
    paddingHorizontal: 24,
    paddingBottom: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  middleView: {
    ...Theme.flexRowSpace,

    paddingTop: 16,
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  lastView: {
    ...Theme.flexRowSpace,
    paddingTop: 16,
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingRight: 16,
    borderBottomEndRadius: 16,
    borderBottomStartRadius: 16,
  },
  lastItem: {
    ...Theme.flexRowSpace,
    paddingTop: 16,
    paddingHorizontal: 24,
    paddingRight: 16,
    borderBottomEndRadius: 16,
    marginBottom: getBottomSpace(),
    borderBottomStartRadius: 16,
    paddingBottom: 40,
  },
  button: {
    width: 90,
    height: 30,
    borderRadius: 8,
    backgroundColor: Colors.DodgerBlue,
  },
  text: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 200,
    lineHeight: 25,
  },
  contentContainerStyle: {
    paddingBottom: getBottomSpace() + 100,
    ...Theme.shadow,
  },
  imageInvite: {
    marginRight: 18,
  },
});
