import React, { memo, useLayoutEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
} from 'react-native';
import Text from '@components/Text'; // Updated import to @components
import { useNavigation } from '@react-navigation/native';
import { Colors } from '@configs'; // Updated import to @configs
import Theme from '@style/Theme';
import ButtonIconHeader from '@components/ButtonIconHeader'; // Updated import to @components
import NotificationItem from '@components/Notification/NotificationItem'; // Updated import to @components
import keyExtractor from '@utils/keyExtractor'; // Updated import to @utils
import Container from '@components/Layout/Container'; // Updated import to @components
import Layout from '@components/Layout/Layout'; // Updated import to @components
import { useTheme } from '@configs/Theme'; // Updated import to @configs
import { NotificationEnum } from '@configs/Const'; // Updated import to @configs


const notificationFakeData = [
  {
    id: 0,
    type: NotificationEnum.SCHEDULE,
    content: 'You have appointment with Sarah Connor at 08:00 PM today.',
    createdTime: 'Just now',
    notRead: true,
  },
  {
    id: 1,
    type: NotificationEnum.ACCOUNT,
    content:
      'Completed your profile to be better health consults. Complete profile >',
    notRead: true,
  },
  {
    id: 2,
    type: NotificationEnum.PAYMENT,
    content: 'Add bank account to withdraw you income. Add Now >',
    notRead: true,
  },
  {
    id: 3,
    type: NotificationEnum.PHONE,
    content: 'You have voice call request from Marry Jan at 08:20 AM today.',
    createdTime: '1h ago',
    notRead: false,
  },
  {
    id: 4,
    type: NotificationEnum.MESSAGE,
    content: 'You have private message from Sandra Clair. Check it now >',
    createdTime: '4h ago',
    notRead: false,
  },
  {
    id: 5,
    type: NotificationEnum.PHONE,
    content: 'Ando Takumi has been cancel voice call request with you.',
    createdTime: 'Yesterday, 10:58 AM',
    notRead: false,
  },
  {
    id: 6,
    type: NotificationEnum.PHONE,
    content: 'Ando Takumi has been cancel voice call request with you.',
    createdTime: 'Yesterday, 2:58 AM',
    notRead: false,
  },
  {
    id: 7,
    type: NotificationEnum.PHONE,
    content: 'Ando Takumi has been cancel voice call request with you.',
    createdTime: 'Yesterday, 1:58 AM',
    notRead: false,
  },
];

const Notification = memo((props) => {
  const { setOptions, goBack } = useNavigation();
  const onEye = useCallback(() => {}, []);
  const onSetting = useCallback(() => {}, []);
  const { theme } = useTheme();
  useLayoutEffect(() => {
    setOptions({
      title: null,
      headerStyle: {
        shadowColor: 'transparent',
        backgroundColor: theme.backgroundHeader,
      },
      headerLeft: () => <ButtonIconHeader marginLeft={24} />,
      headerRight: () => (
        <View style={Theme.flexRow}>
          <ButtonIconHeader
            icon={require('images/ic_eye_on.png')}
            tintColor={Colors.DodgerBlue}
            borderColor={Colors.DodgerBlue}
            marginRight={24}
            onPress={onEye}
          />
          <ButtonIconHeader
            icon={require('images/ic_setting.png')}
            tintColor={Colors.DodgerBlue}
            marginRight={24}
            borderColor={Colors.DodgerBlue}
            onPress={onSetting}
          />
        </View>
      ),
    });
  }, [setOptions]);

  const renderItem = useCallback(
    ({ item }) => <NotificationItem {...item} />,
    [],
  );

  return (
    <Layout style={styles.container}>
      <Text size={24} lineHeight={28} bold marginLeft={24} marginBottom={22}>
        Notifications
      </Text>
      <FlatList
        data={notificationFakeData}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
      />
    </Layout>
  );
});

export default Notification;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 24,
  },
});
