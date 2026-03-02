import React, {memo, useLayoutEffect} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';
import Text from '@components/Text';
import {Colors, Routes} from '@configs';
import Theme from '@style/Theme';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import ButtonIconHeader from '@components/ButtonIconHeader';
import {SOURCE_ICON} from '@images';
import {formatNumber} from '@utils/formatNumber';
import Container from '@components/Layout/Container';
import Layout from '@components/Layout/Layout';
import scale from '@utils/scale';
import api from '@configs/api';
import {useLoading} from '@context/LoadingContext';
import {FEATURES} from '@configs/featureFlags';

export default memo(() => {
  const {navigate, setOptions} = useNavigation();
  const [balance, setBalance] = React.useState(0);
  const [transactions, setTransactions] = React.useState([]);
  const {setLoading, loading} = useLoading();
  // Fetch available plans
  const fetchActiveWallet = async () => {
    setLoading(true);
    try {
      const data = await api.get('wallet');
      if (data.status === 200) {
        setBalance(data.data.data.balance);
        setTransactions(data.data.data.transactions);
      }
    } catch (error) {
      console.error('Error fetching Wallet:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchActiveWallet();
    }, []),
  );

  // useLayoutEffect(() => {
  //   setOptions({
  //     title: false,
  //     headerLeft: () => <ButtonIconHeader marginLeft={scale(24)} />,
  //     headerStyle: Theme.headerStyle,
  //     headerBackground: () => <Container style={{...Theme.headerBackGround}} />,
  //   });
  // }, [setOptions]);

  const renderTransaction = (item, index) => (
    <Layout key={item.id} style={styles.transactionBox}>
      <View style={styles.transactionHeader}>
        <View style={styles.transactionMainInfo}>
          <Text bold size={16} color="#1a202c">
            ₹{item.amount}
          </Text>
          <View style={[styles.typeBadge]}>
            <Text bold size={10} color="white">
              {item.txn_type_text}
            </Text>
          </View>
        </View>
        <Text size={14} marginTop={scale(2)} color="#4a5568">
          {item.title}
        </Text>
      </View>

      <View style={styles.messageContainer}>
        <Text size={14} color="#2d3748" lineHeight={scale(20)}>
          {item.description}
        </Text>
      </View>

      <View style={[Theme.flexRowSpace, {marginTop: scale(12)}]}>
        <Text size={12} color="#718096">
          {item.created_at}
        </Text>
        <View style={styles.relatedBadge}>
          <Text size={12} color="#3182ce" bold>
            {item.referenceable_type_text}
          </Text>
        </View>
      </View>
    </Layout>
  );

  return (
    <Container style={styles.container}>
      {/* <Text
        marginTop={scale(10)}
        bold
        size={28}
        lineHeight={scale(32)}
        marginLeft={scale(24)}
        marginBottom={scale(8)}
        color="#1a202c">
        Wallet
      </Text> */}
      {/* <Text
        size={14}
        marginLeft={scale(24)}
        marginBottom={scale(20)}
        color="#718096">
        Manage your communication credits
      </Text> */}

      <ScrollView scrollEventThrottle={16} showsVerticalScrollIndicator={false}>
        <Layout style={styles.box}>
          <View style={Theme.flexRowSpace}>
            <View>
              <Text bold size={16} color="#2d3748">
                Current Balance
              </Text>
              <Text size={12} color="#718096" marginTop={scale(2)}>
                Available for transactions
              </Text>
            </View>
            {FEATURES.WALLET_ADD_MONEY && (
              <TouchableOpacity style={styles.rechargeButton}>
                <Text bold white size={13}>
                  Recharge
                </Text>
              </TouchableOpacity>
            )}
          </View>
          <Text
            size={32}
            lineHeight={scale(52)}
            marginTop={scale(16)}
            color="#1a202c"
            bold>
            ₹{balance}
          </Text>
        </Layout>

        <View
          style={[
            Theme.flexRowSpace,
            {marginHorizontal: scale(24), marginTop: scale(28)},
          ]}>
          <View>
            <Text bold size={13} color="#1a202c">
              Last Transactions
            </Text>
          </View>
          <TouchableOpacity
            onPress={() =>
              navigate(Routes.walletChart, {
                balance,
                transactions, // pass full array
              })
            }
            style={styles.viewAllButton}>
            <Text size={12} white bold>
              View Analytics →
            </Text>
          </TouchableOpacity>
        </View>

        <View
          style={{
            paddingHorizontal: scale(24),
            paddingTop: scale(12),
            paddingBottom: scale(40),
          }}>
          {transactions.length === 0 && !loading ? (
            <Text size={14} color="#718096" italic>
              No transactions found.
            </Text>
          ) : (
            transactions.map((item, index) => renderTransaction(item, index))
          )}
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
    paddingHorizontal: scale(24),
    paddingVertical: scale(28),
    marginHorizontal: scale(24),
    borderRadius: scale(20),
    shadowRadius: scale(20),
    shadowOffset: {width: 0, height: scale(8)},
    shadowColor: '#4299e1',
    shadowOpacity: 0.15,
    marginTop: scale(8),
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  rechargeButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: scale(16),
    paddingVertical: scale(8),
    borderRadius: scale(12),
    shadowColor: Colors.primary,
    shadowOffset: {width: 0, height: scale(4)},
    shadowOpacity: 0.3,
    shadowRadius: scale(8),
    elevation: 4,
  },
  viewAllButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: scale(8),
    paddingVertical: scale(7),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  transactionBox: {
    borderRadius: scale(16),
    padding: scale(18),
    marginTop: scale(12),
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: {width: 0, height: scale(4)},
    shadowRadius: scale(12),
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  transactionHeader: {
    marginBottom: scale(12),
  },
  transactionMainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: scale(4),
  },
  typeBadge: {
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    borderRadius: scale(8),
    backgroundColor: Colors.Gray,
  },
  messageContainer: {
    backgroundColor: '#f7fafc',
    padding: scale(14),
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  relatedBadge: {
    backgroundColor: Colors.LogoColorLightShade,
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: Colors.LogoColorLightShade,
  },
});
