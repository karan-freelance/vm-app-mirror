'use client';

import React, {useContext, useEffect, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {AuthContext} from '@context/AuthContext';
import {useLoading} from '@context/LoadingContext';
import {Routes} from '@configs';
import {AllSignupremoveStorage, getStorageData} from '@configs/authToken';
import {AlertError, AlertSuccess} from '@configs/alert';
import api from '@configs/api';

// Import components
import Container from '@components/Layout/Container';
import HeaderButton from '@components/HeaderButton';
import TabSettings from './TabSettings';
import {useSignupFormData} from './SignupWizardForm';
import Theme from '@style/Theme';
import Text from '@components/Text';
import scale from '@utils/scale';

const SignupStep6 = () => {
  const {login} = useContext(AuthContext);
  const {setLoading} = useLoading();
  const {navigate, goBack} = useNavigation();
  const {formData, updateFormData} = useSignupFormData();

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
      const formDataObj = new FormData();

      Object.entries(values).forEach(([key, value]) => {
        if (value) {
          formDataObj.append(key, value);
        }
      });

      const response = await api.post('signup/basic-setting', formDataObj);

      if (response.status === 200) {
        await AllSignupremoveStorage('all');
        AlertSuccess('Success', 'Registration completed successfully!');
        navigate(Routes.SignUpSuccessful);
      } else {
        AlertError('Error', response.data.message || 'Something went wrong');
      }
    } catch (error) {
      console.error(error);
      AlertError('Error', error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container style={styles.container}>
      {/* <HeaderButton headertitle="Basic Settings" onPress={goBack} /> */}
      <Text
        center
        size={24}
        bold
        marginTop={scale(10)}
        marginBottom={scale(10)}>
        Basic Settings
      </Text>
      <TabSettings onSubmit={onSubmit} initialData={initialData} />
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    ...Theme.container,
  },
});

export default SignupStep6;
