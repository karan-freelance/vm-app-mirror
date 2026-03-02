import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  Switch,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from 'react-native';
import {Formik} from 'formik';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Container from '@components/Layout/Container';
import scale from '@utils/scale';
import api from '@configs/api';
import Colors from '@configs/Colors';
import {AlertError, AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import Routes from '@configs/Routes';

const initialToggleState = {
  additional_info: true,
  id_proof: true,
  department: true,
  load_source: true,
  physical_data: true,
  vital_data: true,
  illness_history: true,
  insurance_details: true,
  payment_billing: true,
  other_charges: false,
  registration_charges: false,
};

const PatientFormSettings = () => {
  useCustomBack(Routes.setting.main);
  const [initialValues, setInitialValues] = useState(initialToggleState);
  const [loading, setLoading] = useState(true);
  const fetchSetting = async () => {
    try {
      const response = await api.getPatientFormSettings();
      if (response.status === 200 && response.data.data) {
        setInitialValues(response.data.data);
      } else {
        setInitialValues(initialToggleState);
      }
    } catch (error) {
      // console.error('Error fetching setting:', error);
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

      const data = await api.SavePatientFormSettings(values);
      if (!data || data.status !== 200) {
        AlertError('Failed to save settings');
      } else {
        setInitialValues(data.data.data);
        AlertSuccess('Success', data.message || 'Settings saved successfully');
      }
    } catch (error) {
      // console.error('Error saving Settings:', error);
      AlertError('Error', 'Failed to save Settings');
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
  return (
    <Container style={styles.container}>
      <ScrollView>
        <Text style={styles.subHeading}>Enable / Disable Components</Text>
        <Formik initialValues={initialValues} onSubmit={handleSubmitForm}>
          {({values, setFieldValue, handleSubmit}) => (
            <>
              {[
                {label: 'Additional Information', key: 'additional_info'},
                {label: 'ID Proof', key: 'id_proof'},
                {label: 'Department', key: 'department'},
                {label: 'Load Source', key: 'load_source'},
                {label: 'Physical Data', key: 'physical_data'},
                {label: 'Vital Data', key: 'vital_data'},
                {label: 'Illness & History', key: 'illness_history'},
                {label: 'Insurance Details', key: 'insurance_details'},
                {label: 'Payment & Billing', key: 'payment_billing'},
                {label: 'Other Charges', key: 'other_charges'},
                {label: 'Registration Charges', key: 'registration_charges'},
              ].map((item, index) => (
                <View key={index} style={styles.switchRow}>
                  <Text style={styles.label}>{item.label}</Text>
                  <Switch
                    value={values[item.key]}
                    onValueChange={val => setFieldValue(item.key, val)}
                    style={styles.switchControl}
                    trackColor={{ false: '#767577', true: '#81c784' }}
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

export default PatientFormSettings;

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  container: {
    padding: scale(16),
  },
  heading: {
    fontSize: scale.font(18),
    fontWeight: 'bold',
    marginBottom: scale(12),
    ...Platform.select({
      ios: {
        fontSize: scale.font(20),
        marginBottom: scale(14),
      },
      android: {
        fontSize: scale.font(18),
        marginBottom: scale(12),
      },
    }),
  },
  subHeading: {
    fontSize: scale.font(16),
    fontWeight: '600',
    marginBottom: scale(16),
    color: '#555',
    ...Platform.select({
      ios: {
        fontSize: scale.font(18),
        marginBottom: scale(18),
      },
      android: {
        fontSize: scale.font(16),
        marginBottom: scale(16),
      },
    }),
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: scale(14),
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    ...Platform.select({
      ios: {
        paddingVertical: scale(16),
      },
      android: {
        paddingVertical: scale(14),
      },
    }),
  },
  label: {
    fontSize: scale.font(15),
    ...Platform.select({
      ios: {
        fontSize: scale.font(16),
      },
      android: {
        fontSize: scale.font(15),
      },
    }),
  },
  saveButton: {
    marginTop: scale(24),
  },
  switchControl: {
    ...Platform.select({
      ios: {
        transform: [{scaleX: 1.1}, {scaleY: 1.1}],
        marginRight: scale(20),
      },
      android: {
        marginRight: scale(4),
      },
    }),
  },
});
