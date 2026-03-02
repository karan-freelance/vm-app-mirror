import React, {useMemo} from 'react';
import {View, StyleSheet, Switch, TouchableOpacity} from 'react-native';
import {Formik} from 'formik';
import Container from '@components/Layout/Container';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import FloatingInputApp from '@components/FloatingInputApp';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import Text from '@components/Text';
import {ScrollView} from 'react-native-gesture-handler';
import {updateUniqueIdSettings} from '@services/settings';
import Routes from '@configs/Routes';
import {useNavigation} from '@react-navigation/native';
import {useLoading} from '@context/LoadingContext';
import {AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';

const year_typeOptions = [
  // {key: 'calendar', label: 'Year (Jan-Dec)'},
  {key: 'financial', label: 'Financial Year'},
  {key: 'current', label: 'Current Year'},
];

const number_typeOptions = [
  {key: 'financial', label: 'Financial Year'},
  {key: 'yearly', label: 'Yearly'},
  {key: 'monthly', label: 'Monthly'},
  {key: 'incremental', label: 'Incremental'},
];

const default_zeroOptions = [1, 2, 3, 4, 5, 6];

const EditUniqueIdSetting = ({route}) => {
  const {item} = route.params;
  const {setLoading, loading} = useLoading();
  const navigation = useNavigation();
  const returnWithZerosLoop = (value, loop) => {
    return String(value).padStart(loop, '0');
  };
  useCustomBack(Routes.setting.uniqueIdSettingsList);

  const generateExample = values => {
    // Default Zero logic
    const numLen = values.default_zero || 1;

    const number = returnWithZerosLoop(
      values.last_inc_no,
      values.default_zero || 1,
    );

    // Year/Financial logic
    const now = new Date();
    const year = now.getFullYear();
    const next = year + 1;
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    let yearPart = '';

    if (values.include_year) {
      if (values.year_type === 'financial') {
        yearPart = `${year}-${next.toString().slice(-2)}`;
      } else if (values.year_type === 'calendar') {
        yearPart = `${year}`;
      } else if (values.year_type === 'current') {
        yearPart = `${year}`;
      }
    }

    let example = '';
    if (values.prefix) example += `${values.prefix}/`;
    if (values.include_department) example += 'KC/';
    if (yearPart) example += `${yearPart}/`;
    example += number;

    return example;
  };
  const handleSubmitForm = async values => {
    try {
      setLoading(true);
      const data = await updateUniqueIdSettings(values);
      if (!data || data.status !== 200) {
        AlertError('Failed to save settings');
      } else {
        AlertSuccess('Success', data.message || 'Settings saved successfully');
        navigation.navigate(Routes.setting.uniqueIdSettingsList, {}, true);
      }
    } catch (error) {
      console.error('Error saving Settings:', error);
      AlertError('Error', 'Failed to save Settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container style={styles.container}>
      <Formik
        initialValues={{
          module_type: item.items.module_type,
          auto_generate: item.items.auto_generate,
          disable_manual: item.items.disable_manual || false,
          prefix: item.items.prefix || '',
          include_department: item.items.include_department,
          include_year: item.items.include_year || true,
          year_type: item.items.year_type || 'financial',
          number_type: item.items.number_type || 'financial',
          default_zero: item.items.default_zero || 1,
          last_inc_no: item.items.last_inc_no || 1,
          category_wise_invoice: !!item.items.category_wise_invoice,
        }}
        onSubmit={handleSubmitForm}>
        {({handleChange, values, setFieldValue, handleSubmit}) => (
          <ScrollView>
            <>
              <Text style={styles.heading}>Settings - Unique ID</Text>
              <Text style={styles.subheading}>{item.label} Number</Text>

              {false && !values.disable_manual && (
                <View style={styles.toggleRow}>
                  <Text style={styles.label}>Generate Auto Series</Text>
                  <Switch
                    value={values.auto_generate}
                    disabled={values.disable_manual}
                    onValueChange={val => setFieldValue('auto_generate', val)}
                  />
                </View>
              )}

              {values.auto_generate && (
                <>
                  <FloatingInputApp
                    placeholder="Prefix"
                    value={values.prefix}
                    onChangeText={handleChange('prefix')}
                    marginTop={scale(20)}
                  />

                  <View style={styles.toggleRow}>
                    <Text style={styles.label}>Include Department</Text>
                    <Switch
                      value={values.include_department}
                      onValueChange={val =>
                        setFieldValue('include_department', val)
                      }
                      trackColor={{false: '#ccc', true: '#0a7d3e'}}
                      thumbColor="#fff"
                    />
                  </View>

                  <View style={styles.toggleRow}>
                    <Text style={styles.label}>Include Year</Text>
                    <Switch
                      value={values.include_year}
                      onValueChange={val => setFieldValue('include_year', val)}
                      trackColor={{false: '#ccc', true: '#0a7d3e'}}
                      thumbColor="#fff"
                    />
                  </View>

                  {values.module_type === 'invoice' && (
                    <View style={styles.toggleRow}>
                      <Text style={styles.label}>Category Wise Billing</Text>
                      <Switch
                        value={values.category_wise_invoice}
                        onValueChange={val =>
                          setFieldValue('category_wise_invoice', val)
                        }
                        trackColor={{false: '#ccc', true: '#0a7d3e'}}
                        thumbColor="#fff"
                      />
                    </View>
                  )}

                  {/* Year Type Selection */}
                  {values.include_year && (
                    <>
                      <Text style={[styles.label, {marginTop: 14}]}>
                        Year Type
                      </Text>
                      <View style={styles.number_typeRow}>
                        {year_typeOptions.map(option => (
                          <TouchableOpacity
                            key={option.key}
                            onPress={() =>
                              setFieldValue('year_type', option.key)
                            }
                            style={[
                              styles.typeButton,
                              values.year_type === option.key &&
                                styles.activeTypeButton,
                            ]}>
                            <Text
                              style={[
                                styles.typeLabel,
                                values.year_type === option.key &&
                                  styles.activeTypeLabel,
                              ]}>
                              {option.label}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </>
                  )}

                  <Text style={[styles.label, {marginTop: 24}]}>
                    Number Type
                  </Text>
                  <View style={styles.number_typeRow}>
                    {number_typeOptions.map(option => (
                      <TouchableOpacity
                        key={option.key}
                        onPress={() => setFieldValue('number_type', option.key)}
                        style={[
                          styles.typeButton,
                          values.number_type === option.key &&
                            styles.activeTypeButton,
                        ]}>
                        <Text
                          style={[
                            styles.typeLabel,
                            values.number_type === option.key &&
                              styles.activeTypeLabel,
                          ]}>
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {/* Default Zero Dropdown */}
                  <Text style={[styles.label, {marginTop: 20}]}>
                    Default Zero
                  </Text>
                  <View style={styles.number_typeRow}>
                    {default_zeroOptions.map(num => (
                      <TouchableOpacity
                        key={num}
                        onPress={() => setFieldValue('default_zero', num)}
                        style={[
                          styles.typeButton,
                          values.default_zero === num &&
                            styles.activeTypeButton,
                        ]}>
                        <Text
                          style={[
                            styles.typeLabel,
                            values.default_zero === num &&
                              styles.activeTypeLabel,
                          ]}>
                          {num}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <FloatingInputApp
                    placeholder="Increment Number"
                    value={values.last_inc_no.toString()}
                    onChangeText={handleChange('last_inc_no')}
                    marginTop={scale(20)}
                  />

                  <Text style={styles.exampleLabel}>Example:</Text>
                  <Text style={styles.exampleValue}>
                    {generateExample(values)}
                  </Text>
                </>
              )}

              <ButtonLinear
                title="Save"
                white
                style={styles.saveButton}
                onPress={handleSubmit}
              />
            </>
          </ScrollView>
        )}
      </Formik>
    </Container>
  );
};

export default EditUniqueIdSetting;

const styles = StyleSheet.create({
  container: {
    padding: scale(16),
  },
  heading: {
    fontSize: scale.font(18),
    fontWeight: 'bold',
    marginBottom: scale(6),
    color: '#333',
  },
  subheading: {
    fontSize: scale.font(15),
    marginBottom: scale(18),
    color: '#666',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: scale(24),
    alignItems: 'center',
  },
  label: {
    fontSize: scale.font(15),
    color: '#222',
  },
  number_typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(12),
    marginTop: scale(14),
  },
  typeButton: {
    borderWidth: 1,
    borderColor: '#ccc',
    paddingVertical: scale(6),
    paddingHorizontal: scale(14),
    borderRadius: scale(8),
    marginRight: scale(10),
    marginBottom: scale(8),
  },
  activeTypeButton: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  typeLabel: {
    fontSize: scale.font(14),
    color: '#444',
  },
  activeTypeLabel: {
    color: '#fff',
    fontWeight: 'bold',
  },
  exampleLabel: {
    fontSize: scale.font(15),
    fontWeight: '600',
    marginTop: scale(28),
    marginBottom: scale(6),
    color: '#444',
  },
  exampleValue: {
    fontSize: scale.font(16),
    color: '#000',
    fontWeight: 'bold',
  },
  saveButton: {
    marginTop: scale(40),
  },
});
