'use client';

import {useState, useEffect, useContext} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import {useNavigation, useRoute} from '@react-navigation/native';
import {AllSignupremoveStorage, getStorageData} from '@configs/authToken';
import api from '@configs/api';
import Routes from '@configs/Routes';
import RazorpayCheckout from 'react-native-razorpay';
import {
  calculateTotalPaymentAmount,
  getRazorpayOptions,
  createRazorpayOrder,
  verifyPaymentSignature,
} from '@services/razorpay';
import {AlertError, AlertSuccess} from '@configs/alert';
import {AuthContext} from '@context/AuthContext';
import {useLoading} from '@context/LoadingContext';

export default function PaymentScreen() {
  const {setLoading, loading} = useLoading();
  const {navigate, goBack} = useNavigation();
  const route = useRoute();
  const {user} = useContext(AuthContext);

  // Get params from navigation
  const {planId, planDetails, action = 'upgrade'} = route.params || {};
  const [cartItems, setCartItems] = useState([]);
  const [planInfo, setPlanInfo] = useState({
    name: '',
    price: 0,
    currency: 'Rs',
    period: '/month',
    features: [],
    discount: 0,
    tax: 0, // 18% GST
  });
  const [isYearly, setIsYearly] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [categorizedAddons, setCategorizedAddons] = useState({});

  const categorizeAddons = items => {
    const categorized = {};
    items.forEach(item => {
      if (item.qty > 0) {
        // Only show selected addons
        const categoryName = item.addons.category?.name || 'Other';
        if (!categorized[categoryName]) {
          categorized[categoryName] = [];
        }
        categorized[categoryName].push(item);
      }
    });
    return categorized;
  };

  useEffect(() => {
    const loadStorageData = async () => {
      try {
        // Load cart items (selected addons)
        const storedCartItems = await getStorageData('cartItems');
        if (storedCartItems) {
          setCartItems(storedCartItems);
          setCategorizedAddons(categorizeAddons(storedCartItems));
        }

        // Load yearly/monthly preference
        const storedIsYearly = await getStorageData('isYearly');
        if (storedIsYearly !== null) {
          setIsYearly(storedIsYearly);
        }

        // Load plan amount
        const finalPrice = await getStorageData('finalPrice');
        if (finalPrice) {
          setPlanInfo(prev => ({
            ...prev,
            price: Number(finalPrice),
            period: storedIsYearly ? '/year' : '/month',
          }));
        }
      } catch (error) {
        console.error('Error loading storage data:', error);
      }
    };

    loadStorageData();
    fetchPlanDetail();
  }, [planDetails, planId]);

  const fetchPlanDetail = async () => {
    try {
      const yearlyMode = await getStorageData('isYearly');
      if (yearlyMode) {
        setIsYearly(yearlyMode == '1');
      }

      const res = await api.planDetails(planId);

      if (res && res.status === 200 && res.data) {
        const sub = res.data.data;

        // replace featuresList mapping
        const featuresList = Array.isArray(sub.features)
          ? sub.features.map(f => ({
              label: f.feature,
              value: (f.values ?? '').toString().trim(),
            }))
          : [];

        setPlanInfo({
          name: sub.name || '—',
          price:
            yearlyMode == '1'
              ? Number.parseFloat(sub.yearly_price ?? 0) || 0
              : Number.parseFloat(sub.monthly_price ?? 0) || 0,
          currency: '₹',
          period: yearlyMode == '1' ? '/year' : '/month',
          features: featuresList,
          discount: 0,
          tax: '18%',
        });
      }
    } catch (error) {
      console.error('Error fetching current plan:', error);
    }
  };

  const calculateAddonTotal = () => {
    return cartItems.reduce(
      (acc, item) =>
        acc +
        (Number(
          isYearly ? item.addons.yearly_price : item.addons.monthly_price,
        ) || 0) *
          (item.qty || 0),
      0,
    );
  };

  const subtotal = planInfo.price;
  const addonTotal = calculateAddonTotal();
  const discount = planInfo.discount;

  // Calculate inclusive GST (18% included in the price)
  const totalBeforeGST = subtotal + addonTotal - discount;
  const baseAmount = Math.round((totalBeforeGST / 1.18) * 100) / 100; // Amount without GST
  const tax = Math.round((totalBeforeGST - baseAmount) * 100) / 100; // GST amount (18% of base)
  const total = totalBeforeGST; // Total remains the same as prices include GST

  const handlePayment = async () => {
    setIsProcessing(true);

    // Simulate payment processing - you'll replace this with Razorpay integration

    setLoading(true);
    try {
      const totalAmountInPaise = await calculateTotalPaymentAmount();
      // console.log('totalAmountInPaise', totalAmountInPaise);
      if (totalAmountInPaise <= 0) {
        AlertError('Error', 'Invalid payment amount');
        setLoading(false);
        setIsProcessing(false);
        return;
      }
      let orderId;
      try {
        const orderResponse = await createRazorpayOrder(
          totalAmountInPaise,
          'INR',
        );
        orderId = orderResponse.data.order_id;
      } catch (orderError) {
        console.error('Failed to create order:', orderError);
      }
      const options = await getRazorpayOptions({
        amount: totalAmountInPaise,
        orderId,
        name: user.name,
        email: user.email,
        contact: user.mobile_no,
      });
      RazorpayCheckout.open(options)
        .then(async data => {
          const isVerified = await verifyPaymentSignature({
            razorpay_payment_id: data.razorpay_payment_id,
            razorpay_order_id: data.razorpay_order_id,
            razorpay_signature: data.razorpay_signature,
          });
          if (isVerified === true) {
            const rdata = {
              razorpay_payment_id: data.razorpay_payment_id,
              totalAmountInPaise: totalAmountInPaise,
            };
            SavePlanProcess(rdata);
          } else {
            Alert.alert(
              'Payment Verification Failed',
              'We could not verify your payment. Please contact support.',
              [{text: 'OK'}],
            );
          }
        })
        .catch(error => {
          // Handle failure
          // console.error('Payment error:', error.description);
          Alert.alert(
            'Payment Failed',
            'Your payment was not successful. Please try again.',
            [{text: 'OK'}],
          );
        })
        .finally(() => {
          setLoading(false);
          setIsProcessing(false);
        });
    } catch (error) {
      console.error('Error in payment process:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
      setLoading(false);
      setIsProcessing(false);
    }

    // setTimeout(() => {
    //   setIsProcessing(false);
    //   Alert.alert(
    //     'Payment Successful!',
    //     `Your ${action} has been processed successfully.`,
    //     [
    //       {
    //         text: 'OK',
    //         onPress: () =>
    //           navigate(Routes.setting.PaymentSuccess, {
    //             planInfo,
    //             cartItems,
    //             total,
    //             action,
    //           }),
    //       },
    //     ],
    //   );
    // }, 2000);
  };

  const SavePlanProcess = async data => {
    try {
      setLoading(true);
      const formData = new FormData();

      const plan_id = await getStorageData('plan_id');
      const isYearly = await getStorageData('isYearly');
      const cartItems = await getStorageData('cartItems');
      const selectedFeatures = await getStorageData('selectedFeatures');
      formData.append('payment_id', data.razorpay_payment_id);
      formData.append('is_yearly', isYearly);
      formData.append('addon_items', JSON.stringify(cartItems));
      formData.append('plan_id', plan_id);
      formData.append('amount', data.totalAmountInPaise / 100);
      if (selectedFeatures !== undefined) {
        formData.append('CustomFeatures', JSON.stringify(selectedFeatures));
      }

      console.log('formData', formData);
      const response = await api.post('subscription/upgrade', formData);
      if (response.status === 200) {
        AlertSuccess('Success', 'Subscription upgraded successfully');
        await AllSignupremoveStorage('all');
        navigate(Routes.setting.PaymentSuccess, {
          planInfo,
          cartItems,
          total,
          action,
        });
      } else {
        AlertError('Error', response.data.message || 'Something went wrong');
      }
    } catch (error) {
      console.error('Error in subscription upgrade:', error);
      AlertError('Error', 'An error occurred during subscription upgrade.');
    } finally {
      setLoading(false);
    }
  };

  // Render plan summary
  const renderPlanSummary = () => (
    <View style={styles.planSummaryCard}>
      <View style={styles.planSummaryHeader}>
        <View style={styles.planIcon}>
          <MaterialCommunityIcons
            name="medical-bag"
            size={scale.font(20)}
            color="white"
          />
        </View>
        <View style={styles.planSummaryInfo}>
          <Text style={styles.planSummaryName}>{planInfo.name}</Text>
          <Text style={styles.planSummaryDescription}>
            {action === 'renew' ? 'Plan Renewal' : 'Upgrade Plan'}
          </Text>
        </View>
        <View style={styles.planSummaryPrice}>
          <Text style={styles.planPrice}>
            {planInfo.currency}
            {subtotal}
          </Text>
          <Text style={styles.planPeriod}>{planInfo.period}</Text>
        </View>
      </View>

      {/* <View style={styles.planFeatures}>
        <Text style={styles.planFeaturesTitle}>What's included:</Text>
        {planInfo.features.map((feature, index) => (
          <View key={index} style={styles.planFeatureItem}>
            <MaterialIcons
              name="check-circle"
              size={scale.font(14)}
              color={Colors.LogoColor || '#059669'}
            />
            <Text style={styles.planFeatureText}>{feature}</Text>
          </View>
        ))}
      </View> */}
    </View>
  );

  const renderAddonsSummary = () => {
    const selectedAddons = cartItems.filter(item => item.qty > 0);

    if (selectedAddons.length === 0) {
      return null;
    }

    return (
      <View style={styles.addonsSummaryCard}>
        <Text style={styles.sectionTitle}>Selected Add-ons</Text>

        {Object.entries(categorizedAddons).map(([category, items]) => (
          <View key={category} style={styles.addonCategory}>
            <Text style={styles.addonCategoryTitle}>{category}</Text>
            {items.map((item, index) => (
              <View key={item.id} style={styles.addonItem}>
                <View style={styles.addonItemInfo}>
                  <Text style={styles.addonItemName}>{item.addons.name}</Text>
                  <Text style={styles.addonItemQuantity}>Qty: {item.qty}</Text>
                </View>
                <Text style={styles.addonItemPrice}>
                  ₹
                  {(
                    Number(
                      isYearly
                        ? item.addons.yearly_price
                        : item.addons.monthly_price,
                    ) * item.qty
                  ).toFixed(2)}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    );
  };

  const renderBillSummary = () => (
    <View style={styles.billSummaryCard}>
      <Text style={styles.sectionTitle}>Bill Summary</Text>

      <View style={styles.billRow}>
        <Text style={styles.billLabel}>Plan Cost (incl. GST)</Text>
        <Text style={styles.billValue}>₹{subtotal.toFixed(2)}</Text>
      </View>

      {addonTotal > 0 && (
        <View style={styles.billRow}>
          <Text style={styles.billLabel}>Add-ons Total (incl. GST)</Text>
          <Text style={styles.billValue}>₹{addonTotal.toFixed(2)}</Text>
        </View>
      )}

      {discount > 0 && (
        <View style={styles.billRow}>
          <Text style={styles.billLabel}>Discount</Text>
          <Text style={[styles.billValue, styles.discountValue]}>
            -₹{discount.toFixed(2)}
          </Text>
        </View>
      )}

      <View style={styles.billDivider} />

      <View style={styles.billRow}>
        <Text style={styles.billLabel}>Base Amount</Text>
        <Text style={styles.billValue}>₹{baseAmount.toFixed(2)}</Text>
      </View>

      <View style={styles.billRow}>
        <Text style={styles.billLabel}>GST (18% included)</Text>
        <Text style={styles.billValue}>₹{tax.toFixed(2)}</Text>
      </View>

      <View style={styles.billDivider} />

      <View style={styles.billRow}>
        <Text style={styles.billTotalLabel}>Total Amount</Text>
        <Text style={styles.billTotalValue}>₹{total.toFixed(2)}</Text>
      </View>
    </View>
  );

  // Render security info
  const renderSecurityInfo = () => (
    <View style={styles.securityCard}>
      <View style={styles.securityHeader}>
        <MaterialIcons
          name="security"
          size={scale.font(16)}
          color={Colors.LogoColor}
        />
        <Text style={styles.securityTitle}>Secure Payment</Text>
      </View>
      <Text style={styles.securityText}>
        Your payment information is encrypted and secure. Powered by Razorpay
        for safe transactions.
      </Text>
    </View>
  );

  const renderPaymentButton = () => (
    <View style={styles.paymentButtonContainer}>
      <TouchableOpacity
        style={[
          styles.paymentButton,
          isProcessing && styles.paymentButtonDisabled,
        ]}
        onPress={handlePayment}
        disabled={isProcessing}
        activeOpacity={0.8}>
        {isProcessing ? (
          <View style={styles.processingContainer}>
            <MaterialIcons
              name="hourglass-empty"
              size={scale.font(18)}
              color="white"
            />
            <Text style={styles.paymentButtonText}>Processing...</Text>
          </View>
        ) : (
          <View style={styles.paymentButtonContent}>
            <MaterialIcons name="payment" size={scale.font(18)} color="white" />
            <Text style={styles.paymentButtonText}>
              Pay ₹{total.toFixed(2)}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          {renderPlanSummary()}
          {renderAddonsSummary()}
          {renderBillSummary()}
          {renderSecurityInfo()}
        </ScrollView>
      </KeyboardAvoidingView>

      {renderPaymentButton()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: scale(20),
    paddingVertical: scale(16),
    paddingBottom: scale(100),
  },
  planSummaryCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: scale(20),
    marginBottom: scale(16),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  planSummaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(16),
  },
  planIcon: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: Colors.LogoColor || '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(12),
  },
  planSummaryInfo: {
    flex: 1,
  },
  planSummaryName: {
    fontSize: scale.font(16),
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: scale(2),
  },
  planSummaryDescription: {
    fontSize: scale.font(14),
    color: '#64748b',
    fontWeight: '500',
  },
  planSummaryPrice: {
    alignItems: 'flex-end',
  },
  planPrice: {
    fontSize: scale.font(20),
    fontWeight: '800',
    color: Colors.LogoColor || '#059669',
  },
  planPeriod: {
    fontSize: scale.font(12),
    color: '#64748b',
    fontWeight: '500',
  },
  planFeatures: {
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: scale(16),
  },
  planFeaturesTitle: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#374151',
    marginBottom: scale(12),
    paddingBottom: scale(4),
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  planFeatureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(8),
  },
  planFeatureText: {
    fontSize: scale.font(14),
    color: '#4b5563',
    fontWeight: '500',
    marginLeft: scale(8),
    flex: 1,
  },
  addonsSummaryCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: scale(20),
    marginBottom: scale(16),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  addonCategory: {
    marginBottom: scale(16),
  },
  addonCategoryTitle: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#374151',
    marginBottom: scale(8),
    paddingBottom: scale(4),
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  addonItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: scale(8),
    paddingHorizontal: scale(12),
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    marginBottom: scale(6),
  },
  addonItemInfo: {
    flex: 1,
  },
  addonItemName: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: scale(2),
  },
  addonItemQuantity: {
    fontSize: scale.font(12),
    color: '#64748b',
    fontWeight: '500',
  },
  addonItemPrice: {
    fontSize: scale.font(14),
    fontWeight: '700',
    color: Colors.LogoColor || '#059669',
  },
  sectionTitle: {
    fontSize: scale.font(16),
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: scale(16),
  },
  billSummaryCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: scale(20),
    marginBottom: scale(16),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(12),
  },
  billLabel: {
    fontSize: scale.font(14),
    color: '#64748b',
    fontWeight: '500',
  },
  billValue: {
    fontSize: scale.font(14),
    color: '#1e293b',
    fontWeight: '600',
  },
  discountValue: {
    color: '#059669',
  },
  billDivider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: scale(12),
  },
  billTotalLabel: {
    fontSize: scale.font(16),
    color: '#1e293b',
    fontWeight: '700',
  },
  billTotalValue: {
    fontSize: scale.font(18),
    color: Colors.LogoColor || '#059669',
    fontWeight: '800',
  },
  securityCard: {
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    padding: scale(16),
    marginBottom: scale(16),
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  securityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(8),
  },
  securityTitle: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: Colors.LogoColor || '#059669',
    marginLeft: scale(8),
  },
  securityText: {
    fontSize: scale.font(12),
    color: '#166534',
    fontWeight: '500',
    lineHeight: scale.font(16),
  },
  paymentButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    paddingHorizontal: scale(20),
    paddingVertical: scale(16),
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  paymentButton: {
    backgroundColor: Colors.LogoColor || '#059669',
    borderRadius: 12,
    paddingVertical: scale(16),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.LogoColor || '#059669',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  paymentButtonDisabled: {
    backgroundColor: '#9ca3af',
    shadowColor: '#9ca3af',
  },
  paymentButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  processingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentButtonText: {
    color: 'white',
    fontSize: scale.font(18),
    fontWeight: '700',
    marginLeft: scale(8),
  },
});
