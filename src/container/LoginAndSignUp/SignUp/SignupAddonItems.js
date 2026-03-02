'use client';

import {useCallback, useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Text as RNText,
} from 'react-native';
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
  const [planDetail, setPlanDetail] = useState({});
  const [planAmount, setPlanAmount] = useState(0);
  const [IsYearly, setIsYearly] = useState(false);
  const [categorizedAddons, setCategorizedAddons] = useState({});

  const is_number = value =>
    !isNaN(Number.parseFloat(value)) && isFinite(value);

  // Function to categorize addons
  const categorizeAddons = items => {
    const categorized = {};
    items.forEach(item => {
      const categoryName = item.addons.category?.name || 'Other';
      if (!categorized[categoryName]) {
        categorized[categoryName] = [];
      }
      categorized[categoryName].push(item);
    });
    return categorized;
  };

  const GetAddonPlans = async id => {
    setLoading(true);
    try {
      const data = await api.addonByPlans(id);
      if (data.status === 200) {
        const addonItems = data.data.data;
        setCartItems(addonItems);

        // Categorize addons
        setCategorizedAddons(categorizeAddons(addonItems));

        const isYearly = await getStorageData('isYearly');
        setIsYearly(isYearly);
        const finalPrice = await getStorageData('finalPrice');
        let price = 0;
        if (data.data.plan.is_prepaid === 1) {
          price = data.data.plan.min_reacharge_amount;
        } else {
          price = isYearly
            ? data.data.plan.yearly_price
            : data.data.plan.monthly_price;
        }
        if (finalPrice) {
          setPlanAmount(is_number(finalPrice) ? Number(finalPrice) : 0);
        } else {
          setPlanAmount(is_number(price) ? Number(price) : 0);
        }
        setPlanDetail(data.data.plan);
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
      GetAddonPlans(id);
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
    await saveStorageData('cartItems', cartItems);
    navigate(Routes.SignupBasicInformation);
    setLoading(false);
  }, [navigate, cartItems]);

  const calculateTotal = () =>
    cartItems.reduce(
      (acc, item) =>
        acc +
        Number(
          IsYearly ? item.addons.yearly_price : item.addons.monthly_price,
        ) *
          item.qty,
      0,
    );

  const updateQuantity = (id, delta) => {
    // Update cartItems
    const updatedCartItems = cartItems.map(item => {
      const newQty = item.id === id ? item.qty + delta : item.qty;
      if (item.id === id && newQty < 1) {
        setVisibleAddonIds(prevIds =>
          prevIds.filter(addonId => addonId !== id),
        );
        return {...item, qty: 0};
      }
      return item.id === id ? {...item, qty: Math.max(newQty, 0)} : item;
    });

    setCartItems(updatedCartItems);

    // Update categorizedAddons
    setCategorizedAddons(categorizeAddons(updatedCartItems));
  };

  const handleAddClick = id => {
    setVisibleAddonIds(prevIds => [...prevIds, id]); // Add the ID to the visible array

    // Update cartItems
    const updatedCartItems = cartItems.map(
      item => (item.id === id ? {...item, qty: 1} : item), // Initialize with a quantity of 1
    );

    setCartItems(updatedCartItems);

    // Update categorizedAddons
    setCategorizedAddons(categorizeAddons(updatedCartItems));
  };

  const calculateTotalWithPlan = () => {
    const addonTotal = cartItems.reduce(
      (acc, item) =>
        acc +
        (Number(
          IsYearly ? item.addons.yearly_price : item.addons.monthly_price,
        ) || 0) *
          (item.qty || 0),
      0,
    );
    return Number(addonTotal) + Number(planAmount);
  };

  // Updated renderAddonCard function with platform-specific styling
  const renderAddonCard = item => (
    <View key={item.id} style={styles.addonCard}>
      <View style={styles.cardContent}>
        <Text bold={true} size={scale(14)} center>
          {item.addons.name}
        </Text>
        <Text size={scale(12)} marginTop={scale(5)} color={Colors.GrayDark}>
          ₹
          {Number(
            IsYearly ? item.addons.yearly_price : item.addons.monthly_price,
          ).toFixed(2)}
        </Text>
      </View>

      {visibleAddonIds.includes(item.id) ? (
        // Updated Quantity Controls with platform-specific styling
        <View style={styles.quantityControl}>
          {Platform.OS === 'ios' ? (
            // iOS-specific controls
            <TouchableOpacity
              style={styles.iosQuantityButton}
              onPress={() => updateQuantity(item.id, -1)}>
              <RNText style={styles.iosButtonText}>-</RNText>
            </TouchableOpacity>
          ) : (
            // Android controls (original)
            <ButtonLinear
              white
              size={scale(18)}
              color={Colors.Green}
              title="-"
              style={styles.quantityButton}
              onPress={() => updateQuantity(item.id, -1)}
            />
          )}

          <Text size={scale(16)} style={styles.quantityText}>
            {item.qty}
          </Text>

          {Platform.OS === 'ios' ? (
            // iOS-specific controls
            <TouchableOpacity
              style={styles.iosQuantityButton}
              onPress={() => updateQuantity(item.id, 1)}>
              <RNText style={styles.iosButtonText}>+</RNText>
            </TouchableOpacity>
          ) : (
            // Android controls (original)
            <ButtonLinear
              white
              onPress={() => updateQuantity(item.id, 1)}
              size={scale(18)}
              color={Colors.Green}
              title="+"
              style={styles.quantityButton}
            />
          )}
        </View>
      ) : (
        // Show Add Button
        <ButtonLinear
          white
          title="Add"
          onPress={() => handleAddClick(item.id)}
          styleButton={styles.addButton}
        />
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.Maincontainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  // Count selected items
  const selectedItemsCount = cartItems.filter(item => item.qty > 0).length;

  return (
    <Container style={styles.Maincontainer}>
      <HeaderButton route={Routes.PricePlanStep} headertitle="Addons" />
      <ScrollView style={styles.container}>
        {/* Categories and Addons */}
        {Object.entries(categorizedAddons).map(([category, items]) => (
          <View key={category} style={styles.categorySection}>
            <Text
              size={20}
              lineHeight={24}
              marginTop={scale(15)}
              marginBottom={scale(10)}
              style={styles.categoryTitle}>
              {category === 'Addons'
                ? 'Pricing Per ' + (IsYearly ? 'Year' : 'Month')
                : category}
            </Text>
            <View style={styles.addonGrid}>
              {items.map(item => renderAddonCard(item))}
            </View>
          </View>
        ))}

        {/* Total Amount */}
        <View style={styles.totalContainer}>
          <View style={styles.amountRow}>
            <Text size={16} color={Colors.GrayBlue}>
              Subscription Amount
            </Text>
            <Text size={16} bold={true}>
              ₹{planAmount.toFixed(2)}
            </Text>
          </View>
          <View style={styles.amountRow}>
            <Text size={16} color={Colors.GrayBlue}>
              Addon Subscription (Items: {selectedItemsCount})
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
          <View style={[styles.amountRow, styles.totalRow]}>
            <Text size={18} bold={true}>
              Total Amount
            </Text>
            <Text size={18} bold={true} color={Colors.ForestGreen}>
              ₹{calculateTotalWithPlan().toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Continue Button */}
        <ButtonLinear
          title="Continue"
          white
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
    // backgroundColor: Colors.White,
    padding: scale(0),
  },
  categorySection: {
    marginBottom: scale(20),
  },
  categoryTitle: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.GrayLight,
    paddingBottom: scale(5),
    fontWeight: 'bold',
  },
  addonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  addonCard: {
    width: '48%',
    backgroundColor: Colors.White,
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: scale(12),
    borderWidth: 1,
    borderColor: Colors.GrayLight,
    alignItems: 'center',
    shadowColor: Colors.Black,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardContent: {
    alignItems: 'center',
    marginBottom: scale(10),
    width: '100%',
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: scale(5),
  },
  quantityButton: {
    paddingHorizontal: scale(8),
    minWidth: scale(30),
  },
  // iOS-specific button styles
  iosQuantityButton: {
    backgroundColor: Colors.LogoColor,
    width: scale(45),
    height: scale(45),
    borderRadius: scale(8),
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.Black,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  iosButtonText: {
    color: Colors.White,
    fontSize: scale(20),
    fontWeight: 'bold',
    textAlign: 'center',
  },
  quantityText: {
    paddingHorizontal: scale(10),
    fontWeight: 'bold',
  },
  addButton: {
    width: '100%',
    marginTop: scale(5),
  },
  totalContainer: {
    paddingVertical: scale(15),
    borderTopWidth: 1,
    borderTopColor: Colors.GrayLight,
    marginTop: scale(10),
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: scale(10),
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.GrayLight,
    paddingTop: scale(10),
    marginTop: scale(5),
  },
  continueButton: {
    marginTop: scale(16),
    paddingVertical: scale(12),
    marginBottom: scale(20),
  },
});
