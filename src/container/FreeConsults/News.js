import React, { memo, useCallback } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { width } from '@configs/Const';
import { getBottomSpace } from 'react-native-iphone-x-helper';
import keyExtractor from '@utils/keyExtractor';
import FreeConsultsItem from '@components/FreeConsultsItem';
import Container from '@components/Layout/Container';


const NewsConsults = memo(({}) => {
  const _renderItem = useCallback(({ item }) => {
    return <FreeConsultsItem {...item} />;
  }, []);
  return (
    <Container style={styles.container}>
      <FlatList
        data={newConsultsData}
        renderItem={_renderItem}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        contentContainerStyle={styles.contentContainerStyle}
        keyExtractor={keyExtractor}
      />
    </Container>
  );
});

export default NewsConsults;

const styles = StyleSheet.create({
  container: {
    width: width,
    paddingHorizontal: 24,
    paddingTop: 100,
  },
  contentContainerStyle: {
    paddingTop: 40,
    paddingBottom: getBottomSpace(),
  },
});

const newConsultsData = [
  {
    id: 0,
    question: `Please provide some do's and don'ts for people who are sick with the flu or a cold.`,
    numberOfAnswers: 12,
    doctor: {
      name: 'Sandra Klevins',
      avatar: require('images/avatar/doctor-free-consults-avatar-1.png'),
    },
    image: require('images/Consults/consults-1.png'),
    answer: `Always use your own pen at the doctor's office and not the pen 100's of infected patients touched.`,
  },
  {
    id: 1,
    question: `What does a tender abdomen after painful stomach flu mean?`,
    numberOfAnswers: 5,
    doctor: {
      name: 'Francisco Webster',
      avatar: require('images/avatar/doctor-free-consults-avatar-2.png'),
    },
    image: require('images/Consults/consults-2.png'),
    answer: `Always use your own pen at the doctor's office and not the pen 100's of infected patients touched...`,
  },
];
