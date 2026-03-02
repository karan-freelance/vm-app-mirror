import React, {useCallback, useEffect, useState} from 'react';
import {View, StyleSheet, ScrollView, TouchableOpacity} from 'react-native';
import Text from '@components/Text';
import {Colors} from '@configs';
import ButtonLinear from '@components/Buttons/ButtonLinear';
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
  const [visibleAddonIds, setVisibleAddonIds] = useState([]);
  const [PlanDetail, setPlanDetail] = useState({});
  const [PlanAmount, setPlanAmount] = useState(null);
  const is_number = value => !isNaN(parseFloat(value)) && isFinite(value);
  const GetAddonPlans = async id => {
    setLoading(true);
    try {
      const data = await api.addonByPlans(id);
      if (data.status === 200) {
        setCartItems(data.data.data);
        const isYearly = await getStorageData('isYearly');
        const price = isYearly
          ? data.data.plan.yearly_price
          : data.data.plan.monthly_price;
        setPlanAmount(is_number(price) ? price : 0);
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
      /*const carts = await getStorageData('cartItems');
      if (carts) {
        setCartItems(carts);
      } else {*/
      GetAddonPlans(id);
      //}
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
    // await saveStorageData('signUpStep', Routes.SignupBasicInformation);
    await saveStorageData('cartItems', cartItems);
    navigate(Routes.SignupBasicInformation);
    setLoading(false);
  }, [navigate, cartItems]);

  const calculateTotal = () =>
    cartItems.reduce(
      (acc, item) => acc + Number(item.addons.price) * item.qty,
      0,
    );

  const updateQuantity = (id, delta) => {
    setCartItems(prevItems =>
      prevItems.map(item => {
        const newQty = item.id === id ? item.qty + delta : item.qty;
        if (item.id === id && newQty < 1) {
          // Remove the ID from the visible array
          setVisibleAddonIds(prevIds =>
            prevIds.filter(addonId => addonId !== id),
          );
          return {...item, qty: 0}; // Reset the quantity to 0
        }
        return item.id === id
          ? {...item, qty: Math.max(newQty, 0)} // Prevent negative quantities
          : item;
      }),
    );
  };

  const handleAddClick = id => {
    setVisibleAddonIds(prevIds => [...prevIds, id]); // Add the ID to the visible array
    setCartItems(prevItems =>
      prevItems.map(
        item => (item.id === id ? {...item, qty: 1} : item), // Initialize with a quantity of 1
      ),
    );
  };
  const calculateTotalWithPlan = () => {
    const addonTotal = cartItems.reduce(
      (acc, item) => acc + (Number(item.addons.price) || 0) * (item.qty || 0),
      0,
    );
    const planAmount = PlanAmount || 0; // Ensure PlanAmount has a default value of 0
    return Number(addonTotal) + Number(planAmount);
  };
  if (loading) {
    return (
      <View style={styles.Maincontainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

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
        <View style={styles.addonGrid}>
          {cartItems.map(item => (
            <View key={item.id} style={styles.addonCard}>
              <View style={styles.cardContent}>
                <Text bold={true} size={scale(14)} center>
                  {item.addons.name}
                </Text>
                <Text
                  size={scale(12)}
                  marginTop={scale(10)}
                  color={Colors.GrayDark}>
                  ₹{Number(item.addons.price).toFixed(2)}
                </Text>
              </View>

              {visibleAddonIds.includes(item.id) ? (
                // Show Quantity Controls
                <View style={styles.quantityControl}>
                  {/* <TouchableOpacity> */}
                  <ButtonLinear
                    size={scale(18)}
                    color={Colors.Green}
                    title="-"
                    style={styles.quantityButton}
                    onPress={() => updateQuantity(item.id, -1)}
                  />
                  {/* </TouchableOpacity> */}
                  <Text size={scale(16)} style={styles.quantityText}>
                    {item.qty}
                  </Text>
                  {/* <TouchableOpacity> */}
                  <ButtonLinear
                    onPress={() => updateQuantity(item.id, 1)}
                    size={scale(18)}
                    color={Colors.Green}
                    title="+"
                    style={styles.quantityButton}
                  />
                  {/* </TouchableOpacity> */}
                </View>
              ) : (
                // Show Add Button
                <ButtonLinear
                  title="Add"
                  onPress={() => handleAddClick(item.id)}
                  styleButton={styles.addButton}
                />
              )}
            </View>
          ))}
        </View>

        {/* Total Amount */}
        <View style={styles.totalContainer}>
          <View style={styles.amountRow}>
            <Text size={16} color={Colors.GrayBlue}>
              Subscription Amount
            </Text>
            <Text size={16} bold={true}>
              ₹{PlanAmount}
            </Text>
          </View>
          <View style={styles.amountRow}>
            <Text size={16} color={Colors.GrayBlue}>
              Addon Amount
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
              ₹{calculateTotalWithPlan()}
            </Text>
          </View>
        </View>

        {/* Continue Button */}
        <ButtonLinear
          title="Continue"
          onPress={ContinueBtn}
          styleButton={styles.continueButton}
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
    backgroundColor: Colors.White,
    padding: scale(10),
  },
  addonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  addonCard: {
    width: '48%',
    backgroundColor: Colors.White,
    borderRadius: scale(8),
    padding: scale(10),
    marginBottom: scale(12),
    borderWidth: 1,
    borderColor: Colors.GrayLight,
    alignItems: 'center',
  },
  cardContent: {
    alignItems: 'center',
    marginBottom: scale(10),
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(10),
  },
  quantityButton: {
    paddingHorizontal: scale(10),
  },
  quantityText: {
    paddingHorizontal: scale(10),
    fontWeight: 'bold',
  },
  addButton: {
    width: '100%',
  },
  totalContainer: {
    paddingVertical: scale(12),
    borderTopWidth: 1,
    borderTopColor: Colors.Black,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: scale(8),
  },
  continueButton: {
    marginTop: scale(16),
    paddingVertical: scale(12),
  },
});
