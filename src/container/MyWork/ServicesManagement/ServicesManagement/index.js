import { useFocusEffect, useNavigation } from '@react-navigation/native';
import ButtonIconHeader from '@components/ButtonIconHeader';
import { Colors, Routes } from '@configs';
import React, { memo, useCallback, useLayoutEffect, useState } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import Text from '@components/Text';
import { SOURCE_ICON } from '@images';
import ServicesManagementItem from '@components/ServiceManagementItem';
import { FlatList } from 'react-native-gesture-handler';
import keyExtractor from '@utils/keyExtractor';
import { height } from '@configs/Const';
import { useTheme } from '@configs/Theme';
import Container from '@components/Layout/Container';


const ServicesManagementData = [
  {
    id: 0,
    icon: SOURCE_ICON.typeMessage,
    name: 'Send Message',
    description:
      'Send multiple messages/attachments. Get first response within 4 hours.',
    price: 'Starting from $45 per visit',
    route: Routes.SendMessage,
  },
  {
    id: 1,
    icon: SOURCE_ICON.typeVideo,
    name: 'Video/Voice/Live Chat',
    description:
      '30 minutes call durations . Get first response within 30 mins.',
    price: 'Starting from $45 per visit',
  },
  {
    id: 2,
    icon: SOURCE_ICON.typeAppointment,
    name: 'Online Appointment',
    description:
      'Check available time and schedule an online appointment with doctor and consult via call.',
    price: 'Starting from $45 per visit',
    route: Routes.OnlineAppointment,
  },
];

export default memo(() => {
  const { setOptions } = useNavigation();
  const [service, setService] = useState([]);

  useFocusEffect(
    useCallback(() => {
      setService(ServicesManagementData);
    }, []),
  );
  const { theme } = useTheme();

  useLayoutEffect(() => {
    setOptions({
      title: null,
      headerStyle: {
        shadowColor: 'transparent',
        backgroundColor: theme.background,
        elevation: 0,
      },
      headerLeft: () => <ButtonIconHeader marginLeft={24} />,
    });
  });

  const renderServiceManagementItem = useCallback(({ item }) => {
    return <ServicesManagementItem {...item} />;
  }, []);

  return (
    <Container style={styles.container}>
      <Text
        marginTop={24}
        marginHorizontal={24}
        marginBottom={32}
        bold
        size={24}
      >
        Services Manager
      </Text>
      <FlatList
        data={service}
        renderItem={renderServiceManagementItem}
        keyExtractor={keyExtractor}
        scrollEventThrottle={16}
        contentContainerStyle={{
          paddingBottom: 24,
        }}
      />
    </Container>
  );
});
const styles = StyleSheet.create({
  container: {
    height: height,
  },
  imageLeft: {
    position: 'absolute',
    top: 24,
    left: 24,
  },
  imageRight: {
    position: 'absolute',
    top: 24,
    right: 24,
  },
  contentView: {
    backgroundColor: Colors.White,
    marginHorizontal: 24,
    marginBottom: 16,
    borderRadius: 16,
    paddingVertical: 24,
    paddingLeft: 64,
  },
});
