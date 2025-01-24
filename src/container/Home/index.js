import React, { memo, useCallback, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Colors, Routes } from '@configs';
import Greeting from '@components/Home/Greeting';
import SearchBox from '@components/Home/SearchBox';
import MainControl from '@components/Home/MainControl';
import ConsultForToday from '@components/Home/ConsultForToday';
import { getStatusBarHeight } from 'react-native-iphone-x-helper';
import IconNotification from '@components/Home/IconNotification';
import Container from '@components/Layout/Container';
import { useTheme } from '@configs/Theme';
import scale from '@utils/scale';
import { useNavigation } from '@react-navigation/native';


const Home = memo((props) => {
  const [searchKey, setSearchKey] = useState('');
  const { theme } = useTheme();
  const { navigate } = useNavigation();
  const onTodayTask = useCallback(() => {
    navigate(Routes.TodayTasks);
  }, [navigate]);
  return (
    <Container style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainerStyle}
      >
        <IconNotification style={styles.notification} />
        <Greeting />
        <SearchBox
          placeholder={'Search patient, health issue, ...'}
          value={searchKey}
          onChangeText={setSearchKey}
        />
        <ConsultForToday
          step={5}
          style={styles.todayTask}
          // onPress={onTodayTask}
        />
        <MainControl />
      </ScrollView>
    </Container>
  );
});

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainerStyle: {
    paddingBottom: 16,
    paddingHorizontal: 24,
    paddingTop: getStatusBarHeight() + 16,
  },
  todayTask: {
    marginTop: scale(32),
  },
  notification: {
    position: 'absolute',
    top: getStatusBarHeight() + 16,
    right: 24,
    zIndex: 10,
  },
});
