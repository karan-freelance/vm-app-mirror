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
    setInitialData({
      opd_fees: '',
      opd_followup_days: '',
      opd_followup_fees: '',
      opd_appointment_duration: '',
      opd_morning_start: '',
      opd_morning_end: '',
    });
  }, []);

  const onSubmit = async values => {
    setLoading(true);
    try {
      const formData = new FormData();

      Object.entries(values).forEach(([key, value]) => {
        if (value) {
          formData.append(key, value);
        }
      });

      // Submit data to API
      const response = await api.post('signup/basic-setting', formData);
      console.log(response);
      if (response.status === 200) {
        await AllSignupremoveStorage('all');
        navigate(Routes.SignUpSuccessful);
      } else {
        AlertError('Error', response.data.message || 'Something went wrong');
      }
    } catch (error) {
      console.log(error);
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
