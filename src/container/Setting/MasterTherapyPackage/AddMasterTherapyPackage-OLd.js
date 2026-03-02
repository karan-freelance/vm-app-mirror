import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import {RichEditor, RichToolbar, actions} from 'react-native-pell-rich-editor';
import Container from '@components/Layout/Container';
import FloatingInputApp from '@components/FloatingInputApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import Colors from '@configs/Colors';
import Feather from 'react-native-vector-icons/Feather';
import scale from '@utils/scale';
import Text from '@components/Text';
import useCustomBack from '@hooks/useCustomBack';
import Routes from '@configs/Routes';
import {
  createTherapyPackage,
  updateTherapyPackage,
} from '@services/masterTherapyPackage';
import {formValidationhandler} from '@utils/validation/formValidationhandler';
import {useLoading} from '@context/LoadingContext';
import {useNavigation, useRoute} from '@react-navigation/native';
import {AlertError, AlertSuccess} from '@configs/alert';

const validationSchema = Yup.object().shape({
  name: Yup.string().required('Package name is required'),
  amount: Yup.string().required('Amount is required'),
  // validity_days: Yup.string().required('Validity is required'),
});

const AddMasterTherapyPackage = () => {
  const {setLoading, loading} = useLoading();
  const navigation = useNavigation();
  const {params} = useRoute();
  const {Id, editItems = {}, mode = 'add'} = params || {};
  const richText = useRef();
  useCustomBack(Routes.setting.masterTherapyPackage);
  const [selectedTherapies, setSelectedTherapies] = useState([]);
  const [initialFormValues, setInitialFormValues] = useState({
    name: '',
    amount: '',
    validity_days: '',
    share_with_others: false,
    terms_and_condition: '',
    therapies: [],
  });
  const handleSubmitForm = async (values, setFieldError) => {
    try {
      setLoading(true);
      const payload = {
        ...values,
        share_with_others: values.share_with_others ? 1 : 0,
      };
      if (mode === 'edit' && Id) {
        await updateTherapyPackage(Id, payload);
        AlertSuccess('Success', 'Package updated successfully');
      } else {
        await createTherapyPackage(payload);
        AlertSuccess('Success', 'Package saved successfully');
      }
      navigation.navigate(Routes.setting.masterTherapyPackage);
    } catch (error) {
      // console.error('Error saving Therapy :', error);
      const isHandled = formValidationhandler(error, setFieldError, false);
      if (!isHandled) {
        AlertError('Error', 'Something went wrong ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (mode === 'edit' && Object.keys(editItems).length > 0) {
      setInitialFormValues({
        name: editItems.name || '',
        validity_days: String(editItems.validity_days) || '',
        amount: String(editItems.amount || ''),
        share_with_others: editItems.share_with_others == 1 ? true : false,
        terms_and_condition: editItems.terms_and_condition,
        therapies:
          editItems.packageinfo?.map(t => ({
            id: t.therapy_id,
            therapy_id: t.therapy_id,
            name: t.therapy_name || '',
            sitting: String(t.sitting || '1'),
          })) || [],
      });
      setTimeout(() => {
        richText.current?.setContentHTML(editItems.terms_and_condition);
      }, 200);
    }
  }, [mode, editItems]);

  return (
    <Container style={styles.container}>
      <ScrollView keyboardShouldPersistTaps="handled">
        <Formik
          enableReinitialize={true}
          initialValues={initialFormValues}
          validationSchema={validationSchema}
          onSubmit={(values, {setFieldError}) => {
            richText.current?.getContentHtml().then(content => {
              values.terms_and_condition = content;
              handleSubmitForm(values, setFieldError);
            });
          }}>
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            setFieldValue,
            values,
            errors,
            touched,
          }) => {
            // Select therapy
            const handleSelectTherapy = therapy => {
              const exists = values.therapies.some(t => t.id === therapy.id);
              if (!exists) {
                setFieldValue('therapies', [
                  ...values.therapies,
                  {therapy_id: therapy.id, name: therapy.name, sitting: '1'},
                ]);
              }
            };

            // Remove therapy
            const handleDeleteTherapy = id => {
              const filtered = values.therapies.filter(t => t.id !== id);
              setFieldValue('therapies', filtered);
            };

            // Update therapy days
            const handleTherapyDaysChange = (id, newDays) => {
              const updated = values.therapies.map(t =>
                t.id === id ? {...t, sitting: newDays} : t,
              );
              setFieldValue('therapies', updated);
            };

            return (
              <>
                {/* Package Name & Amount */}
                <FloatingInputApp
                  placeholder="Package Name"
                  value={values.name}
                  onChangeText={handleChange('name')}
                  onBlur={handleBlur('name')}
                  marginTop={scale(10)}
                  errorMessage={touched.name && errors.name}
                />
                <View style={styles.row}>
                  <View style={styles.flex}>
                    <FloatingInputApp
                      placeholder="Amount"
                      value={values.amount}
                      onChangeText={handleChange('amount')}
                      onBlur={handleBlur('amount')}
                      keyboardType="numeric"
                      errorMessage={touched.amount && errors.amount}
                    />
                  </View>
                  <View style={styles.flex}>
                    <FloatingInputApp
                      placeholder="Validity In Days"
                      value={values.validity_days}
                      onChangeText={handleChange('validity_days')}
                      onBlur={handleBlur('validity_days')}
                      keyboardType="numeric"
                      errorMessage={
                        touched.validity_days && errors.validity_days
                      }
                    />
                  </View>
                </View>

                {/* Validity & Switch */}
                <View style={styles.row}>
                  <View style={styles.flex}>
                    <Text size={15}>Share with Others</Text>
                  </View>
                  <View style={styles.switchRow}>
                    <Switch
                      value={values.share_with_others}
                      onValueChange={val =>
                        setFieldValue('share_with_others', val)
                      }
                    />
                  </View>
                </View>

                {/* Autocomplete */}
                <Autocomplete
                  marginTop={15}
                  placeholder="Search therapy"
                  onSelectItem={handleSelectTherapy}
                  endpoint="/setting/therapy"
                  clearInput={true}
                />

                {/* Selected Therapies */}
                <View style={styles.selectedTherapiesContainer}>
                  {values.therapies.map(therapy => (
                    <View key={therapy.id} style={styles.therapyTag}>
                      <Text size={15} style={styles.therapyTagText}>
                        {therapy.name}
                      </Text>

                      <View style={styles.daysContainer}>
                        <Text style={styles.daysLabel}>Sittings:</Text>
                        <TextInput
                          style={styles.daysInput}
                          value={therapy.sitting}
                          onChangeText={text =>
                            handleTherapyDaysChange(therapy.id, text)
                          }
                          keyboardType="numeric"
                          maxLength={3}
                        />
                      </View>

                      <TouchableOpacity
                        onPress={() => handleDeleteTherapy(therapy.id)}
                        style={styles.deleteTherapyButton}>
                        <Feather name="trash-2" size={16} color="#ff5252" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>

                {/* Terms & Conditions */}
                <Text style={styles.sectionTitle}>Terms & Conditions</Text>

                <RichEditor
                  ref={richText}
                  placeholder="Enter terms here..."
                  style={styles.richEditor}
                  initialHeight={160}
                  initialContentHTML={values.terms_and_condition}
                />
                <RichToolbar
                  editor={richText}
                  actions={[
                    actions.setBold,
                    actions.setItalic,
                    actions.setUnderline,
                    actions.insertBulletsList,
                    actions.insertOrderedList,
                  ]}
                />
                {/* Save Button */}
                <ButtonLinear
                  title="Save"
                  style={styles.saveButton}
                  onPress={handleSubmit}
                  white
                />
              </>
            );
          }}
        </Formik>
      </ScrollView>
    </Container>
  );
};

export default AddMasterTherapyPackage;

const styles = StyleSheet.create({
  container: {
    padding: scale(16),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: scale(12),
    marginTop: scale(16),
  },
  flex: {
    flex: 1,
  },
  switchRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderColor: '#ccc',
    paddingHorizontal: scale(10),
    paddingVertical: scale(0),
    borderRadius: scale(8),
  },
  label: {
    fontSize: scale.font(15),
  },
  sectionTitle: {
    fontSize: scale.font(16),
    fontWeight: 'bold',
    marginTop: scale(15),
    marginBottom: scale(12),
  },
  therapyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: scale(12),
  },
  settingsInput: {
    borderBottomWidth: 1,
    borderColor: '#aaa',
    paddingVertical: scale(4),
    width: scale(60),
    textAlign: 'center',
  },
  richEditor: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: scale(8),
    marginBottom: scale(12),
  },
  selectedTherapiesContainer: {
    marginVertical: scale(12),
  },
  therapyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.White,
    borderRadius: scale(8),
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    marginBottom: scale(8),
    borderLeftWidth: 1,
    borderLeftColor: Colors.Gray,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: scale(1)},
    shadowOpacity: 0.1,
    shadowRadius: scale(2),
    elevation: 2,
  },
  therapyIconContainer: {
    backgroundColor: '#e8f5ee',
    borderRadius: scale(20),
    width: scale(36),
    height: scale(36),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(12),
  },
  therapyInitials: {
    color: '#0a7d3e',
    fontSize: scale.font(14),
    fontWeight: 'bold',
  },
  therapyTagText: {
    color: '#333',
    // fontSize: scale.font(15),
    flex: 1,
    fontWeight: '500',
  },
  daysContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: scale(8),
    backgroundColor: '#eef8f2',
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    borderRadius: scale(4),
  },
  daysLabel: {
    color: '#0a7d3e',
    fontSize: scale.font(12),
    marginRight: scale(4),
  },
  daysInput: {
    backgroundColor: 'white',
    borderRadius: scale(4),
    borderWidth: 1,
    borderColor: '#ddd',
    width: scale(40),
    height: scale(28),
    textAlign: 'center',
    padding: 0,
    color: '#0a7d3e',
    fontWeight: 'bold',
  },
  deleteTherapyButton: {
    padding: scale(8),
    backgroundColor: '#fff0f0',
    borderRadius: scale(20),
    width: scale(36),
    height: scale(36),
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButton: {
    marginTop: scale(40),
  },
});
