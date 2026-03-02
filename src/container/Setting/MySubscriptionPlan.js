import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Switch,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import {useNavigation} from '@react-navigation/native';
import PricePlanTable from '@container/LoginAndSignUp/SignUp/PricePlanTable';
import api from '@configs/api';
import {getStorageData, saveStorageData} from '@configs/authToken';
import {useLoading} from '@context/LoadingContext';
import {formatDate} from '@utils/helper';
import Routes from '@configs/Routes';
import {FEATURES} from '@configs/featureFlags';

const {width} = Dimensions.get('window');

export default function MySubscriptionPlan() {
  const {navigate} = useNavigation();
  const {setLoading, loading} = useLoading();

  // Current plan state
  const [currentPlan, setCurrentPlan] = useState({
    id: 'FREE_TRIAL',
    name: 'FREE TRIAL',
    price: 0,
    currency: 'Rs',
    period: '',
    features: [
      '50 Patient Records',
      'Basic Appointment System',
      'Email Support',
      'Basic Reports',
    ],
    expires: 'Never',
    isActive: true,
  });

  // Price plan state
  const [isYearly, setIsYearly] = useState(false);
  const [plans, setPricePlan] = useState([]);
  const [columns, setColumns] = useState([]);
  const [columnsID, setColumnsID] = useState([]);

  // UI state
  const [activeTab, setActiveTab] = useState('current');
  const [showComparison, setShowComparison] = useState(false);

  // Fetch current plan details
  // Fetch current plan details
  const fetchCurrentPlan = async () => {
    try {
      const yearlyMode = await getStorageData('isYearly');
      if (yearlyMode) {
        setIsYearly(yearlyMode === '1');
      }

      const res = await api.mySubscription();

      if (res && res.status === 200 && res.data) {
        const sub = res.data.data;

        // replace featuresList mapping
        const featuresList = Array.isArray(sub.features)
          ? sub.features.map(f => ({
              label: f.feature,
              value: (f.values ?? '').toString().trim(),
            }))
          : [];

        setCurrentPlan({
          id: sub.plan_id ?? sub.id ?? '',
          name: sub.name || '—',
          price: parseFloat(sub.price ?? 0) || 0,
          currency: '₹',
          period: sub.subscription_type || '', // 'Yearly' / 'Monthly'
          features: featuresList,
          expires:
            sub.start_date && sub.end_date
              ? `${formatDate(sub.start_date)} → ${formatDate(sub.end_date)}`
              : sub.end_date
              ? formatDate(sub.end_date)
              : '',
          isActive: sub.is_expired === false,
        });
      }
    } catch (error) {
      console.error('Error fetching current plan:', error);
    }
  };

  // Fetch available plans
  const fetchAvailablePlans = async () => {
    setLoading(true);
    try {
      const data = await api.priceplans();
      if (data.status === 200) {
        setPricePlan(data.data.plans);
        setColumns(data.data.columns);
        setColumnsID(data.data.columnsID);
      }
    } catch (error) {
      console.error('Error fetching plans:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle plan selection/upgrade
  const onBuyPlan = useCallback(
    async (planId, planDetails) => {
      await saveStorageData('plan_id', planId);
      await saveStorageData('isYearly', isYearly ? 1 : 0);

      if (planDetails?.selectedFeatures?.length > 0) {
        await saveStorageData('selectedFeatures', planDetails.selectedFeatures);
      }
      await saveStorageData('finalPrice', planDetails.finalPrice.toString());

      const hasAddon = await api.addonByPlans(planId);
      if (hasAddon.data.data.length > 0) {
        navigate(Routes.setting.Addons, {
          planId,
          planDetails,
          selectedFeatures: planDetails?.selectedFeatures || [],
          finalPrice: planDetails?.finalPrice || 0,
        });
      } else {
        await saveStorageData('cartItems', hasAddon.data.data);
        navigate(Routes.setting.PaymentScreen, {
          planId,
          planDetails,
          upgradeFrom: currentPlan.id,
        });
      }
    },
    [navigate, isYearly, currentPlan],
  );

  useEffect(() => {
    fetchCurrentPlan();
    fetchAvailablePlans();
  }, []);

  // Render usage progress for medical context
  const renderUsageProgress = () => (
    <View style={styles.usageCard}>
      <View style={styles.usageHeader}>
        <View style={styles.usageIconContainer}>
          <MaterialCommunityIcons
            name="account-group"
            size={scale.font(18)}
            color="#2563eb"
          />
        </View>
        <View style={styles.usageInfo}>
          <Text style={styles.usageTitle}>Patient Records</Text>
          <Text style={styles.usageSubtitle}>
            {currentPlan.usage.used} of {currentPlan.usage.total} used
          </Text>
        </View>
        <View style={styles.usagePercentageContainer}>
          <Text style={styles.usagePercentage}>
            {currentPlan.usage.percentage}%
          </Text>
        </View>
      </View>
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              {width: `${currentPlan.usage.percentage}%`},
            ]}
          />
        </View>
      </View>
    </View>
  );

  // Render current plan section for doctors
  const renderCurrentPlanSection = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleContainer}>
          <View style={styles.sectionIcon}>
            <MaterialCommunityIcons
              name="stethoscope"
              size={scale.font(20)}
              color="white"
            />
          </View>
          <Text style={styles.sectionTitle}>Current Plan</Text>
        </View>
        <View style={styles.statusContainer}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>Active</Text>
        </View>
      </View>

      <View style={styles.currentPlanCard}>
        <View style={styles.planCardHeader}>
          <View style={styles.planInfo}>
            <Text style={styles.currentPlanName}>{currentPlan.name}</Text>
            <View style={styles.currentPlanBadge}>
              <MaterialCommunityIcons
                name="shield-check"
                size={scale.font(12)}
                color="white"
              />
              <Text style={styles.currentPlanBadgeText}>Current Plan</Text>
            </View>
          </View>
          <View style={styles.priceDisplay}>
            <View style={styles.priceContainer}>
              <Text style={styles.currency}>{currentPlan.currency}</Text>
              <Text style={styles.price}>{currentPlan.price}</Text>
              {currentPlan.period && (
                <Text style={styles.period}>{currentPlan.period}</Text>
              )}
            </View>
            <Text style={styles.priceLabel}>
              {currentPlan.period ? `${currentPlan.period} Fee` : 'Plan Fee'}
            </Text>
          </View>
        </View>

        <View style={styles.featuresSection}>
          <Text style={styles.featuresTitle}>Plan Features</Text>
          <View style={styles.featuresGrid}>
            {currentPlan.features.map((f, index) => {
              const val = (f.value || '').trim();
              const isYes = val === '✔';
              const isNo = val === '✖';
              const showChip = !isYes && !isNo && !!val;

              return (
                <View key={index} style={styles.featureItem}>
                  <View
                    style={[
                      styles.featureIcon,
                      {
                        backgroundColor: isYes
                          ? '#059669'
                          : isNo
                          ? '#dc2626'
                          : '#6b7280',
                      },
                    ]}>
                    <MaterialIcons
                      name={isYes ? 'check' : isNo ? 'close' : 'info'}
                      size={scale.font(12)}
                      color="white"
                    />
                  </View>

                  <Text style={styles.featureText}>
                    {f.label}
                    {showChip ? ': ' : ''}
                  </Text>

                  {showChip && (
                    <View style={styles.valueChip}>
                      <Text style={styles.valueChipText}>{val}</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {currentPlan.expires && (
          <View style={styles.expiryCard}>
            <View style={styles.expiryIcon}>
              <MaterialCommunityIcons
                name="calendar-clock"
                size={scale.font(14)}
                color="#dc2626"
              />
            </View>
            <View style={styles.expiryInfo}>
              <Text style={styles.expiryTitle}>Plan Validity</Text>
              <Text style={styles.expiryDate}>{currentPlan.expires}</Text>
            </View>
          </View>
        )}

        <View style={styles.actionButtonsContainer}>
          {/* <TouchableOpacity
            style={styles.primaryActionButton}
            onPress={() =>
              navigate('PaymentScreen', {action: 'renew', plan: currentPlan})
            }
            activeOpacity={0.8}>
            <MaterialCommunityIcons
              name="refresh"
              size={scale.font(16)}
              color="white"
            />
            <Text style={styles.primaryActionText}>
              {currentPlan.price === 0 ? 'Extend Plan' : 'Renew Plan'}
            </Text>
          </TouchableOpacity>
          */}
          {FEATURES.ENABLE_SUBSCRIPTION && (
            <TouchableOpacity
              style={styles.secondaryActionButton}
              onPress={() => setActiveTab('plans')}
              activeOpacity={0.8}>
              <MaterialCommunityIcons
                name="arrow-up-circle"
                size={scale.font(16)}
                color={Colors.LogoColor}
              />
              <Text style={styles.secondaryActionText}>Change Plan</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  // Render medical-themed plans view
  const renderPlansView = () => {
    const priceRow = plans.find(plan => plan.feature === 'Price');
    if (!priceRow) return null;

    const priceValues = isYearly ? priceRow.yearly : priceRow.monthly;

    return (
      <View style={styles.plansContainer}>
        <View style={styles.billingToggleCard}>
          <View style={styles.billingToggleContent}>
            <Text
              style={[
                styles.billingLabel,
                !isYearly && styles.activeBillingLabel,
              ]}>
              Monthly
            </Text>
            <View style={styles.switchWrapper}>
              <Switch
                value={isYearly}
                onValueChange={setIsYearly}
                thumbColor="#ffffff"
                trackColor={{
                  false: '#e5e7eb',
                  true: Colors.LogoColor || '#059669',
                }}
                style={styles.billingSwitch}
              />
            </View>
            <Text
              style={[
                styles.billingLabel,
                isYearly && styles.activeBillingLabel,
              ]}>
              Annual
            </Text>
            {isYearly && (
              <View style={styles.savingsBadge}>
                <MaterialCommunityIcons
                  name="tag"
                  size={scale.font(10)}
                  color="white"
                />
                <Text style={styles.savingsText}>Save 20%</Text>
              </View>
            )}
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.plansRow}>
            {columns.map((columnName, index) => {
              const columnId = columnsID[index];
              const price = priceValues[index];
              const isCurrentPlan = columnId === currentPlan.id;
              const isRecommended = false;
              const isProfessional = false;

              const basePrice = parseFloat(price) || 0;
              const isFreePlan = basePrice === 0;

              let btn = {
                show: true,
                disabled: false,
                title: 'Select Plan',
                showArrow: true,
              };

              if (isCurrentPlan) {
                btn = {
                  show: true,
                  disabled: true,
                  title: 'Current Plan',
                  showArrow: false,
                };
              } else if (isFreePlan) {
                // Paid plan already active → Free plan button hide
                btn = {
                  show: false,
                  disabled: false,
                  title: 'Select Plan',
                  showArrow: false,
                };
              } else {
                btn = {
                  show: true,
                  disabled: false,
                  title: 'Select Plan',
                  showArrow: true,
                };
              }

              return (
                <View
                  key={columnId}
                  style={[
                    styles.planCard,
                    isCurrentPlan && styles.currentPlanCardStyle,
                    isRecommended && styles.recommendedPlanCard,
                    isProfessional && styles.professionalPlanCard,
                  ]}>
                  {isRecommended && (
                    <View style={styles.recommendedBadge}>
                      <MaterialCommunityIcons
                        name="star"
                        size={scale.font(10)}
                        color="white"
                      />
                      <Text style={styles.recommendedBadgeText}>
                        Recommended
                      </Text>
                    </View>
                  )}

                  {isProfessional && (
                    <View style={styles.professionalBadge}>
                      <MaterialCommunityIcons
                        name="medical-bag"
                        size={scale.font(10)}
                        color="white"
                      />
                      <Text style={styles.professionalBadgeText}>
                        Professional
                      </Text>
                    </View>
                  )}

                  {isCurrentPlan && (
                    <View style={styles.currentBadge}>
                      <MaterialCommunityIcons
                        name="shield-check"
                        size={scale.font(10)}
                        color="white"
                      />
                      <Text style={styles.currentBadgeText}>Active</Text>
                    </View>
                  )}

                  <View style={styles.planCardContent}>
                    <View style={styles.planHeader}>
                      <Text style={styles.planName}>{columnName}</Text>
                      <View style={styles.planPriceSection}>
                        <View style={styles.planPriceContainer}>
                          <Text style={styles.planCurrency}>₹</Text>
                          <Text style={styles.planPrice}>{price}</Text>
                        </View>
                        <Text style={styles.planPeriod}>
                          per {isYearly ? 'year' : 'month'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.planFeaturesContainer}>
                      {plans
                        .filter(plan => plan.feature !== 'Price')
                        .slice(0, 4)
                        .map((feature, featureIndex) => {
                          const value = feature.values
                            ? feature.values[index]
                            : '';
                          return (
                            <View
                              key={featureIndex}
                              style={styles.planFeatureRow}>
                              <View
                                style={[
                                  styles.planFeatureIcon,
                                  {
                                    backgroundColor:
                                      value === '✔'
                                        ? '#059669'
                                        : value === '✖'
                                        ? '#dc2626'
                                        : '#6b7280',
                                  },
                                ]}>
                                <MaterialIcons
                                  name={
                                    value === '✔'
                                      ? 'check'
                                      : value === '✖'
                                      ? 'close'
                                      : 'help'
                                  }
                                  size={scale.font(10)}
                                  color="white"
                                />
                              </View>
                              <Text style={styles.planFeatureText}>
                                {feature.feature}
                              </Text>
                            </View>
                          );
                        })}
                    </View>
                    {btn.show && (
                      <TouchableOpacity
                        style={[
                          styles.selectPlanButton,
                          isCurrentPlan && styles.currentSelectButton,
                          isRecommended && styles.recommendedSelectButton,
                          isProfessional && styles.professionalSelectButton,
                        ]}
                        onPress={() =>
                          onBuyPlan(columnId, {
                            finalPrice: parseFloat(price) || 0,
                          })
                        }
                        disabled={isCurrentPlan}
                        activeOpacity={0.8}>
                        <Text
                          style={[
                            styles.selectPlanButtonText,
                            isCurrentPlan && styles.currentSelectButtonText,
                          ]}>
                          {isCurrentPlan ? 'Current Plan' : 'Select Plan'}
                        </Text>
                        {!isCurrentPlan && (
                          <MaterialCommunityIcons
                            name="arrow-right"
                            size={scale.font(14)}
                            color="white"
                          />
                        )}
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>
    );
  };

  // Render available plans section
  const renderAvailablePlansSection = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleContainer}>
          <View
            style={[styles.sectionIcon, {backgroundColor: Colors.LogoColor}]}>
            <MaterialCommunityIcons
              name="clipboard-list"
              size={scale.font(20)}
              color="white"
            />
          </View>
          <Text style={styles.sectionTitle}>Available Plans</Text>
        </View>
        <View style={styles.planCountBadge}>
          <Text style={styles.planCountText}>{columns.length} options</Text>
        </View>
      </View>

      <View style={styles.viewToggleCard}>
        <TouchableOpacity
          style={[
            styles.viewToggleButton,
            !showComparison && styles.activeViewToggle,
          ]}
          onPress={() => setShowComparison(false)}
          activeOpacity={0.8}>
          <MaterialCommunityIcons
            name="view-grid"
            size={scale.font(16)}
            color={!showComparison ? 'white' : '#6b7280'}
          />
          <Text
            style={[
              styles.viewToggleText,
              !showComparison && styles.activeViewToggleText,
            ]}>
            Plans
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.viewToggleButton,
            showComparison && styles.activeViewToggle,
          ]}
          onPress={() => setShowComparison(true)}
          activeOpacity={0.8}>
          <MaterialCommunityIcons
            name="table"
            size={scale.font(16)}
            color={showComparison ? 'white' : '#6b7280'}
          />
          <Text
            style={[
              styles.viewToggleText,
              showComparison && styles.activeViewToggleText,
            ]}>
            Compare
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingCard}>
          <ActivityIndicator
            size="large"
            color={Colors.LogoColor || '#059669'}
          />
          <Text style={styles.loadingText}>Loading plans...</Text>
        </View>
      ) : showComparison ? (
        <View style={styles.tableWrapper}>
          <PricePlanTable
            onBuyPlan={onBuyPlan}
            isYearly={isYearly}
            setIsYearly={setIsYearly}
            columns={columns}
            plans={plans}
            columnsID={columnsID}
            currentPlanId={currentPlan?.id}
          />
        </View>
      ) : (
        renderPlansView()
      )}
    </View>
  );

  // Render medical-themed tab navigation
  const renderTabNavigation = () => (
    <View style={styles.tabNavigationContainer}>
      <TouchableOpacity
        style={[
          styles.tabButton,
          activeTab === 'current' && styles.activeTabButton,
        ]}
        onPress={() => setActiveTab('current')}
        activeOpacity={0.8}>
        <View style={styles.tabIconContainer}>
          <MaterialCommunityIcons
            name="stethoscope"
            size={scale.font(18)}
            color={activeTab === 'current' ? 'white' : Colors.LogoColor}
          />
        </View>
        <Text
          style={[
            styles.tabButtonText,
            activeTab === 'current' && styles.activeTabButtonText,
          ]}>
          My Plan
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.tabButton,
          activeTab === 'plans' && styles.activeTabButton,
        ]}
        onPress={() => setActiveTab('plans')}
        activeOpacity={0.8}>
        <View style={styles.tabIconContainer}>
          <MaterialCommunityIcons
            name="clipboard-list"
            size={scale.font(18)}
            color={activeTab === 'plans' ? 'white' : Colors.LogoColor}
          />
        </View>
        <Text
          style={[
            styles.tabButtonText,
            activeTab === 'plans' && styles.activeTabButtonText,
          ]}>
          All Plans
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {FEATURES.ENABLE_SUBSCRIPTION && <>{renderTabNavigation()}</>}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {activeTab === 'current'
          ? renderCurrentPlanSection()
          : renderAvailablePlansSection()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: 'white',
    paddingHorizontal: scale(20),
    paddingTop: scale(16),
    paddingBottom: scale(20),
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerTitle: {
    fontSize: scale.font(22),
    fontWeight: '700',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: scale(4),
  },
  headerSubtitle: {
    fontSize: scale.font(14),
    color: '#64748b',
    textAlign: 'center',
    fontWeight: '500',
  },
  tabNavigationContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginHorizontal: scale(20),
    marginVertical: scale(16),
    borderRadius: 12,
    padding: scale(4),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(12),
    paddingHorizontal: scale(12),
    borderRadius: 8,
  },
  activeTabButton: {
    backgroundColor: Colors.LogoColor || '#059669',
    shadowColor: Colors.LogoColor || '#059669',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  tabIconContainer: {
    marginRight: scale(6),
  },
  tabButtonText: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: Colors.LogoColor || '#059669',
  },
  activeTabButtonText: {
    color: 'white',
  },
  scrollView: {
    flex: 1,
    marginTop: scale(FEATURES.ENABLE_SUBSCRIPTION ? 0 : 10),
  },
  scrollContent: {
    paddingBottom: scale(24),
  },
  section: {
    paddingHorizontal: scale(20),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(16),
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIcon: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: Colors.LogoColor || '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(10),
    shadowColor: Colors.LogoColor || '#059669',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: scale.font(16),
    fontWeight: '700',
    color: '#1e293b',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    borderRadius: 16,
  },
  statusDot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(3),
    backgroundColor: '#059669',
    marginRight: scale(6),
  },
  statusText: {
    fontSize: scale.font(12),
    fontWeight: '600',
    color: '#166534',
  },
  planCountBadge: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    borderRadius: 16,
  },
  planCountText: {
    fontSize: scale.font(12),
    fontWeight: '600',
    color: Colors.LogoColor,
  },
  currentPlanCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: scale(20),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  planCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: scale(20),
  },
  planInfo: {
    flex: 1,
  },
  currentPlanName: {
    fontSize: scale.font(20),
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: scale(10),
  },
  currentPlanBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.LogoColor || '#059669',
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  currentPlanBadgeText: {
    color: 'white',
    fontSize: scale.font(12),
    fontWeight: '600',
    marginLeft: scale(4),
  },
  priceDisplay: {
    alignItems: 'flex-end',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  currency: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: '#64748b',
    marginRight: scale(2),
  },
  price: {
    fontSize: scale.font(30),
    fontWeight: '800',
    color: Colors.LogoColor || '#059669',
  },
  period: {
    fontSize: scale.font(14),
    fontWeight: '500',
    color: '#64748b',
    marginLeft: scale(2),
  },
  priceLabel: {
    fontSize: scale.font(12),
    color: '#64748b',
    fontWeight: '500',
    marginTop: scale(2),
  },
  usageCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: scale(16),
    marginBottom: scale(20),
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  usageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(12),
  },
  usageIconContainer: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(12),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  usageInfo: {
    flex: 1,
  },
  usageTitle: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#374151',
    marginBottom: scale(2),
  },
  usageSubtitle: {
    fontSize: scale.font(12),
    color: '#6b7280',
    fontWeight: '500',
  },
  usagePercentageContainer: {
    backgroundColor: 'white',
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  usagePercentage: {
    fontSize: scale.font(14),
    fontWeight: '700',
    color: Colors.LogoColor || '#059669',
  },
  progressBarContainer: {
    marginTop: scale(4),
  },
  progressBarTrack: {
    height: scale(6),
    backgroundColor: '#e2e8f0',
    borderRadius: scale(3),
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.LogoColor || '#059669',
    borderRadius: scale(3),
  },
  featuresSection: {
    marginBottom: scale(20),
  },
  featuresTitle: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: '#374151',
    marginBottom: scale(12),
  },
  featuresGrid: {
    gap: scale(10),
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureIcon: {
    width: scale(20),
    height: scale(20),
    borderRadius: scale(10),
    backgroundColor: Colors.LogoColor || '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(10),
  },
  featureText: {
    fontSize: scale.font(14),
    color: '#4b5563',
    fontWeight: '500',
    flex: 1,
  },
  valueChip: {
    paddingHorizontal: scale(8),
    paddingVertical: scale(2),
    borderRadius: 999,
    backgroundColor: Colors.LogoColor,
    borderWidth: 1,
    borderColor: Colors.LogoColor,
  },
  valueChipText: {
    fontSize: scale.font(12),
    color: Colors.White,
    fontWeight: '600',
  },
  expiryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    paddingHorizontal: scale(12),
    paddingVertical: scale(10),
    borderRadius: 10,
    marginBottom: scale(20),
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  expiryIcon: {
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(10),
  },
  expiryInfo: {
    flex: 1,
  },
  expiryTitle: {
    fontSize: scale.font(12),
    fontWeight: '600',
    color: '#dc2626',
    marginBottom: scale(2),
  },
  expiryDate: {
    fontSize: scale.font(14),
    fontWeight: '700',
    color: '#dc2626',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    gap: scale(10),
  },
  primaryActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.LogoColor || '#059669',
    paddingVertical: scale(14),
    borderRadius: 10,
    shadowColor: Colors.LogoColor || '#059669',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  primaryActionText: {
    color: 'white',
    fontSize: scale.font(14),
    fontWeight: '600',
    marginLeft: scale(6),
  },
  secondaryActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    paddingVertical: scale(14),
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.LogoColor || '#059669',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  secondaryActionText: {
    color: Colors.LogoColor || '#059669',
    fontSize: scale.font(14),
    fontWeight: '600',
    marginLeft: scale(6),
  },
  viewToggleCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: scale(4),
    marginBottom: scale(16),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  viewToggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(10),
    borderRadius: 6,
  },
  activeViewToggle: {
    backgroundColor: Colors.LogoColor || '#059669',
    shadowColor: Colors.LogoColor || '#059669',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  viewToggleText: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#6b7280',
    marginLeft: scale(6),
  },
  activeViewToggleText: {
    color: 'white',
  },
  loadingCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    paddingVertical: scale(40),
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  loadingText: {
    fontSize: scale.font(16),
    color: '#6b7280',
    marginTop: scale(12),
    fontWeight: '500',
  },
  tableWrapper: {
    backgroundColor: 'white',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  plansContainer: {
    marginTop: scale(8),
  },
  billingToggleCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: scale(16),
    marginBottom: scale(20),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  billingToggleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  billingLabel: {
    fontSize: scale.font(16),
    color: '#6b7280',
    marginHorizontal: scale(12),
    fontWeight: '600',
  },
  activeBillingLabel: {
    color: '#1e293b',
    fontWeight: '700',
  },
  switchWrapper: {
    marginHorizontal: scale(6),
  },
  billingSwitch: {
    transform: [{scaleX: 1.0}, {scaleY: 1.0}],
  },
  savingsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dc2626',
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    borderRadius: 12,
    marginLeft: scale(12),
    shadowColor: '#dc2626',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  savingsText: {
    color: 'white',
    fontSize: scale.font(12),
    fontWeight: '600',
    marginLeft: scale(2),
  },
  plansRow: {
    flexDirection: 'row',
    paddingHorizontal: scale(8),
    paddingBottom: scale(20),
    paddingTop: scale(8),
  },
  planCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginHorizontal: scale(6),
    width: scale(260),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
  },
  currentPlanCardStyle: {
    borderColor: Colors.LogoColor || '#059669',
    borderWidth: 2,
    shadowColor: Colors.LogoColor || '#059669',
    shadowOpacity: 0.1,
  },
  recommendedPlanCard: {
    borderColor: Colors.LogoColor,
    borderWidth: 2,
    transform: [{scale: 1.02}],
    shadowColor: Colors.LogoColor,
    shadowOpacity: 0.1,
  },
  professionalPlanCard: {
    borderColor: Colors.LogoColor,
    borderWidth: 2,
    shadowColor: Colors.LogoColor,
    shadowOpacity: 0.1,
  },
  recommendedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.LogoColor,
    paddingVertical: scale(6),
  },
  recommendedBadgeText: {
    color: 'white',
    fontSize: scale.font(12),
    fontWeight: '600',
    marginLeft: scale(4),
  },
  professionalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.LogoColor,
    paddingVertical: scale(6),
  },
  professionalBadgeText: {
    color: 'white',
    fontSize: scale.font(12),
    fontWeight: '600',
    marginLeft: scale(4),
  },
  currentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.LogoColor || '#059669',
    paddingVertical: scale(6),
  },
  currentBadgeText: {
    color: 'white',
    fontSize: scale.font(12),
    fontWeight: '600',
    marginLeft: scale(4),
  },
  planCardContent: {
    padding: scale(20),
  },
  planHeader: {
    alignItems: 'center',
    marginBottom: scale(20),
  },
  planName: {
    fontSize: scale.font(18),
    fontWeight: '700',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: scale(12),
  },
  planPriceSection: {
    alignItems: 'center',
  },
  planPriceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  planCurrency: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: '#64748b',
  },
  planPrice: {
    fontSize: scale.font(32),
    fontWeight: '800',
    color: Colors.LogoColor || '#059669',
    marginHorizontal: scale(4),
  },
  planPeriod: {
    fontSize: scale.font(14),
    fontWeight: '500',
    color: '#64748b',
    marginTop: scale(2),
  },
  planFeaturesContainer: {
    marginBottom: scale(20),
    gap: scale(10),
  },
  planFeatureRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  planFeatureIcon: {
    width: scale(18),
    height: scale(18),
    borderRadius: scale(9),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(10),
  },
  planFeatureText: {
    fontSize: scale.font(14),
    color: '#4b5563',
    fontWeight: '500',
    flex: 1,
  },
  selectPlanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.LogoColor || '#059669',
    paddingVertical: scale(14),
    borderRadius: 10,
    shadowColor: Colors.LogoColor || '#059669',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  currentSelectButton: {
    backgroundColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOpacity: 0.05,
  },
  recommendedSelectButton: {
    backgroundColor: Colors.LogoColor,
    shadowColor: Colors.LogoColor,
  },
  professionalSelectButton: {
    backgroundColor: Colors.LogoColor,
    shadowColor: Colors.LogoColor,
  },
  selectPlanButtonText: {
    color: 'white',
    fontSize: scale.font(16),
    fontWeight: '600',
    marginRight: scale(6),
  },
  currentSelectButtonText: {
    color: '#64748b',
  },
});
