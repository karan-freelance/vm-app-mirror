import React, {memo} from 'react';
import {View, StyleSheet, ScrollView} from 'react-native';
import Text from '@components/Text';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import Theme from '@style/Theme';
import ButtonIconHeader from '@components/ButtonIconHeader';
import {Colors} from '@configs';
import ScrollableTab from '@components/ScrollableTab';
import BaseOnServices from '@components/IncomeReport/BaseOnServices';
import BaseOnTime from '@components/IncomeReport/BaseOnServices/BaseOnTime';
import Container from '@components/Layout/Container';
import scale from '@utils/scale';

export default memo(() => {
  const {navigate, setOptions} = useNavigation();

  useFocusEffect(React.useCallback(() => {}, []));

  React.useLayoutEffect(() => {
    setOptions({
      title: false,
      headerLeft: () => <ButtonIconHeader marginLeft={24} />,
      headerStyle: Theme.headerStyle,
      headerBackground: () => <Container style={{...Theme.headerBackGround}} />,
    });
  }, [setOptions]);

  const renderHeader = React.useCallback(() => {
    return (
      <Text marginTop={24} marginLeft={24} bold size={24} lineHeight={28}>
        Income Report
      </Text>
    );
  }, []);

  return (
    <Container style={styles.container}>
      <View style={styles.labelContainer}>
        <Text bold size={scale(28)} lineHeight={scale(32)} color="#1a202c">
          Wallet Usage
        </Text>
        <Text
          onPress={() => navigate(Routes.TransactionHistory)}
          size={13}
          white
          style={styles.viewTransectionButton}>
          View Transactions
        </Text>
      </View>

      {/* <ScrollableTab
        titles={['Base on Services', 'Base on Time']}
        labelStyle={styles.labelStyle}
        renderHeader={renderHeader}>
        <BaseOnServices />
        <BaseOnTime />
      </ScrollableTab> */}
      <BaseOnServices />
    </Container>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  labelStyle: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  labelContainer: {
    marginTop: scale(24),
    marginHorizontal: scale(24),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewTransectionButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: scale(8),
    paddingVertical: scale(7),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: Colors.primary,
  },
});
