import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Text from '@components/Text';
import ButtonIconHeader from '@components/ButtonIconHeader';
import { Colors, Routes } from '@configs';
import { SOURCE_ICON } from '@images';
import * as React from 'react';
import { useCallback, useState } from 'react';
import { useLayoutEffect } from 'react';
import { memo } from 'react';
import { StyleSheet, View, Image } from 'react-native';
import keyExtractor from '@utils/keyExtractor';
import BankDepositItem from '@components/BankDepositItem';
import { FlatList } from 'react-native-gesture-handler';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import { ACCOUNT_IMAGE } from '@images/Account';
import { getBottomSpace } from 'react-native-iphone-x-helper';
import { useTheme } from '@configs/Theme';
import Container from '@components/Layout/Container';


const SAMPLE_BANK_DEPOSIT = [
  {
    id: 0,
    name: 'Martin Wallace',
    accountNumber: 'xxxxxxx12',
  },
  {
    id: 1,
    name: 'Martin Wallace',
    accountNumber: 'xxxxxxx34',
  },
  {
    id: 2,
    name: 'Martin Wallace',
    accountNumber: 'xxxxxxx56',
  },
  {
    id: 3,
    name: 'Martin Wallace',
    accountNumber: 'xxxxxxx78',
  },
  {
    id: 4,
    name: 'Martin Wallace',
    accountNumber: 'xxxxxxx90',
  },
  {
    id: 5,
    name: 'Martin Wallace',
    accountNumber: 'xxxxxxx00',
  },
  {
    id: 6,
    name: 'Martin Wallace',
    accountNumber: 'xxxxxxx15',
  },
];

export default memo(() => {
  const { theme } = useTheme();

  const { setOptions, navigate } = useNavigation();
  const [bankAccount, setBankAccout] = useState([]);
  const [selectedId, setSelectedId] = useState(0);
  const [defaultId, setDefaultId] = useState(0);

  const onAddBankDeposit = () => {
    navigate(Routes.BankDepositAddNew);
  };

  useFocusEffect(
    useCallback(() => {
      setBankAccout(SAMPLE_BANK_DEPOSIT);
    }, []),
  );
  useLayoutEffect(() => {
    const onAddBankDeposit = () => {
      navigate(Routes.BankDepositAddNew);
    };
    setOptions({
      title: null,
      headerStyle: {
        shadowColor: 'transparent',
        shadowRadius: 0,
        shadowOffset: { height: 0 },
        elevation: 0,
        backgroundColor: theme.background,
      },
      headerLeft: () => <ButtonIconHeader marginLeft={24} />,
      headerRight: () => (
        <ButtonIconHeader
          icon={SOURCE_ICON.plus}
          tintColor={Colors.DodgerBlue}
          borderColor={Colors.DodgerBlue}
          marginRight={24}
          onPress={onAddBankDeposit}
        />
      ),
    });
  });

  const renderBankDepositItem = useCallback(
    ({ item }) => {
      return (
        <BankDepositItem
          {...item}
          onPress={() => setSelectedId(item.id)}
          onDefault={() => setDefaultId(item.id)}
          isSelected={item.id === selectedId}
          isDefault={item.id === defaultId}
        />
      );
    },
    [defaultId, selectedId],
  );

  const renderEmpty = useCallback(() => {
    return (
      <View style={styles.content}>
        <Image style={styles.image} source={ACCOUNT_IMAGE.emptyBank} />
        <Text style={styles.contentText}>No account attached yet!</Text>
        <ButtonLinear title="" onPress={onAddBankDeposit} white>
          <Image style={styles.buttonImage} source={SOURCE_ICON.payment} />
          <Text bold size={15} color={Colors.White}>
            Add New Bank Account
          </Text>
        </ButtonLinear>
      </View>
    );
  }, []);

  return (
    <Container style={styles.container}>
      <Text
        bold
        size={24}
        marginTop={24}
        marginHorizontal={24}
        marginBottom={8}
      >
        Bank Deposit
      </Text>
      {/* <BankDepositItem data={bankAccount} keyExtractor={keyExtractor} /> */}
      <FlatList
        data={bankAccount}
        renderItem={renderBankDepositItem}
        ListEmptyComponent={renderEmpty}
        keyExtractor={keyExtractor}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: getBottomSpace() + 16 }}
      />
    </Container>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    justifyContent: 'center',
    width: '100%',
    paddingHorizontal: 50,
    alignContent: 'center',
    marginTop: 96,
  },
  image: {
    width: 160,
    height: 160,
    alignSelf: 'center',
  },
  contentText: {
    textAlign: 'center',
    alignSelf: 'center',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 32,
    marginTop: 50,
  },
  buttonImage: {
    justifyContent: 'center',
    alignSelf: 'center',
    marginRight: 10,
  },
});
