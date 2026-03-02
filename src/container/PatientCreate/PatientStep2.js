'use client';
import {useState, useEffect} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  TouchableOpacity,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

// Import components
import Text from '@components/Text';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Container from '@components/Layout/Container';
import Theme from '@style/Theme';
import scale from '@utils/scale';
import FloatingInputApp from '@components/FloatingInputApp';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import Layout from '@components/Layout/Layout';
import {calcBMI} from '@utils/helpers/patients';
import FloatingMultiSelectDropdownApp from '@components/FloatingMultiSelectDropdownApp';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import Feather from 'react-native-vector-icons/Feather';
import Colors from '@configs/Colors';
import AccordionCard from '@components/AccordionCard';

const step2ValidationSchema = Yup.object({
  // Add validation rules as needed
});

// Step 2: Physical Data, Vital Data, and Illness & History
const PatientStep2 = ({navigation, route}) => {
  const {
    formData,
    updateFormData,
    software_type = 1,
    settings,
  } = route.params || {};
  const [bloodGroups, setBloodGroups] = useState([]);
  const [patientTypes, setPatientTypes] = useState([]);
  const previoustreatmentData = [
    {id: 'Allopathy', name: 'Allopathy'},
    {id: 'Ayurved', name: 'Ayurved'},
    {id: 'Homeopathy', name: 'Homeopathy'},
    {id: 'Naturopathy', name: 'Naturopathy'},
    {id: 'Accupunture', name: 'Accupunture'},
    {id: 'Home Remedies', name: 'Home Remedies'},
    {id: 'Other', name: 'Other'},
  ];
  const [expandedSections, setExpandedSections] = useState({
    physical: false,
    vital: true,
    illness: false,
  });

  const [allExpanded, setAllExpanded] = useState(true);

  const toggleSection = section => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const toggleAllSections = () => {
    const newState = !allExpanded;
    setExpandedSections({
      physical: newState,
      vital: newState,
      illness: newState,
    });
    setAllExpanded(newState);
  };

  useEffect(() => {
    // Mock data for dropdowns
    setBloodGroups([
      {id: '1', name: 'A+'},
      {id: '2', name: 'A-'},
      {id: '3', name: 'B+'},
      {id: '4', name: 'B-'},
      {id: '5', name: 'AB+'},
      {id: '6', name: 'AB-'},
      {id: '7', name: 'O+'},
      {id: '8', name: 'O-'},
    ]);

    setPatientTypes([
      {id: '1', name: 'Vulnerable'},
      {id: '2', name: 'Emergency'},
    ]);
  }, []);

  const initialValues = {
    // Physical Data
    weight: formData?.weight || '',
    weight_type: (formData?.weight_type ?? 0).toString(), // 0=KG,1=Pound
    height: formData?.height || '',
    height_type: (formData?.height_type ?? 0).toString(), // 0: cm, 1: ft/in
    bmi: formData?.bmi || '',
    blood_group: formData?.blood_group || '',

    // Vital Data
    temperature: formData?.temperature || '',
    temperature_type: (formData?.temperature_type ?? 0).toString(), // 0=C,1=F
    spo2: formData?.spo2 || '',
    blood_pressure: formData?.blood_pressure || '',
    pulse: formData?.pulse || '',

    // Illness & History
    present_illness_id: formData?.present_illness_id || '',
    present_illness: formData?.present_illness || [],
    present_illness_duration: formData?.present_illness_duration || '',
    previous_treatment: formData?.previous_treatment || [],
    patient_type: formData?.patient_type || '',
  };

  const upsertIllness = (list, item) => {
    const key = (item.name || '').trim().toLowerCase();
    if (!key) return list;
    const exists = list.some(x => (x.name || '').trim().toLowerCase() === key);
    return exists ? list : [...list, item];
  };

  const onSubmit = values => {
    // Update the form context with step 2 data
    const updatedFormData = {
      ...formData,
      ...values,
    };
    const merged = {...(formData || {}), ...values};
    if (updateFormData) {
      updateFormData(merged);
    }

    // Navigate to the next step with the updated form data
    navigation.navigate('PatientStep3', {
      formData: merged,
      updateFormData,
      software_type,
    });
  };

  // Calculate BMI when weight and height change
  const calculateBMI = (weight, height, setFieldValue) => {
    if (weight && height) {
      const heightInMeters = height / 100;
      const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(2);
      setFieldValue('bmi', bmi.toString());
    }
  };

  // Skip this step for software type 6
  useEffect(() => {
    if (software_type === 6) {
      navigation.navigate('PatientStep3', {
        formData,
        updateFormData,
        software_type,
      });
    }
  }, [software_type, navigation, formData, updateFormData]);

  // If software type is 6, don't render this step
  if (software_type === 6) {
    return null;
  }

  useEffect(() => {
    if (
      settings &&
      !settings.physical_data &&
      !settings.vital_data &&
      !settings.illness_history
    ) {
      navigation.replace('PatientStep3', {
        formData,
        updateFormData,
        software_type,
        settings,
      });
    }
  }, [settings]);

  return (
    <Container style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{flex: 1}}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <Formik
            initialValues={initialValues}
            validationSchema={step2ValidationSchema}
            onSubmit={onSubmit}>
            {({
              handleChange,
              handleBlur,
              handleSubmit,
              setFieldValue,
              values,
              errors,
              touched,
            }) => (
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Expand/Collapse All button */}
                {/* {(settings?.physical_data ||
                  settings?.vital_data ||
                  settings?.illness_history) && (
                  <TouchableOpacity
                    style={styles.expandCollapseButton}
                    onPress={toggleAllSections}>
                    <MaterialIcons
                      name={allExpanded ? 'unfold-less' : 'unfold-more'}
                      size={scale(20)}
                      color={Colors.White}
                    />
                    <Text style={styles.expandCollapseText}>
                      {allExpanded ? 'Collapse All' : 'Expand All'}
                    </Text>
                  </TouchableOpacity>
                )} */}

                {settings?.physical_data && (
                  <AccordionCard
                    title="Physical Data"
                    isExpanded={expandedSections.physical}
                    onToggle={() => toggleSection('physical')}>
                    <View style={styles.inputRow}>
                      <FloatingInputApp
                        placeholder={
                          values.weight_type === '0'
                            ? 'Weight (kg)'
                            : 'Weight (lb)'
                        }
                        value={values.weight}
                        onChangeText={text => {
                          handleChange('weight')(text);
                          setFieldValue(
                            'bmi',
                            calcBMI({...values, weight: text}),
                          );
                        }}
                        onBlur={handleBlur('weight')}
                        errorMessage={touched.weight && errors.weight}
                        styleView={styles.inputHalf}
                        keyboardType="numeric"
                      />
                      <FloatingDropdownApp
                        placeholder="Unit"
                        data={[
                          {id: '0', name: 'KG'},
                          {id: '1', name: 'Pound'},
                        ]}
                        selectedValue={values.weight_type}
                        styleView={styles.inputHalf}
                        onValueChange={v => {
                          setFieldValue('weight_type', v);
                          setFieldValue(
                            'bmi',
                            calcBMI({...values, weight_type: v}),
                          );
                        }}
                      />
                    </View>
                    <View style={styles.inputRow}>
                      <FloatingInputApp
                        placeholder={
                          values.height_type === '0'
                            ? 'Height (cm)'
                            : 'Height (ft)'
                        }
                        value={String(values.height || '')}
                        onChangeText={text => {
                          setFieldValue('height', text);
                          setFieldValue(
                            'bmi',
                            calcBMI({...values, height: text}),
                          );
                        }}
                        onBlur={handleBlur('height')}
                        errorMessage={touched.height && errors.height}
                        styleView={styles.inputHalf}
                        keyboardType="numeric"
                      />
                      <FloatingDropdownApp
                        placeholder="Unit"
                        data={[
                          {id: '0', name: 'CM'},
                          {id: '1', name: 'FT'},
                        ]}
                        selectedValue={values.height_type}
                        onValueChange={v => {
                          setFieldValue('height_type', v);
                          setFieldValue(
                            'bmi',
                            calcBMI({...values, height_type: v}),
                          );
                        }}
                        styleView={styles.inputHalf}
                      />
                    </View>

                    <View style={styles.inputRow}>
                      <FloatingInputApp
                        placeholder={'BMI'}
                        value={values.bmi}
                        onChangeText={handleChange('bmi')}
                        onBlur={handleBlur('bmi')}
                        styleView={styles.inputHalf}
                        keyboardType="numeric"
                        editable={false}
                      />
                      <FloatingDropdownApp
                        placeholder="B-Group"
                        data={bloodGroups}
                        styleView={styles.inputHalf}
                        selectedValue={values.blood_group}
                        onValueChange={value =>
                          setFieldValue('blood_group', value)
                        }
                      />
                    </View>
                  </AccordionCard>
                )}

                {settings?.vital_data && (
                  <AccordionCard
                    title="Vital Data"
                    isExpanded={expandedSections.vital}
                    onToggle={() => toggleSection('vital')}>
                    <View style={styles.inputRow}>
                      <FloatingInputApp
                        placeholder={
                          values.temperature_type === '0'
                            ? 'Temp (°C)'
                            : 'Temp (°F)'
                        }
                        value={values.temperature}
                        onChangeText={handleChange('temperature')}
                        onBlur={handleBlur('temperature')}
                        errorMessage={touched.temperature && errors.temperature}
                        styleView={styles.inputHalf}
                        keyboardType="numeric"
                      />
                      <FloatingDropdownApp
                        placeholder="Unit"
                        data={[
                          {id: '0', name: '°C'},
                          {id: '1', name: '°F'},
                        ]}
                        selectedValue={values.temperature_type}
                        onValueChange={v =>
                          setFieldValue('temperature_type', v)
                        }
                        styleView={styles.inputHalf}
                      />
                    </View>
                    <View style={styles.inputRow}>
                      <FloatingInputApp
                        placeholder={'SPO2'}
                        value={values.spo2}
                        onChangeText={handleChange('spo2')}
                        onBlur={handleBlur('spo2')}
                        styleView={styles.inputHalf}
                        keyboardType="numeric"
                      />
                      <FloatingInputApp
                        placeholder={'BP'}
                        value={values.blood_pressure}
                        onChangeText={handleChange('blood_pressure')}
                        onBlur={handleBlur('blood_pressure')}
                        errorMessage={
                          touched.blood_pressure && errors.blood_pressure
                        }
                        styleView={styles.inputHalf}
                      />
                    </View>

                    <View style={styles.inputRow}>
                      <FloatingInputApp
                        placeholder={'Pulse Rate'}
                        value={values.pulse}
                        onChangeText={handleChange('pulse')}
                        onBlur={handleBlur('pulse')}
                        errorMessage={touched.pulse && errors.pulse}
                        styleView={styles.inputHalf}
                        keyboardType="numeric"
                      />
                    </View>
                  </AccordionCard>
                )}

                {settings?.illness_history && (
                  <AccordionCard
                    title="Illness & History"
                    isExpanded={expandedSections.illness}
                    onToggle={() => toggleSection('illness')}>
                    <View style={{zIndex: 3000, marginTop: 5}}>
                      <View
                        style={{flexDirection: 'row', alignItems: 'center'}}>
                        <View style={{flex: 1}}>
                          <Autocomplete
                            placeholder="Present illness"
                            value={values.present_illness_id}
                            onSelectItem={item => {
                              const newItem = {
                                id: item.id ?? `pi:${item.name}`,
                                name: item.name,
                              };
                              const next = upsertIllness(
                                values.present_illness,
                                newItem,
                              );
                              setFieldValue('present_illness', next);
                              setFieldValue('present_illness_id', ''); // clear input
                            }}
                            onChangeText={text => {
                              setFieldValue('present_illness_id', text);
                            }}
                            clearInput={false}
                            endpoint="/setting/present-illness/search"
                          />
                        </View>
                        <TouchableOpacity
                          onPress={() => {
                            const t = (values.present_illness_id || '').trim();
                            if (!t) return;
                            const newItem = {id: `custom:${t}`, name: t};
                            const next = upsertIllness(
                              values.present_illness,
                              newItem,
                            );
                            setFieldValue('present_illness', next);
                            setFieldValue('present_illness_id', '');
                          }}
                          style={{
                            marginLeft: 8,
                            paddingVertical: 10,
                            paddingHorizontal: 12,
                            borderRadius: 8,
                            backgroundColor: '#eaf8f2',
                          }}>
                          <Text bold>+ Add</Text>
                        </TouchableOpacity>
                      </View>

                      <View style={styles.chipWrap}>
                        {values.present_illness.map(it => (
                          <View key={it.id} style={styles.chip}>
                            <Text style={styles.chipText}>{it.name}</Text>
                            <TouchableOpacity
                              onPress={() => {
                                const next = values.present_illness.filter(
                                  x => x.id !== it.id,
                                );
                                setFieldValue('present_illness', next);
                              }}
                              style={styles.chipClose}>
                              <Feather
                                name="x"
                                size={scale.font(14)}
                                color="#fff"
                              />
                            </TouchableOpacity>
                          </View>
                        ))}
                      </View>
                    </View>

                    <FloatingInputApp
                      placeholder={'Duration'}
                      value={values.present_illness_duration}
                      onChangeText={handleChange('present_illness_duration')}
                      onBlur={handleBlur('present_illness_duration')}
                      marginTop={16}
                      errorMessage={
                        touched.present_illness_duration &&
                        errors.present_illness_duration
                      }
                    />

                    <FloatingMultiSelectDropdownApp
                      data={previoustreatmentData}
                      selectedValues={values.previous_treatment}
                      onValueChange={selectedValues =>
                        setFieldValue('previous_treatment', selectedValues)
                      }
                      placeholder="Previously taken treatment"
                      marginTop={16}
                      maxChipsToShow={5}
                    />

                    <FloatingDropdownApp
                      placeholder="Type of Patient"
                      data={patientTypes}
                      selectedValue={values.patient_type}
                      onValueChange={value =>
                        setFieldValue('patient_type', value)
                      }
                      marginTop={16}
                    />
                  </AccordionCard>
                )}

                <ButtonLinear
                  white
                  title={'Continue'}
                  children={
                    <Image
                      source={require('images/ic_next.png')}
                      style={styles.buttonChildren}
                    />
                  }
                  onPress={handleSubmit}
                  style={styles.buttonLinear}
                />
              </ScrollView>
            )}
          </Formik>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Container>
  );
};

export default PatientStep2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: scale(16),
  },
  card: {
    ...Theme.defaultcard,
  },
  inputRow: {
    flexDirection: 'row',
    marginTop: scale(16),
    justifyContent: 'space-between',
  },
  inputHalf: {
    width: '48%',
  },
  buttonChildren: {
    ...Theme.icons,
    marginLeft: scale(8),
  },
  buttonLinear: {
    marginTop: scale(24),
    marginBottom: scale(24),
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
    alignItems: 'center',
    marginTop: scale(8),
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.LogoColor,
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 12,
    marginRight: 7,
    marginBottom: 7,
    minHeight: 28,
  },
  chipText: {
    color: Colors.White,
    fontSize: scale.font(14),
    fontWeight: '500',
    marginRight: 2,
  },
  chipClose: {
    marginLeft: 6,
    padding: 2,
  },
  expandCollapseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.LogoColor,
    paddingVertical: scale(10),
    paddingHorizontal: scale(16),
    borderRadius: scale(8),
    marginBottom: scale(16),
    alignSelf: 'flex-end',
  },
  expandCollapseText: {
    color: Colors.White,
    fontSize: scale.font(14),
    fontWeight: '600',
    marginLeft: scale(6),
  },
});
