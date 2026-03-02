import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  Switch,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import {Formik} from 'formik';
import Container from '@components/Layout/Container';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import api from '@configs/api';
import {AlertError, AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import Routes from '@configs/Routes';
import {useNavigation} from '@react-navigation/native';

const initialToggleState = {
  appointment_confirmation_msg: true,
  therapy_alert_to_therapist: true,
  therapy_alert_to_patient: true,
  appointment_reminder_to_patient: true,
  visit_reminder: false,
  suvarnaprashan_reminder: false,
  registration_confirmation_msg: true,
  thankyou_inquiry_msg: false,
  birthday_wish_msg: false,
  daily_appt_list_to_doctor: false,
  daily_followup_list_to_doctor: false,
};

const WhatsappMsgSettings = () => {
  useCustomBack(Routes.setting.SmsWhatsappList);
  const [initialValues, setInitialValues] = useState(initialToggleState);
  const [loading, setLoading] = useState(true);
  const {navigate} = useNavigation();

  const fetchSetting = async () => {
    try {
      const res = await api.getWhatsappMsgSettings();
      if (res?.status === 200 && res.data?.data) {
        setInitialValues(res.data.data);
      } else {
        setInitialValues(initialToggleState);
      }
    } catch (e) {
      console.error('Error fetching WhatsApp settings:', e);
      setInitialValues(initialToggleState);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSetting();
  }, []);

  const handleSubmitForm = async values => {
    try {
      setLoading(true);
      const res = await api.saveWhatsappMsgSettings(values);
      if (!res || res.status !== 200) {
        AlertError('Failed to save settings');
      } else {
        setInitialValues(res.data.data);
        AlertSuccess(
          'Success',
          res.data?.message || 'Settings saved successfully',
        );
        navigate(Routes.setting.SmsWhatsappList);
      }
    } catch (e) {
      console.error('Error saving WhatsApp settings:', e);
      AlertError('Error', 'Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.overlay}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const rows = [
    {
      label: 'Appointment Confirmation Message',
      key: 'appointment_confirmation_msg',
    },
    {
      label: 'Therapy Appointment alert to Therapist',
      key: 'therapy_alert_to_therapist',
    },
    {label: 'Therapy alert to Patient', key: 'therapy_alert_to_patient'},
    {
      label: 'Appointment Reminder to Patient',
      key: 'appointment_reminder_to_patient',
    },
    {label: 'Visit Reminder', key: 'visit_reminder'},
    {label: 'Insurance', key: 'insurance_messages'},
    {label: 'Suvarnaprashan Reminder', key: 'suvarnaprashan_reminder'},
    {
      label: 'Registration Confirmation Message',
      key: 'registration_confirmation_msg',
    },
    {label: 'Thank you Message for Inquiry', key: 'thankyou_inquiry_msg'},
    // {label: 'Birthday Wish', key: 'birthday_wish_msg'},
    {
      label: 'Daily appointment patient list to doctor',
      key: 'daily_appt_list_to_doctor',
    },
    {
      label: 'Daily follow up patient list to doctor',
      key: 'daily_followup_list_to_doctor',
    },
  ];

  return (
    <Container style={styles.container}>
      <ScrollView>
        <Text style={styles.subHeading}>
          WhatsApp Msg Setting — Enable / Disable
        </Text>

        <Formik initialValues={initialValues} onSubmit={handleSubmitForm}>
          {({values, setFieldValue, handleSubmit}) => (
            <>
              {rows.map((item, idx) => (
                <View key={idx} style={styles.switchRow}>
                  <Text style={styles.label}>{item.label}</Text>
                  <Switch
                    value={!!values[item.key]}
                    onValueChange={v => setFieldValue(item.key, v)}
                  />
                </View>
              ))}

              <ButtonLinear
                title="Save Settings"
                white
                style={styles.saveButton}
                onPress={handleSubmit}
              />
            </>
          )}
        </Formik>
      </ScrollView>
    </Container>
  );
};

export default WhatsappMsgSettings;

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  container: {padding: scale(16)},
  subHeading: {
    fontSize: scale.font(16),
    fontWeight: '600',
    marginBottom: scale(16),
    color: '#555',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: scale(14),
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  label: {fontSize: scale.font(15), flex: 1, paddingRight: scale(12)},
  saveButton: {marginTop: scale(24)},
});
