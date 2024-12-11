import React, { memo } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { width } from '@configs/Const';
import keyExtractor from '@utils/keyExtractor';
import HealthGuideItem from '@components/HealthGuideItem';
import { Colors, Routes } from '@configs';
import { getBottomSpace } from 'react-native-iphone-x-helper';
import { useNavigation } from '@react-navigation/native';
import Container from '@components/Layout/Container';


export default memo(({ data }) => {
  const { navigate } = useNavigation();
  const onHealthGuideItem = React.useCallback((item) => {
    navigate(Routes.HealthGuideSavedDetail, item);
  }, []);

  const renderHealthGuideItem = React.useCallback(({ item }) => {
    return (
      <HealthGuideItem onPress={() => onHealthGuideItem(item)} {...item} />
    );
  }, []);

  return (
    <Container style={styles.container}>
      <FlatList
        data={data}
        renderItem={renderHealthGuideItem}
        keyExtractor={keyExtractor}
        scrollEventThrottle={16}
        contentContainerStyle={styles.contentContainerStyle}
        showsVerticalScrollIndicator={false}
      />
    </Container>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: width,
  },
  contentContainerStyle: {
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: getBottomSpace(),
  },
});
