'use client';

import React, {useEffect, useState, useContext} from 'react';
import {StyleSheet} from 'react-native';
import Theme from '@style/Theme';
import Container from '@components/Layout/Container';
import api from '@configs/api';
import Routes from '@configs/Routes';
import {AlertError, AlertSuccess} from '@configs/alert';
import {useLoading} from '@context/LoadingContext';
import {AuthContext} from '@context/AuthContext';
import useCustomBack from '@hooks/useCustomBack';

import AppTabs from './AppTabs';
const AppointmentSetting = ({route, navigation}) => {
  useCustomBack(Routes.setting.main);
  const {setLoading} = useLoading();
  const {user} = useContext(AuthContext);
  const [initialData, setInitialData] = useState({});

  const loadAppointmentSettings = async () => {
    const response = await api.get('setting/appointment-calendar');
    if (response.status === 200) {
      const consultation = response.data.data.consultation;
      // console.log('consultation data:', consultation);
      const therapy = response.data.data.therapy;

      // Helper function to convert time format from HH:MM:SS to HH:MM
      const formatTime = timeString => {
        if (!timeString) return '';
        return timeString.split(':').slice(0, 2).join(':');
      };

      setInitialData({
        opd_appointment_duration:
          String(consultation.calender_slot_duration) || '30',
        opd_morning_start:
          formatTime(consultation.morning_start_time) || '09:00',
        opd_morning_end: formatTime(consultation.morning_end_time) || '12:00',
        opd_afternoon_start:
          formatTime(consultation.afternoon_start_time) || '15:00',
        opd_afternoon_end:
          formatTime(consultation.afternoon_end_time) || '17:00',
        opd_evening_start:
          formatTime(consultation.evening_start_time) || '17:00',
        opd_evening_end: formatTime(consultation.evening_end_time) || '19:00',
        therapy_appointment_duration:
          String(therapy.calender_slot_duration) || '30',
        therapy_morning_start:
          formatTime(therapy.morning_start_time) || '09:00',
        therapy_morning_end: formatTime(therapy.morning_end_time) || '12:00',
        therapy_afternoon_start:
          formatTime(therapy.afternoon_start_time) || '15:00',
        therapy_afternoon_end:
          formatTime(therapy.afternoon_end_time) || '17:00',
        therapy_evening_start:
          formatTime(therapy.evening_start_time) || '17:00',
        therapy_evening_end: formatTime(therapy.evening_end_time) || '19:00',
      });
    }
  };

  useEffect(() => {
    loadAppointmentSettings();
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
      const response = await api.post('setting/appointment-calendar', formData);
      if (response.status === 200) {
        navigation.navigate(Routes.setting.main);
        AlertSuccess('Success', 'Appointment settings updated successfully');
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
      <AppTabs onSubmit={onSubmit} initialData={initialData} />
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    ...Theme.container,
  },
  buttonLinear: {
    marginTop: 52,
  },
  dropdownContainer: {
    flex: 1,
    marginHorizontal: 4,
  },
});

export default AppointmentSetting;
