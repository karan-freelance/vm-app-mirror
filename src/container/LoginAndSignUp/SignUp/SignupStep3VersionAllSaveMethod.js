'use client';

import {useContext, useEffect, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {AuthContext} from '@context/AuthContext';
import {useLoading} from '@context/LoadingContext';
import {Routes} from '@configs';
import {AllSignupremoveStorage, getStorageData} from '@configs/authToken';
import {AlertError, AlertSuccess} from '@configs/alert';
import api from '@configs/api';
import Theme from '@style/Theme';
import HeaderButton from '@components/HeaderButton';
import Container from '@components/Layout/Container';
import TabSettings from './tab-settings';

const SignupStep3 = () => {
  const {login} = useContext(AuthContext);
  const {setLoading} = useLoading();
  const {navigate} = useNavigation();
  const [initialData, setInitialData] = useState({});

  useEffect(() => {
    const fetchPrefilledData = async () => {
      try {
        const step2_data = await getStorageData('step2_data');
        if (Array.isArray(step2_data)) {
          const formDataObject = Object.fromEntries(step2_data);

          // Map old data structure to new tabbed structure
          setInitialData({
            opd_fees: formDataObject.consultation_fees || '',
            opd_followup_days: formDataObject.followup_days || '',
            opd_followup_fees: formDataObject.followup_fees || '',
            opd_appointment_duration:
              formDataObject.appointment_duration_consultation || '',
            opd_morning_start: formDataObject.clinic_start_time || '',
            opd_morning_end: formDataObject.clinic_end_time || '',
          });
        }
      } catch (error) {
        console.error('Error fetching prefilled data:', error);
      }
    };

    fetchPrefilledData();
  }, []);

  // Submit Function
  const onSubmit = async values => {
    setLoading(true);
    try {
      const formData = new FormData();

      // Append all form values to formData
      Object.entries(values).forEach(([key, value]) => {
        if (value) {
          formData.append(key, value);
        }
      });

      // Get stored data from previous steps
      const auth_id = await getStorageData('authid');
      const step1_data = await getStorageData('step1_data');
      const step2_data = await getStorageData('step2_data');
      const software_type = await getStorageData('software_type_id');
      const plan_id = await getStorageData('plan_id');
      const isYearly = await getStorageData('isYearly');
      const cartItems = await getStorageData('cartItems');
      const logo_file = await getStorageData('logo_file');

      // Append additional data
      formData.append('auth_id', auth_id);
      formData.append('software_type', software_type);
      formData.append('is_yearly', isYearly);
      formData.append('step1_data', JSON.stringify(step1_data));
      formData.append('step2_data', JSON.stringify(step2_data));
      formData.append('addon_items', JSON.stringify(cartItems));
      formData.append('plan_id', plan_id);

      // Append logo file if exists
      if (logo_file?.uri) {
        formData.append('logo_file', {
          uri: logo_file.uri,
          type: logo_file.type,
          name: logo_file.name,
        });
      }
      console.log('formData', formData);
      // Submit data to API
      /*const response = await api.post('signup/final', formData);

      if (response.status === 200) {
        AlertSuccess('Success', 'Signup successfully');
        await AllSignupremoveStorage('all');
        await login(response.data);
        navigate(Routes.SignUpSuccessful);
      } else {
        AlertError('Error', response.data.message || 'Something went wrong');
      }*/
    } catch (error) {
      console.error(error);
      AlertError('Error', error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container style={styles.container}>
      <HeaderButton route={Routes.SignupStep2} headertitle="Basic Settings" />
      {/* <View style={styles.headerTextContainer}>
        <Text size={13} lineHeight={16} bold marginTop={8}>
          Step 3 of 3
        </Text>
        <Text size={24} lineHeight={28} bold marginTop={8}>
          Doctor Schedule & Fees
        </Text>
      </View> */}

      <TabSettings onSubmit={onSubmit} initialData={initialData} />
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    ...Theme.container,
  },
  headerTextContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
});

export default SignupStep3;
