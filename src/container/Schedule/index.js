import React, { memo, useCallback, useLayoutEffect } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import Text from '@components/Text';
import { useNavigation } from '@react-navigation/native';
import { Colors, Routes } from '@configs';
import { getBottomSpace } from 'react-native-iphone-x-helper';
import ButtonIconHeader from '@components/ButtonIconHeader';
import Theme from '@style/Theme';
import * as Animatable from 'react-native-animatable';
import Calendar from '@components/Schedule/Calendar';
import { fakeData } from '@container/Consults/TodayConsults';
import keyExtractor from '@utils/keyExtractor';
import ConsultsItem from '@components/ConsultItem';
import Container from '@components/Layout/Container';
import { useTheme } from '@configs/Theme';

const dataDate = [
  {
    day: 5,
    month: 1,
    year: 2020,
    dateString: '2020-01-05',
    typeNotice: ['message', 'vacation', 'phoneCall', 'appointment'],
  },
  {
    day: 8,
    month: 1,
    year: 2020,
    dateString: '2020-01-08',
    typeNotice: ['message'],
  },
  {
    day: 10,
    month: 1,
    year: 2020,
    dateString: '2020-01-10',
    typeNotice: ['message'],
  },
  {
    day: 11,
    month: 1,
    year: 2020,
    dateString: '2020-01-11',
    typeNotice: ['message', 'vacation'],
  },
  {
    day: 16,
    month: 1,
    year: 2020,
    dateString: '2020-01-16',
    typeNotice: ['message', 'vacation'],
  },
  {
    day: 17,
    month: 1,
    year: 2020,
    dateString: '2020-01-17',
    typeNotice: ['message'],
  },
];

const Schedule = memo(() => {
  const { setOptions, navigate } = useNavigation();
  const { theme } = useTheme();
  const dateHasOrder = dataDate.map((item) => item.dateString);

  const onSearch = useCallback(() => {
    navigate(Routes.Search);
  }, [navigate]);

  useLayoutEffect(() => {
    setOptions({
      title: null,
      headerStyle: {
        ...Theme.headerNavigationStyle,
        backgroundColor: theme.backgroundItem,
      },
      headerLeft: () => (
        <ButtonIconHeader
          marginLeft={24}
          icon={require('images/ic_close.png')}
        />
      ),
      headerRight: () => (
        <ButtonIconHeader
          icon={require('images/ic_search_normal.png')}
          tintColor={Colors.DodgerBlue}
          marginRight={24}
          borderColor={Colors.DodgerBlue}
          onPress={onSearch}
        />
      ),
    });
  }, [setOptions, theme.backgroundItem, onSearch]);

  return (
    <Container style={styles.container}>
      <Animatable.View
        animation="slideInDown"
        duration={500}
        style={styles.headerContainer}
      >
        <Calendar />
        <Animatable.View
          animation="bounceIn"
          duration={600}
          style={styles.dragHandleContainer}
        >
          <View style={styles.dragHandle} />
        </Animatable.View>
      </Animatable.View>
      <FlatList
        data={fakeData}
        contentContainerStyle={styles.flatListContent}
        ListHeaderComponent={() => (
          <Text
            marginBottom={16}
            color={Colors.GrayBlue}
            lineHeight={14}
            uppercase
            size={11}
          >
            SEPTEMBER 31 - JANUARY 6
          </Text>
        )}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => <ConsultsItem {...item} />}
        keyExtractor={keyExtractor}
      />
      <Text size={13} bold style={styles.dateOverlay}>
        FRI{'\n'}
        <Text bold size={20} lineHeight={24}>
          5
        </Text>
      </Text>
    </Container>
  );
});

export default Schedule;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    backgroundColor: Colors.White,
    ...Theme.shadow,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  dragHandleContainer: {
    height: 24,
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    position: 'absolute',
    backgroundColor: Colors.Platinum,
    bottom: 12,
    alignSelf: 'center',
  },
  flatListContent: {
    paddingTop: 70,
    paddingLeft: 25,
    paddingBottom: getBottomSpace() + 120,
  },
  dateOverlay: {
    position: 'absolute',
    top: 70,
    left: 24,
  },
});
