'use client';

import React from 'react';
import {StyleSheet, View, Switch} from 'react-native';
import {useFormikContext} from 'formik';
import FloatingInputApp from '@components/FloatingInputApp';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import Layout from '@components/Layout/Layout';
import Text from '@components/Text';
import TherapyForm from '@components/TherapyForm';
import scale from '@utils/scale';
import Theme from '@style/Theme';

function PolicyTherapySection({
  ayushPolicy,
  setAyushPolicy,
  insurancestatus,
  setinsuranceStatus,
  adviceTherapy,
  setAdviceTherapy,
  therapyFormData,
  setTherapyFormData,
  onClearPackage,
}) {
  const {setFieldValue, values, errors, touched, handleChange, handleBlur} =
    useFormikContext();

  return (
    <Layout style={styles.card}>
      <Text size={20} lineHeight={24} bold marginBottom={16}>
        Policy & Therapy
      </Text>

      {/* Ayush Policy */}
      <View style={styles.toggleRow}>
        <Text bold size={15} lineHeight={scale.font(20)}>
          Ayush Policy
        </Text>
        <Switch
          trackColor={{false: '#ccc', true: '#0a7d3e'}}
          thumbColor="#fff"
          ios_backgroundColor="#ccc"
          onValueChange={value => {
            setAyushPolicy(value);
            if (!value) {
              setFieldValue('policy_remarks', '');
            }
          }}
          value={ayushPolicy}
        />
      </View>

      {ayushPolicy && (
        <>
          <FloatingInputApp
            placeholder={'Name of Company'}
            value={values.insurance_company_name}
            onChangeText={handleChange('insurance_company_name')}
            onBlur={handleBlur('insurance_company_name')}
            marginTop={16}
          />

          <FloatingInputApp
            placeholder="Name of TPA"
            value={values.insurance_tpa}
            onChangeText={handleChange('insurance_tpa')}
            onBlur={handleBlur('insurance_tpa')}
            marginTop={16}
          />

          <FloatingInputApp
            placeholder={'Insurance Amount'}
            value={values.insurance_amount}
            onChangeText={handleChange('insurance_amount')}
            onBlur={handleBlur('insurance_amount')}
            keyboardType="numeric"
            marginTop={16}
          />

          <FloatingDatePickerApp
            placeholder={'Expiry Date'}
            value={values.insurance_exp_date}
            onChangeDate={date => setFieldValue('insurance_exp_date', date)}
            marginTop={16}
          />

          <FloatingInputApp
            placeholder="Policy Remark"
            value={values.policy_remarks}
            onChangeText={handleChange('policy_remarks')}
            onBlur={handleBlur('policy_remarks')}
            errorMessage={touched.policy_remarks && errors.policy_remarks}
            marginTop={16}
          />

          <View style={styles.toggleRow}>
            <Text bold size={15} lineHeight={scale.font(20)}>
              Proccess Insurance Claim ?
            </Text>
            <Switch
              trackColor={{false: '#ccc', true: '#0a7d3e'}}
              thumbColor="#fff"
              // ios_backgroundColor="#ccc"
              onValueChange={value => {
                setinsuranceStatus(value);
              }}
              value={insurancestatus}
            />
          </View>
        </>
      )}

      <View style={styles.toggleRow}>
        <Text bold size={15} lineHeight={scale.font(20)}>
          Advice Therapy
        </Text>
        <Switch
          trackColor={{false: '#ccc', true: '#0a7d3e'}}
          thumbColor="#fff"
          // ios_backgroundColor="#ccc"
          value={adviceTherapy}
          onValueChange={value => {
            setAdviceTherapy(value);
            if (!value) {
              onClearPackage();
            }
          }}
        />
      </View>

      <TherapyForm
        visible={adviceTherapy}
        value={therapyFormData}
        onChange={setTherapyFormData}
      />
    </Layout>
  );
}

export default PolicyTherapySection;

const styles = StyleSheet.create({
  card: {
    ...Theme.defaultcard,
    marginBottom: scale(16),
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: scale(8),
  },
});
