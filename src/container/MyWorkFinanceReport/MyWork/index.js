import React, { memo, useCallback } from 'react';
import { View, StyleSheet, Switch, FlatList } from 'react-native';
import Text from '@components/Text';
import { Colors, Routes } from '@configs';
import Theme from '@style/Theme';
import FeatureItem from '@components/FeatureItem';
import keyExtractor from '@utils/keyExtractor';
import {
  getBottomSpace,
  getStatusBarHeight,
} from 'react-native-iphone-x-helper';
import { FEATURE_ICON } from '@images/MyWork';
import Container from '@components/Layout/Container';
import scale from '@utils/scale';


const FEATURE = [
  {
    id: 0,
    img: FEATURE_ICON.financeReport,
    title: 'Finance Report',
    route: Routes.FinanceReport,
  },
  {
    id: 1,
    img: FEATURE_ICON.healthFeed,
    title: 'Topics',
    route: Routes.MyWorkTopics,
  },
  {
    id: 2,
    img: FEATURE_ICON.healthGuide,
    title: 'Health Guides',
    route: Routes.HealthGuide,
  },
  {
    id: 3,
    img: FEATURE_ICON.healthTip,
    title: 'Health Tips',
    route: Routes.HealthTips,
  },
  {
    id: 4,
    img: FEATURE_ICON.careTeam,
    title: 'My Network',
    route: Routes.MyWorkNetwork,
  },
  {
    id: 5,
    img: FEATURE_ICON.library,
    title: 'Library',
    route: Routes.MyWorkLibrary,
  },
  {
    id: 6,
    img: FEATURE_ICON.consultMange,
    title: 'Services Management',
    route: Routes.ServicesManagement,
  },
  {
    id: 7,
    img: FEATURE_ICON.workProfile,
    title: 'Work Profile Management',
    route: Routes.WorkProfileManagement,
  },
];

export default memo(() => {
  const [clinicStatus, setClinicStatus] = React.useState(true);

  const toggleSwitch = useCallback(() => {
    setClinicStatus(!clinicStatus);
  }, [clinicStatus]);

  const renderFeatureItem = useCallback(({ item, index }) => {
    return (
      <FeatureItem
        style={index % 2 === 0 ? { marginRight: 16 } : null}
        {...item}
      />
    );
  }, []);

  return (
    <Container style={styles.container}>
      <Text
        marginTop={getStatusBarHeight()}
        marginHorizontal={24}
        bold
        size={24}
        lineHeight={28}
      >
        My Work
      </Text>
      <View style={[styles.topView, Theme.flexRowSpace]}>
        <Text bold size={15} lineHeight={18}>
          Clinic Status
        </Text>
        <Switch onValueChange={toggleSwitch} value={clinicStatus} />
      </View>
      <FlatList
        data={FEATURE}
        renderItem={renderFeatureItem}
        keyExtractor={keyExtractor}
        numColumns={2}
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
  },
  topView: {
    marginTop: scale(32),
    marginBottom: 12,
    paddingHorizontal: 24,
  },
  contentContainerStyle: {
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: getBottomSpace(),
  },
});
