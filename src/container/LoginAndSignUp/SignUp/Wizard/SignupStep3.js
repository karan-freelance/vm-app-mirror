'use client';

import React, {useState, useEffect} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Text as RNText,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useLoading} from '@context/LoadingContext';
import {AlertError} from '@configs/alert';
import {saveStorageData, getStorageData} from '@configs/authToken';
import api from '@configs/api';

// Import components
import Text from '@components/Text';
import Container from '@components/Layout/Container';
import HeaderButton from '@components/HeaderButton';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import {useSignupFormData} from './SignupWizardForm';
import {Colors} from '@configs';
import Theme from '@style/Theme';
import scale from '@utils/scale';

const SignupStep3 = () => {
  const {navigate, goBack} = useNavigation();
  const {setLoading} = useLoading();
  const {formData, updateFormData} = useSignupFormData();

  const [cartItems, setCartItems] = useState([]);
  const [visibleAddonIds, setVisibleAddonIds] = useState([]);
  const [planAmount, setPlanAmount] = useState(0);
  const [categorizedAddons, setCategorizedAddons] = useState({});

  const is_number = value => !isNaN(parseFloat(value)) && isFinite(value);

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

  useEffect(() => {
    const fetchAddons = async () => {
      if (!formData.selectedPlan) return;

      setLoading(true);
      try {
        const response = await api.addonByPlans(formData.selectedPlan);
        if (response.status === 200) {
          const addonItems = response.data.data;
          setCartItems(addonItems);
          setCategorizedAddons(categorizeAddons(addonItems));

          const isYearly = await getStorageData('isYearly');
          const finalPrice = await getStorageData('finalPrice');

          let price = 0;
          if (response.data.plan.is_prepaid === 1) {
            price = response.data.plan.min_reacharge_amount;
          } else {
            price = isYearly
              ? response.data.plan.yearly_price
              : response.data.plan.monthly_price;
          }

          if (finalPrice) {
            setPlanAmount(is_number(finalPrice) ? Number(finalPrice) : 0);
          } else {
            setPlanAmount(is_number(price) ? Number(price) : 0);
          }
        } else {
          AlertError('Error', response.message);
        }
      } catch (error) {
        AlertError('Error', error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAddons();
  }, [formData.selectedPlan]);

  const updateQuantity = (id, delta) => {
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
    setCategorizedAddons(categorizeAddons(updatedCartItems));
  };

  const handleAddClick = id => {
    setVisibleAddonIds(prevIds => [...prevIds, id]);
    const updatedCartItems = cartItems.map(item =>
      item.id === id ? {...item, qty: 1} : item,
    );
    setCartItems(updatedCartItems);
    setCategorizedAddons(categorizeAddons(updatedCartItems));
  };

  const calculateTotal = () =>
    cartItems.reduce(
      (acc, item) =>
        acc +
        Number(
          formData.isYearly
            ? item.addons.yearly_price
            : item.addons.monthly_price,
        ) *
          item.qty,
      0,
    );

  const calculateTotalWithPlan = () => {
    const addonTotal = calculateTotal();
    return Number(addonTotal) + Number(planAmount);
  };

  const onSubmit = async () => {
    try {
      await saveStorageData('cartItems', cartItems);
      updateFormData({cartItems, planAmount});
      navigate('SignupStep4');
    } catch (error) {
      AlertError('Error', 'Failed to save addon selection');
    }
  };

  const renderAddonCard = item => (
    <View key={item.id} style={styles.addonCard}>
      <View style={styles.cardContent}>
        <Text bold={true} size={scale(14)} center>
          {item.addons.name}
        </Text>
        <Text size={scale(12)} marginTop={scale(5)} color={Colors.GrayDark}>
          ₹
          {Number(
            formData.isYearly
              ? item.addons.yearly_price
              : item.addons.monthly_price,
          ).toFixed(2)}
        </Text>
      </View>

      {visibleAddonIds.includes(item.id) ? (
        <View style={styles.quantityControl}>
          {Platform.OS === 'ios' ? (
            <TouchableOpacity
              style={styles.iosQuantityButton}
              onPress={() => updateQuantity(item.id, -1)}>
              <RNText style={styles.iosButtonText}>-</RNText>
            </TouchableOpacity>
          ) : (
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
            <TouchableOpacity
              style={styles.iosQuantityButton}
              onPress={() => updateQuantity(item.id, 1)}>
              <RNText style={styles.iosButtonText}>+</RNText>
            </TouchableOpacity>
          ) : (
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
        <ButtonLinear
          white
          title="Add"
          onPress={() => handleAddClick(item.id)}
          styleButton={styles.addButton}
        />
      )}
    </View>
  );

  const selectedItemsCount = cartItems.filter(item => item.qty > 0).length;

  return (
    <Container style={styles.container}>
      {/* <HeaderButton headertitle="Select Add-ons" onPress={goBack} /> */}
      <Text center size={24} bold marginTop={scale(10)}>
        Select Add-ons
      </Text>
      <ScrollView style={styles.scrollContainer}>
        {Object.entries(categorizedAddons).map(([category, items]) => (
          <View key={category} style={styles.categorySection}>
            <Text
              size={20}
              lineHeight={24}
              marginTop={scale(15)}
              marginBottom={scale(10)}
              style={styles.categoryTitle}>
              {category === 'Addons'
                ? 'Pricing Per ' + (formData.isYearly ? 'Year' : 'Month')
                : category}
            </Text>
            <View style={styles.addonGrid}>
              {items.map(item => renderAddonCard(item))}
            </View>
          </View>
        ))}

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
          <View style={[styles.amountRow, styles.totalRow]}>
            <Text size={18} bold={true}>
              Total Amount
            </Text>
            <Text size={18} bold={true} color={Colors.ForestGreen}>
              ₹{calculateTotalWithPlan().toFixed(2)}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.buttonContainer}>
        <ButtonLinear
          white
          title="Continue"
          onPress={onSubmit}
          style={styles.continueButton}
        />
      </View>
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    ...Theme.container,
  },
  scrollContainer: {
    flex: 1,
    paddingHorizontal: 16,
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
  buttonContainer: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    // backgroundColor: Colors.White,
    // borderTopWidth: 1,
    // borderTopColor: Colors.GrayLight,
  },
  continueButton: {
    marginTop: 0,
  },
});

export default SignupStep3;
