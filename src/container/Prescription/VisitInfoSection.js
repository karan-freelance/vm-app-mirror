'use client';

import React from 'react';
import {StyleSheet} from 'react-native';
import {useFormikContext} from 'formik';
import FloatingInputApp from '@components/FloatingInputApp';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import Layout from '@components/Layout/Layout';
import Text from '@components/Text';
import scale from '@utils/scale';
import Theme from '@style/Theme';
import {updateDateByDays} from '@utils/formikHelpers';

function VisitInfoSection() {
  const {setFieldValue, values, errors, touched, handleChange, handleBlur} =
    useFormikContext();

  const handleMedicineDaysChange = text => {
    handleChange('no_of_days')(text);
    updateDateByDays(
      values,
      setFieldValue,
      'date',
      'no_of_days',
      'next_followup_date',
      'YYYY-MM-DD',
      text,
    );
  };

  return (
    <Layout style={styles.card}>
      <Text size={20} lineHeight={24} bold marginBottom={16}>
        Visit Information
      </Text>

      <FloatingDatePickerApp
        value={values.date}
        onChangeDate={newDate => setFieldValue('date', newDate)}
        placeholder="Visit Date"
        dateFormat="DD/MM/YYYY"
        errorMessage={touched.date && errors.date}
        marginTop={scale(16)}
      />

      <FloatingInputApp
        placeholder="Medicine Days"
        value={values.no_of_days}
        onChangeText={handleMedicineDaysChange}
        onBlur={handleBlur('no_of_days')}
        keyboardType="numeric"
        errorMessage={touched.no_of_days && errors.no_of_days}
        marginTop={scale(16)}
      />

      <FloatingDatePickerApp
        value={values.next_followup_date}
        onChangeDate={newDate => setFieldValue('next_followup_date', newDate)}
        placeholder="Next Followup Date"
        dateFormat="DD/MM/YYYY"
        errorMessage={touched.next_followup_date && errors.next_followup_date}
        marginTop={scale(16)}
        style={{marginBottom: scale(16)}}
      />
    </Layout>
  );
}

export default VisitInfoSection;

const styles = StyleSheet.create({
  card: {
    ...Theme.defaultcard,
    marginBottom: scale(16),
  },
});
