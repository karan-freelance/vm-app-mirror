import React, {useCallback, useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';
import Text from '@components/Text'; // Assuming you have a reusable Text component
import {Colors} from '@configs'; // Replace with your color file path
import ButtonLinear from '@components/Buttons/ButtonLinear'; // Assuming you have a button component
import HeaderButton from '@components/HeaderButton';
import Container from '@components/Layout/Container';
import scale from '@utils/scale';
import {Routes} from '../../../configs';
import {useNavigation} from '@react-navigation/native';
import api from '@configs/api';
import {useLoading} from '@context/LoadingContext';
import {getStorageData, saveStorageData} from '@configs/authToken';
import {AlertError} from '@configs/alert';
import Theme from '@style/Theme';
const SignupAddonItems = ({route}) => {
  const {setLoading, loading} = useLoading();
  const {planId} = route.params || '';
  const [cartItems, setCartItems] = useState([]);
  const GetAddonPlans = async id => {
    setLoading(true);
    try {
      const data = await api.addonByPlans(id);
      if (data.status === 200) {
        setCartItems(data.data.data);
      } else {
        AlertError('Error :', data.message);
      }
    } catch (error) {
      AlertError('Error :', error);
    } finally {
      setLoading(false);
    }
  };
  const fetchPlanIdAndData = async () => {
    let id = planId;
    if (!id) {
      id = await getStorageData('plan_id');
    }
    if (id) {
      const carts = await getStorageData('cartItems');
      if (carts) {
        setCartItems(carts);
      } else {
        GetAddonPlans(id);
      }
    } else {
      AlertError('Select Plan is missing.');
    }
  };
  useEffect(() => {
    fetchPlanIdAndData();
  }, [planId]);
  const {navigate} = useNavigation();
  const ContinueBtn = useCallback(async () => {
    setLoading(true);
    await saveStorageData('signUpStep', Routes.SignupBasicInformation);
    await saveStorageData('cartItems', cartItems);
    navigate(Routes.SignupBasicInformation);
    setLoading(false);
  }, [navigate, cartItems, planId]);

  const calculateTotal = () =>
    cartItems.reduce(
      (acc, item) => acc + Number(item.addons.price) * item.qty,
      0,
    );

  const updateQuantity = (id, delta) => {
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === id ? {...item, qty: Math.max(item.qty + delta, 1)} : item,
      ),
    );
  };

  return (
    <Container style={styles.Maincontainer}>
      <HeaderButton route={Routes.PricePlanStep} />
      <ScrollView style={styles.container}>
        <Text
          size={24}
          lineHeight={28}
          marginTop={scale(10)}
          marginBottom={scale(20)}>
          Addons
        </Text>
        {cartItems.map(item => (
          <View key={item.id} style={styles.cartItem}>
            <View style={styles.itemDetails}>
              <Text bold={true} size={scale(16)}>
                {item.addons.name}
              </Text>
              <Text
                size={scale(14)}
                marginTop={scale(5)}
                color={Colors.GrayDark}>
                ₹{Number(item.addons.price).toFixed(2)}
              </Text>
            </View>
            <View style={styles.quantityContainer}>
              <TouchableOpacity onPress={() => updateQuantity(item.id, -1)}>
                <Text
                  size={scale(18)}
                  color={Colors.Green}
                  style={{paddingHorizontal: scale(10)}}>
                  -
                </Text>
              </TouchableOpacity>
              <Text size={scale(16)} marginHorizontal={scale(8)}>
                {item.qty}
              </Text>
              <TouchableOpacity onPress={() => updateQuantity(item.id, 1)}>
                <Text
                  size={scale(18)}
                  color={Colors.Green}
                  style={{paddingHorizontal: scale(10)}}>
                  +
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Total Amount */}
        <View style={styles.totalContainer}>
          <View style={styles.amountRow}>
            <Text size={16} color={Colors.GrayBlue}>
              Item Amount
            </Text>
            <Text size={16} bold={true}>
              ₹{calculateTotal().toFixed(2)}
            </Text>
          </View>
          <View style={styles.amountRow}>
            <Text size={16} color={Colors.GrayBlue}>
              Discount
            </Text>
            <Text size={16} bold={true}>
              ₹0.00
            </Text>
          </View>
          <View style={styles.amountRow}>
            <Text size={18} bold={true}>
              Total Amount
            </Text>
            <Text size={18} bold={true} color={Colors.ForestGreen}>
              ₹{calculateTotal().toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Shipping Button */}
        <ButtonLinear
          title="Continue"
          onPress={ContinueBtn}
          styleButton={styles.button}
        />
      </ScrollView>
    </Container>
  );
};

export default SignupAddonItems;

const styles = StyleSheet.create({
  Maincontainer: {
    ...Theme.container,
  },
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: scale(5),
  },
  cartItem: {
    flexDirection: 'row',
    marginBottom: scale(16),
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.GrayLight,
    paddingBottom: scale(10),
  },
  itemDetails: {
    flex: 1,
    marginLeft: scale(12),
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  button: {
    marginTop: scale(16),
    paddingVertical: scale(12),
  },
  totalContainer: {
    paddingVertical: scale(12),
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: scale(8),
  },
});
