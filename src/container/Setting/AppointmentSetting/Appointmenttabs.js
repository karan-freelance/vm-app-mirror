'use client';

import {useState, useEffect} from 'react';
import {StyleSheet, ScrollView, View, TouchableOpacity} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import Text from '@components/Text';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import FloatingInputApp from '@components/FloatingInputApp';
import FloatingTimePickerApp from '@components/FloatingTimePickerApp';
import Colors from '@configs/Colors';
import {getStorageData} from '@configs/authToken';

// Tab components
const TabBar = ({tabs, activeTab, setActiveTab}) => {
  return (
    <View style={styles.tabBar}>
      {tabs.map((tab, index) => (
        <TouchableOpacity
          key={index}
          style={[styles.tab, activeTab === index && styles.activeTab]}
          onPress={() => setActiveTab(index)}>
          <Text
            style={[
              styles.tabText,
              activeTab === index && styles.activeTabText,
            ]}>
            {tab}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

// SessionTimes Component – handleBlur added
const SessionTimes = ({values, handleChange, handleBlur, prefix}) => {
  return (
    <View style={styles.sessionContainer}>
      <Text style={styles.sessionTitle}>Morning Session</Text>

      <FloatingTimePickerApp
        placeholder="Start Time"
        value={values[`${prefix}_morning_start`]}
        onChangeTime={handleChange(`${prefix}_morning_start`)}
        onBlur={handleBlur(`${prefix}_morning_start`)}
        containerStyle={styles.timePickerHalf}
      />
      <FloatingTimePickerApp
        placeholder="End Time"
        marginTop={10}
        value={values[`${prefix}_morning_end`]}
        onChangeTime={handleChange(`${prefix}_morning_end`)}
        onBlur={handleBlur(`${prefix}_morning_end`)}
        containerStyle={styles.timePickerHalf}
      />

      <Text style={styles.sessionTitle}>Afternoon Session</Text>

      <FloatingTimePickerApp
        placeholder="Start Time"
        value={values[`${prefix}_afternoon_start`]}
        onChangeTime={handleChange(`${prefix}_afternoon_start`)}
        onBlur={handleBlur(`${prefix}_afternoon_start`)}
        containerStyle={styles.timePickerHalf}
        defaultPeriod="PM"
      />
      <FloatingTimePickerApp
        placeholder="End Time"
        marginTop={10}
        value={values[`${prefix}_afternoon_end`]}
        onChangeTime={handleChange(`${prefix}_afternoon_end`)}
        onBlur={handleBlur(`${prefix}_afternoon_end`)}
        containerStyle={styles.timePickerHalf}
        defaultPeriod="PM"
      />

      <Text style={styles.sessionTitle}>Evening Session</Text>

      <FloatingTimePickerApp
        placeholder="Start Time"
        value={values[`${prefix}_evening_start`]}
        onChangeTime={handleChange(`${prefix}_evening_start`)}
        onBlur={handleBlur(`${prefix}_evening_start`)}
        containerStyle={styles.timePickerHalf}
        defaultPeriod="PM"
      />
      <FloatingTimePickerApp
        placeholder="End Time"
        marginTop={10}
        value={values[`${prefix}_evening_end`]}
        onChangeTime={handleChange(`${prefix}_evening_end`)}
        onBlur={handleBlur(`${prefix}_evening_end`)}
        containerStyle={styles.timePickerHalf}
        defaultPeriod="PM"
      />
    </View>
  );
};

// OPD Tab Content
const OPDTab = ({values, handleChange, handleBlur, touched, errors}) => {
  return (
    <View style={styles.tabContent}>
      <FloatingInputApp
        marginTop={16}
        placeholder={'Fees'}
        value={values.opd_fees}
        onChangeText={handleChange('opd_fees')}
        onBlur={handleBlur('opd_fees')}
        keyboardType="number-pad"
        errorMessage={touched.opd_fees && errors.opd_fees}
      />
      <FloatingInputApp
        placeholder={'Follow Up Days'}
        marginTop={16}
        value={values.opd_followup_days}
        onChangeText={handleChange('opd_followup_days')}
        onBlur={handleBlur('opd_followup_days')}
        keyboardType="number-pad"
        errorMessage={touched.opd_followup_days && errors.opd_followup_days}
      />
      <FloatingInputApp
        placeholder={'Follow Up Fees'}
        marginTop={16}
        value={values.opd_followup_fees}
        onChangeText={handleChange('opd_followup_fees')}
        onBlur={handleBlur('opd_followup_fees')}
        keyboardType="number-pad"
        errorMessage={touched.opd_followup_fees && errors.opd_followup_fees}
      />
      <FloatingInputApp
        placeholder={'Appointment Duration'}
        marginTop={16}
        value={values.opd_appointment_duration}
        onChangeText={handleChange('opd_appointment_duration')}
        onBlur={handleBlur('opd_appointment_duration')}
        keyboardType="number-pad"
        errorMessage={
          touched.opd_appointment_duration && errors.opd_appointment_duration
        }
      />

      <SessionTimes
        values={values}
        handleChange={handleChange}
        handleBlur={handleBlur}
        prefix="opd"
      />
    </View>
  );
};

// Therapy Tab Content – handleBlur added
const TherapyTab = ({values, handleChange, handleBlur}) => {
  return (
    <View style={styles.tabContent}>
      <SessionTimes
        values={values}
        handleChange={handleChange}
        handleBlur={handleBlur}
        prefix="therapy"
      />
    </View>
  );
};

const Appointmenttabs = ({onSubmit, initialData = {}}) => {
  const [softwareType, setSoftwareType] = useState(1);
  const [activeTab, setActiveTab] = useState(0);
  const [tabs, setTabs] = useState(['OPD', 'Therapy']);

  const initialValues = {
    opd_fees: initialData.opd_fees || '',
    opd_followup_days: initialData.opd_followup_days || '',
    opd_followup_fees: initialData.opd_followup_fees || '',
    opd_appointment_duration: initialData.opd_appointment_duration || '',
    opd_morning_start: initialData.opd_morning_start || '',
    opd_morning_end: initialData.opd_morning_end || '',
    opd_afternoon_start: initialData.opd_afternoon_start || '',
    opd_afternoon_end: initialData.opd_afternoon_end || '',
    opd_evening_start: initialData.opd_evening_start || '',
    opd_evening_end: initialData.opd_evening_end || '',

    therapy_morning_start: initialData.therapy_morning_start || '',
    therapy_morning_end: initialData.therapy_morning_end || '',
    therapy_afternoon_start: initialData.therapy_afternoon_start || '',
    therapy_afternoon_end: initialData.therapy_afternoon_end || '',
    therapy_evening_start: initialData.therapy_evening_start || '',
    therapy_evening_end: initialData.therapy_evening_end || '',

    ipd_morning_start: initialData.ipd_morning_start || '',
    ipd_morning_end: initialData.ipd_morning_end || '',
    ipd_afternoon_start: initialData.ipd_afternoon_start || '',
    ipd_afternoon_end: initialData.ipd_afternoon_end || '',
    ipd_evening_start: initialData.ipd_evening_start || '',
    ipd_evening_end: initialData.ipd_evening_end || '',

    ot_morning_start: initialData.ot_morning_start || '',
    ot_morning_end: initialData.ot_morning_end || '',
    ot_afternoon_start: initialData.ot_afternoon_start || '',
    ot_afternoon_end: initialData.ot_afternoon_end || '',
    ot_evening_start: initialData.ot_evening_start || '',
    ot_evening_end: initialData.ot_evening_end || '',
  };

  const getValidationSchema = () => {
    return Yup.object().shape({
      opd_fees: tabs.includes('OPD')
        ? Yup.string().required('Fees is required')
        : Yup.string(),
      opd_followup_days: tabs.includes('OPD')
        ? Yup.string().required('Follow up days is required')
        : Yup.string(),
      opd_followup_fees: tabs.includes('OPD')
        ? Yup.string().required('Follow up fees is required')
        : Yup.string(),
      opd_appointment_duration: tabs.includes('OPD')
        ? Yup.string().required('Appointment duration is required')
        : Yup.string(),
    });
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={getValidationSchema()}
      onSubmit={onSubmit}
      enableReinitialize>
      {({handleChange, handleBlur, handleSubmit, values, errors, touched}) => (
        <View style={styles.container}>
          <TabBar
            tabs={tabs}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />

          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}>
            {tabs[activeTab] === 'OPD' && (
              <OPDTab
                values={values}
                handleChange={handleChange}
                handleBlur={handleBlur}
                touched={touched}
                errors={errors}
              />
            )}

            {tabs[activeTab] === 'Therapy' && (
              <TherapyTab
                values={values}
                handleChange={handleChange}
                handleBlur={handleBlur}
              />
            )}

            <ButtonLinear
              white
              title={'Submit'}
              onPress={handleSubmit}
              style={styles.buttonLinear}
            />
          </ScrollView>
        </View>
      )}
    </Formik>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.White,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.White,
    borderBottomWidth: 1,
    borderBottomColor: Colors.Gray,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.Primary,
  },
  tabText: {
    fontSize: 14,
    color: Colors.Gray,
  },
  activeTabText: {
    color: Colors.Primary,
    fontWeight: 'bold',
  },
  tabContent: {
    paddingBottom: 20,
  },
  buttonLinear: {
    marginTop: 24,
    marginBottom: 24,
  },
  sessionContainer: {
    marginTop: 20,
  },
  sessionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    color: Colors.TextPrimary,
  },
  timePickerHalf: {
    width: '48%',
  },
});

export default Appointmenttabs;
