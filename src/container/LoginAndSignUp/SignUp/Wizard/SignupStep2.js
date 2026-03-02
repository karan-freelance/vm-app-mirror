'use client';

import React, {useState, useEffect} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useLoading} from '@context/LoadingContext';
import {AlertError} from '@configs/alert';
import {saveStorageData} from '@configs/authToken';
import api from '@configs/api';

// Import components
import Text from '@components/Text';
import Container from '@components/Layout/Container';
import HeaderButton from '@components/HeaderButton';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import PricePlanTable from '../PricePlanTable';
import {useSignupFormData} from './SignupWizardForm';
import {Colors} from '@configs';
import Theme from '@style/Theme';
import scale from '@utils/scale';

const SignupStep2 = () => {
  const {navigate, goBack} = useNavigation();
  const {setLoading} = useLoading();
  const {formData, updateFormData} = useSignupFormData();

  const [plans, setPlans] = useState(formData.plans || []);
  const [columns, setColumns] = useState(formData.columns || []);
  const [columnsID, setColumnsID] = useState(formData.columnsID || []);
  const [isYearly, setIsYearly] = useState(formData.isYearly || true);
  const [selectedPlan, setSelectedPlan] = useState(formData.selectedPlan);

  useEffect(() => {
    const fetchPlans = async () => {
      setLoading(true);
      try {
        await saveStorageData('software_type_id', 1);
        await saveStorageData('software_type', 1);
        const response = await api.priceplans();
        if (response.status === 200) {
          setPlans(response.data.plans);
          setColumns(response.data.columns);
          setColumnsID(response.data.columnsID);

          updateFormData({
            plans: response.data.plans,
            columns: response.data.columns,
            columnsID: response.data.columnsID,
          });
        } else {
          AlertError('Error', response.message);
        }
      } catch (error) {
        AlertError('Error', error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, []);

  const handleYearlyToggle = value => {
    setIsYearly(value);
    updateFormData({isYearly: value});
  };

  const onBuyPlan = async (planId, planDetails) => {
    setLoading(true);
    try {
      await saveStorageData('plan_id', planId);
      await saveStorageData('isYearly', isYearly ? 1 : 0);
      await saveStorageData(
        'selectedFeatures',
        planDetails?.selectedFeatures || null,
      );
      await saveStorageData(
        'finalPrice',
        planDetails?.finalPrice?.toString() || '0',
      );
      const planAmount = planDetails?.finalPrice || 0;

      updateFormData({
        selectedPlan: planId,
        finalPrice: planDetails?.finalPrice || 0,
        checkedFeatures: planDetails?.selectedFeatures || {},
      });
      const hasAddon = await api.addonByPlans(planId);
      if (hasAddon.data.data.length > 0) {
        navigate('SignupStep3');
      } else {
        const cartItems = hasAddon.data.data;
        await saveStorageData('cartItems', cartItems);
        updateFormData({cartItems, planAmount});
        navigate('SignupStep4');
      }
    } catch (error) {
      AlertError('Error', 'Failed to save plan selection');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container style={styles.container}>
      <ScrollView>
        <Text style={styles.stepTitle}>Our Subscription Plans</Text>

        <PricePlanTable
          onBuyPlan={onBuyPlan}
          isYearly={isYearly}
          setIsYearly={handleYearlyToggle}
          columns={columns}
          plans={plans}
          columnsID={columnsID}
        />
      </ScrollView>
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    ...Theme.container,
  },
  scrollContainer: {
    flexGrow: 1,
    // paddingHorizontal: 16,
  },
  stepTitle: {
    fontSize: scale.font(24),
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: scale(10),
    color: Colors.TextPrimary,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  switchLabel: {
    fontSize: 14,
    color: Colors.Black,
    marginHorizontal: 10,
    fontWeight: 'bold',
  },
});

export default SignupStep2;
