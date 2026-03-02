'use client';

import {useState, useEffect} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Animated,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import {useNavigation, useRoute} from '@react-navigation/native';
import Routes from '@configs/Routes';

export default function PaymentSuccess() {
  const {navigate, reset} = useNavigation();
  const route = useRoute();

  // Get params from navigation
  const {
    planInfo,
    cartItems = [],
    total,
    action = 'upgrade',
    transactionId,
    paymentMethod = 'Razorpay',
  } = route.params || {};

  // Animation values
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.8));
  const [slideAnim] = useState(new Animated.Value(50));

  // Mock data if not provided
  const defaultPlanInfo = {
    name: 'Professional Plan',
    price: 2999,
    currency: '₹',
    period: '/month',
    features: [
      'Unlimited Patient Records',
      'Advanced Analytics',
      'Priority Support',
      'Telemedicine Features',
    ],
  };

  const currentPlanInfo = planInfo || defaultPlanInfo;
  const finalTotal = total || 3538.82;

  // Calculate billing breakdown with 18% inclusive GST
  const planCost = currentPlanInfo.price;
  const addonTotal = cartItems.reduce((sum, item) => {
    return (
      sum +
      item.qty * (item.addons?.yearly_price || item.addons?.monthly_price || 0)
    );
  }, 0);
  const subtotal = planCost + addonTotal;

  // 18% inclusive GST calculation
  const baseAmount = Math.round((subtotal / 1.18) * 100) / 100;
  const gstAmount = Math.round((subtotal - baseAmount) * 100) / 100;

  // Categorize addons
  const categorizeAddons = items => {
    const categorized = {};
    items.forEach(item => {
      if (item.qty > 0) {
        const categoryName = item.addons?.category?.name || 'Other';
        if (!categorized[categoryName]) {
          categorized[categoryName] = [];
        }
        categorized[categoryName].push(item);
      }
    });
    return categorized;
  };

  const categorizedAddons = categorizeAddons(cartItems);

  useEffect(() => {
    // Start animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        delay: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Generate transaction ID if not provided
  const txnId = transactionId || `TXN${Date.now().toString().slice(-8)}`;

  // Handle navigation to dashboard
  const handleGoToDashboard = () => {
    reset({
      index: 0,
      routes: [{name: Routes.MainTab}],
    });
  };

  // Handle download invoice
  const handleDownloadInvoice = () => {
    // Implement invoice download logic
    console.log('Download invoice for transaction:', txnId);
  };

  // Render success header
  const renderSuccessHeader = () => (
    <Animated.View
      style={[
        styles.successHeader,
        {
          opacity: fadeAnim,
          transform: [{scale: scaleAnim}],
        },
      ]}>
      <View style={styles.successIconContainer}>
        <MaterialIcons
          name="check-circle"
          size={scale.font(64)}
          color={Colors.LogoColor || '#059669'}
        />
      </View>
      <Text style={styles.successTitle}>Payment Successful!</Text>
      <Text style={styles.successSubtitle}>
        Your subscription has been{' '}
        {action === 'renew' ? 'renewed' : 'activated'} successfully
      </Text>
    </Animated.View>
  );

  // Render transaction details
  const renderTransactionDetails = () => (
    <Animated.View
      style={[
        styles.transactionCard,
        {
          opacity: fadeAnim,
          transform: [{translateY: slideAnim}],
        },
      ]}>
      <Text style={styles.sectionTitle}>Transaction Details</Text>

      <View style={styles.transactionRow}>
        <Text style={styles.transactionLabel}>Transaction ID</Text>
        <Text style={styles.transactionValue}>{txnId}</Text>
      </View>

      <View style={styles.transactionRow}>
        <Text style={styles.transactionLabel}>Payment Method</Text>
        <Text style={styles.transactionValue}>{paymentMethod}</Text>
      </View>

      <View style={styles.transactionRow}>
        <Text style={styles.transactionLabel}>Date & Time</Text>
        <Text style={styles.transactionValue}>
          {new Date().toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>

      <View style={styles.transactionRow}>
        <Text style={styles.transactionLabel}>Status</Text>
        <View style={styles.statusContainer}>
          <MaterialIcons
            name="check-circle"
            size={scale.font(16)}
            color={Colors.LogoColor || '#059669'}
          />
          <Text style={styles.statusText}>Completed</Text>
        </View>
      </View>
    </Animated.View>
  );

  // Render subscription summary
  const renderSubscriptionSummary = () => (
    <Animated.View
      style={[
        styles.subscriptionCard,
        {
          opacity: fadeAnim,
          transform: [{translateY: slideAnim}],
        },
      ]}>
      <Text style={styles.sectionTitle}>Subscription Summary</Text>

      <View style={styles.planSummaryHeader}>
        <View style={styles.planIcon}>
          <MaterialCommunityIcons
            name="medical-bag"
            size={scale.font(20)}
            color="white"
          />
        </View>
        <View style={styles.planSummaryInfo}>
          <Text style={styles.planSummaryName}>{currentPlanInfo.name}</Text>
          <Text style={styles.planSummaryDescription}>
            {action === 'renew' ? 'Plan Renewed' : 'New Subscription'}
          </Text>
        </View>
        <View style={styles.planSummaryPrice}>
          <Text style={styles.planPrice}>
            {currentPlanInfo.currency}
            {planCost.toFixed(2)}
          </Text>
          <Text style={styles.planPeriod}>{currentPlanInfo.period}</Text>
        </View>
      </View>

      {/* Show addons if any */}
      {Object.keys(categorizedAddons).length > 0 && (
        <View style={styles.addonsSection}>
          <Text style={styles.addonsTitle}>Selected Add-ons</Text>
          {Object.entries(categorizedAddons).map(([category, items]) => (
            <View key={category} style={styles.addonCategory}>
              <Text style={styles.addonCategoryTitle}>{category}</Text>
              {items.map((item, index) => (
                <View key={index} style={styles.addonItem}>
                  <View style={styles.addonInfo}>
                    <Text style={styles.addonName}>{item.addons?.name}</Text>
                    <Text style={styles.addonQuantity}>Qty: {item.qty}</Text>
                  </View>
                  <Text style={styles.addonPrice}>
                    ₹
                    {(
                      item.qty *
                      (item.addons?.yearly_price ||
                        item.addons?.monthly_price ||
                        0)
                    ).toFixed(2)}
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      )}

      {currentPlanInfo.features && currentPlanInfo.features.length > 0 && (
        <View style={styles.planFeatures}>
          <Text style={styles.planFeaturesTitle}>What's included:</Text>
          {currentPlanInfo.features.map((feature, index) => (
            <View key={index} style={styles.planFeatureItem}>
              <MaterialIcons
                name="check-circle"
                size={scale.font(14)}
                color={Colors.LogoColor || '#059669'}
              />
              <Text style={styles.planFeatureText}>
                {typeof feature === 'object' ? feature.label : feature}
              </Text>
            </View>
          ))}
        </View>
      )}
    </Animated.View>
  );

  // Render billing summary
  const renderBillingSummary = () => (
    <Animated.View
      style={[
        styles.billingSummaryCard,
        {
          opacity: fadeAnim,
          transform: [{translateY: slideAnim}],
        },
      ]}>
      <Text style={styles.sectionTitle}>Billing Summary</Text>

      <View style={styles.billRow}>
        <Text style={styles.billLabel}>Plan Cost (incl. GST)</Text>
        <Text style={styles.billValue}>₹{planCost.toFixed(2)}</Text>
      </View>

      {addonTotal > 0 && (
        <View style={styles.billRow}>
          <Text style={styles.billLabel}>Add-ons Total (incl. GST)</Text>
          <Text style={styles.billValue}>₹{addonTotal.toFixed(2)}</Text>
        </View>
      )}

      <View style={styles.billDivider} />

      <View style={styles.billRow}>
        <Text style={styles.billLabel}>Base Amount</Text>
        <Text style={styles.billValue}>₹{baseAmount.toFixed(2)}</Text>
      </View>

      <View style={styles.billRow}>
        <Text style={styles.billLabel}>GST (18% included)</Text>
        <Text style={styles.billValue}>₹{gstAmount.toFixed(2)}</Text>
      </View>

      <View style={styles.billDivider} />

      <View style={styles.billRow}>
        <Text style={styles.billTotalLabel}>Total Paid</Text>
        <Text style={styles.billTotalValue}>₹{finalTotal.toFixed(2)}</Text>
      </View>
    </Animated.View>
  );

  // Render next steps
  const renderNextSteps = () => (
    <Animated.View
      style={[
        styles.nextStepsCard,
        {
          opacity: fadeAnim,
          transform: [{translateY: slideAnim}],
        },
      ]}>
      <Text style={styles.sectionTitle}>What's Next?</Text>

      <View style={styles.nextStepItem}>
        <View style={styles.stepIcon}>
          <MaterialIcons
            name="email"
            size={scale.font(16)}
            color={Colors.LogoColor || '#059669'}
          />
        </View>
        <View style={styles.stepContent}>
          <Text style={styles.stepTitle}>Confirmation Email</Text>
          <Text style={styles.stepDescription}>
            You'll receive a confirmation email with your subscription details
          </Text>
        </View>
      </View>

      <View style={styles.nextStepItem}>
        <View style={styles.stepIcon}>
          <MaterialIcons
            name="dashboard"
            size={scale.font(16)}
            color={Colors.LogoColor || '#059669'}
          />
        </View>
        <View style={styles.stepContent}>
          <Text style={styles.stepTitle}>Access Dashboard</Text>
          <Text style={styles.stepDescription}>
            Start using your new features from the dashboard
          </Text>
        </View>
      </View>

      <View style={styles.nextStepItem}>
        <View style={styles.stepIcon}>
          <MaterialIcons
            name="support"
            size={scale.font(16)}
            color={Colors.LogoColor || '#059669'}
          />
        </View>
        <View style={styles.stepContent}>
          <Text style={styles.stepTitle}>24/7 Support</Text>
          <Text style={styles.stepDescription}>
            Our support team is here to help you get started
          </Text>
        </View>
      </View>
    </Animated.View>
  );

  // Render action buttons
  const renderActionButtons = () => (
    <Animated.View
      style={[
        styles.actionButtonsContainer,
        {
          opacity: fadeAnim,
          transform: [{translateY: slideAnim}],
        },
      ]}>
      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={handleDownloadInvoice}
        activeOpacity={0.8}>
        <MaterialIcons
          name="download"
          size={scale.font(18)}
          color={Colors.LogoColor || '#059669'}
        />
        <Text style={styles.secondaryButtonText}>Download Invoice</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={handleGoToDashboard}
        activeOpacity={0.8}>
        <MaterialIcons name="dashboard" size={scale.font(18)} color="white" />
        <Text style={styles.primaryButtonText}>Go to Dashboard</Text>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {renderSuccessHeader()}
        {renderTransactionDetails()}
        {renderSubscriptionSummary()}
        {renderBillingSummary()}
        {renderNextSteps()}
        {renderActionButtons()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: scale(20),
    paddingVertical: scale(24),
  },
  successHeader: {
    alignItems: 'center',
    marginBottom: scale(32),
  },
  successIconContainer: {
    marginBottom: scale(16),
  },
  successTitle: {
    fontSize: scale.font(24),
    fontWeight: '800',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: scale(8),
  },
  successSubtitle: {
    fontSize: scale.font(16),
    color: '#64748b',
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: scale.font(22),
  },
  transactionCard: {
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
  subscriptionCard: {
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
  billingSummaryCard: {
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
  nextStepsCard: {
    backgroundColor: '#f0fdf4',
    borderRadius: 16,
    padding: scale(20),
    marginBottom: scale(24),
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  sectionTitle: {
    fontSize: scale.font(16),
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: scale(16),
  },
  transactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(12),
  },
  transactionLabel: {
    fontSize: scale.font(14),
    color: '#64748b',
    fontWeight: '500',
  },
  transactionValue: {
    fontSize: scale.font(14),
    color: '#1e293b',
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: scale.font(14),
    color: Colors.LogoColor || '#059669',
    fontWeight: '600',
    marginLeft: scale(4),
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
  addonsSection: {
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: scale(16),
    marginBottom: scale(16),
  },
  addonsTitle: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#374151',
    marginBottom: scale(12),
  },
  addonCategory: {
    marginBottom: scale(12),
  },
  addonCategoryTitle: {
    fontSize: scale.font(13),
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: scale(6),
  },
  addonItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: scale(6),
    paddingHorizontal: scale(8),
    backgroundColor: '#f8fafc',
    borderRadius: 6,
    marginBottom: scale(4),
  },
  addonInfo: {
    flex: 1,
  },
  addonName: {
    fontSize: scale.font(13),
    color: '#4b5563',
    fontWeight: '500',
  },
  addonQuantity: {
    fontSize: scale.font(11),
    color: '#6b7280',
    fontWeight: '400',
  },
  addonPrice: {
    fontSize: scale.font(13),
    color: '#1e293b',
    fontWeight: '600',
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
  nextStepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: scale(16),
  },
  stepIcon: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(12),
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#166534',
    marginBottom: scale(4),
  },
  stepDescription: {
    fontSize: scale.font(13),
    color: '#166534',
    fontWeight: '500',
    lineHeight: scale.font(18),
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    gap: scale(12),
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: Colors.LogoColor || '#059669',
    borderRadius: 12,
    paddingVertical: scale(16),
    paddingHorizontal: scale(20),
  },
  secondaryButtonText: {
    color: Colors.LogoColor || '#059669',
    fontSize: scale.font(16),
    fontWeight: '600',
    marginLeft: scale(8),
  },
  primaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.LogoColor || '#059669',
    borderRadius: 12,
    paddingVertical: scale(16),
    paddingHorizontal: scale(20),
    shadowColor: Colors.LogoColor || '#059669',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  primaryButtonText: {
    color: 'white',
    fontSize: scale.font(16),
    fontWeight: '700',
    marginLeft: scale(8),
  },
});
