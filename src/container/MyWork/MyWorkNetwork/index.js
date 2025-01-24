import { useFocusEffect, useNavigation } from '@react-navigation/native';
import ButtonIconHeader from '@components/ButtonIconHeader';
import { Colors, Routes } from '@configs';
import { SOURCE_ICON } from '@images';
import { AVATAR } from '@images/avatar';
import React, { memo, useCallback, useLayoutEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import Text from '@components/Text';
import { FlatList } from 'react-native-gesture-handler';
import MyWorkNetworkItem from '@components/MyWorkNetworkItem';
import keyExtractor from '@utils/keyExtractor';
import ButtonIcon from '@components/Buttons/ButtonIcon';
import { getBottomSpace } from 'react-native-iphone-x-helper';
import { useTheme } from '@configs/Theme';
import Container from '@components/Layout/Container';


const NETWORK_SAMPLE_DATA = [
  {
    id: 0,
    avatar: AVATAR.doctor1,
    name: 'Dr. Jordan Singleton',
    faculty: 'Physical Medicine & Rehability',
    address: 'Sun City, AZ 85351',
    rating: 4.6,
    review: 122,
    online: true,
  },
  {
    id: 1,
    avatar: AVATAR.doctor2,
    name: 'Dr. Margaret Wells',
    faculty: 'Allergy & immunology',
    address: 'Temple Hills, MD 20748',
    rating: 4.8,
    review: 1212,
    online: true,
  },
  {
    id: 2,
    avatar: AVATAR.doctor3,
    name: 'Dr. Christine Bradley',
    faculty: 'Allergy & immunology',
    address: 'Fresno, CA 93706',
    rating: 4.8,
    review: 142,
    online: false,
  },
  {
    id: 3,
    avatar: AVATAR.doctor4,
    name: 'Dr. Carrie Arnold',
    faculty: 'Neurology',
    address: 'Leominster, MA 01453',
    rating: 4.6,
    review: 111,
    online: true,
  },
  {
    id: 4,
    avatar: AVATAR.doctor4,
    name: 'Dr. Carrie Arnold',
    faculty: 'Neurology',
    address: 'Leominster, MA 01453',
    rating: 4.6,
    review: 111,
    online: false,
  },
];

export default memo(() => {
  const { setOptions, navigate } = useNavigation();
  const [networkData, setNetworkData] = useState([]);
  const { theme } = useTheme();

  useFocusEffect(
    useCallback(() => {
      setNetworkData(NETWORK_SAMPLE_DATA);
    }, []),
  );

  const onNetworkItem = (item) => {};

  const onSearchButton = () => {
    navigate(Routes.Search);
  };

  useLayoutEffect(() => {
    setOptions({
      title: null,
      headerStyle: {
        shadowColor: 'transparent',
        backgroundColor: theme.background,
        elevation: 0,
      },
      headerLeft: () => <ButtonIconHeader marginLeft={24} />,
      headerRight: () => (
        <ButtonIconHeader
          marginRight={24}
          icon={SOURCE_ICON.search}
          tintColor={Colors.DodgerBlue}
          borderColor={Colors.DodgerBlue}
          onPress={onSearchButton}
        />
      ),
    });
  });

  const renderNetworkItem = useCallback(({ item }) => {
    return (
      <MyWorkNetworkItem
        style={styles.myWorkNetworkItem}
        onPress={() => onNetworkItem(item)}
        {...item}
      />
    );
  }, []);

  return (
    <Container style={styles.container}>
      <Text
        marginTop={24}
        marginHorizontal={24}
        marginBottom={8}
        bold
        size={24}
      >
        My Network
      </Text>
      <FlatList
        data={networkData}
        renderItem={renderNetworkItem}
        keyExtractor={keyExtractor}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainerStyle}
      />
      <ButtonIcon icon={'filter'} style={styles.filterView} />
    </Container>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filterView: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: getBottomSpace() + 16,
    backgroundColor: Colors.Orange,
    width: 56,
    height: 56,
    borderRadius: 16,
  },
  myWorkNetworkItem: {
    marginHorizontal: 24,
    marginBottom: 16,
  },
  contentContainerStyle: {
    paddingTop: 24,
    paddingBottom: getBottomSpace() + 16,
  },
});
