import React, {memo, useCallback, useContext, useState} from 'react';
import {View, StyleSheet, Image, ScrollView} from 'react-native';
import {Colors, Routes} from '@configs';
import Theme from '@style/Theme';
import {getBottomSpace, getStatusBarHeight} from 'react-native-iphone-x-helper';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import Content from '@components/Layout/Content';
import Layout from '@components/Layout/Layout';
import scale from '@utils/scale';
import SettingItem from '@components/SettingItem';
import useCustomBack from '@hooks/useCustomBack';

const Analytics = memo(() => {
  const {navigate} = useNavigation();
  useCustomBack(Routes.MainTab);

  const settingsItems = [
    {
      id: 1,
      name: 'Patient Analytics',
      icon: 'chart-bar',
      iconType: 'MaterialCommunityIcons',
      onPress: null,
      lineBottom: true,
      onPress: () => {
        navigate(Routes.analytics.PatientAnalytics);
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

export default Analytics;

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
