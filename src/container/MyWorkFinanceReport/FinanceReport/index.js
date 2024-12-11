import React, { memo, useLayoutEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';
import Text from '@components/Text';
import { Colors, Routes } from '@configs';
import Theme from '@style/Theme';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import ButtonIconHeader from '@components/ButtonIconHeader';
import { SOURCE_ICON } from '@images';
import { formatNumber } from '@utils/formatNumber';
import { FEATURE_ICON } from '@images/MyWork';
import FeatureItem from '@components/FeatureItem';
import Container from '@components/Layout/Container';
import Layout from '@components/Layout/Layout';


const FEATURE = [
  {
    id: 0,
    img: FEATURE_ICON.incomeReport,
    title: 'Income Report',
    route: Routes.IncomeReport,
  },
  {
    id: 1,
    img: FEATURE_ICON.withdraw,
    title: 'Withdraw History',
  },
];

export default memo(() => {
  const { navigate, setOptions } = useNavigation();
  const [balance, setBalance] = React.useState(0);
  const [totalIncome, setTotalIncome] = React.useState(0);
  const [withdrew, setWithdrew] = React.useState(0);
  const [incomeMonth, setIncomeMonth] = React.useState(0);

  useFocusEffect(
    React.useCallback(() => {
      setBalance(2490);
      setTotalIncome(42490);
      setWithdrew(40000);
      setIncomeMonth(2490);
    }, []),
  );

  useLayoutEffect(() => {
    setOptions({
      title: false,
      headerLeft: () => <ButtonIconHeader marginLeft={24} />,
      headerStyle: Theme.headerStyle,
      headerBackground: () => (
        <Container style={{ ...Theme.headerBackGround }} />
      ),
    });
  }, [setOptions]);

  const onWithDrawHistory = () => {
    navigate(Routes.WithdrawHistory);
  };

  return (
    <Container style={styles.container}>
      <Text
        marginTop={24}
        bold
        size={24}
        lineHeight={28}
        marginLeft={24}
        marginBottom={12}
      >
        Finance Report
      </Text>
      <ScrollView scrollEventThrottle={16} showsVerticalScrollIndicator={false}>
        <Layout style={styles.box}>
          <View style={Theme.flexRowSpace}>
            <Text bold size={17}>
              Balance
            </Text>
            <TouchableOpacity
              onPress={onWithDrawHistory}
              style={Theme.flexRow}
              activeOpacity={0.54}
            >
              <Text bold color={Colors.DodgerBlue} size={13}>
                Withdraw
              </Text>
              <Image source={SOURCE_ICON.arrowRight} />
            </TouchableOpacity>
          </View>
          <Text size={40} lineHeight={59} marginTop={8}>
            {formatNumber(balance)}
          </Text>
          <View style={[{ marginTop: 55 }, Theme.flexRowSpace]}>
            <Text size={15}>Total Income</Text>
            <Text size={17}>{formatNumber(totalIncome)}</Text>
          </View>
          <View style={[{ marginTop: 23 }, Theme.flexRowSpace]}>
            <Text size={15}>Withdrew</Text>
            <Text size={17}>{formatNumber(withdrew)}</Text>
          </View>
          <View style={[{ marginTop: 23 }, Theme.flexRowSpace]}>
            <Text size={15}>Income this month</Text>
            <Text size={17}>{formatNumber(incomeMonth)}</Text>
          </View>
        </Layout>
        <View style={[styles.featureView, Theme.flexRowSpace]}>
          {FEATURE.map((item, index) => {
            return <FeatureItem key={index} {...item} />;
          })}
        </View>
      </ScrollView>
    </Container>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  box: {
    paddingHorizontal: 24,
    paddingVertical: 24,
    marginHorizontal: 24,
    borderRadius: 16,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 5 },
    shadowColor: Colors.boxShadow,
    shadowOpacity: 1,
    marginTop: 28,
  },
  featureView: {
    flexWrap: 'wrap',
    paddingHorizontal: 24,
    marginTop: 8,
  },
});
