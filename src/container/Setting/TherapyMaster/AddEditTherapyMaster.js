import React, {useEffect, useLayoutEffect, useState} from 'react';
import {
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
  SafeAreaView,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import Container from '@components/Layout/Container';
import FloatingInputApp from '@components/FloatingInputApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import scale from '@utils/scale';
import api from '@configs/api';
import Colors from '@configs/Colors';
import {AlertError, AlertSuccess} from '@configs/alert';
import Routes from '@configs/Routes';
import {useLoading} from '@context/LoadingContext';
import useCustomBack from '@hooks/useCustomBack';
import {
  createTherapy,
  getMasterTherapyPageSetting,
  getTherapyCategory,
  updateTherapy,
} from '@services/mastertherapy';
import {CheckboxButtonGroup} from '@components/CheckboxButtonGroup';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import {RadioButtonGroup} from '@components/RadioButtonGroup';
import {getSourcepanel} from '@services/masterSourcepanel';
import SourcePanelCharges from '@components/SourcePanelCharges';
import {prepareDropdownData} from '@utils/helper';
import Theme from '@style/Theme';
import Layout from '@components/Layout/Layout';
import Text from '@components/Text';
import ImageUpload from '@components/ImageUpload';
import MediaUpload from '@components/MediaUpload';
const validationSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  rate: Yup.string().required('Rate is required'),
  duration: Yup.string().required('Duration is required'),
});

const AddEditTherapyMaster = () => {
  const navigation = useNavigation();
  const {params} = useRoute();
  const {Id, editItems = {}, mode = 'add'} = params || {};
  const {setLoading, loading} = useLoading();
  useCustomBack(Routes.setting.MasterTherapyList);
  useLayoutEffect(() => {
    navigation.setOptions({
      title: mode === 'edit' ? 'Edit Therapy ' : 'Add Therapy ',
    });
  }, [navigation, mode]);

  const [initialFormValues, setInitialFormValues] = useState({
    name: '',
    description: '',
    code: '',
    rate: '',
    therapy_category_id: '',
    no_of_therapists: '1',
    duration: '',
    tax_percentage: '0',
    image: '',
    image_url: '',
    image_delete: 0,
    video: '',
    image_url: '',
    video_delete: 0,
    sourcepanel_charge: {},
  });

  const [sessions, setSessions] = useState([]);
  const [taxPercentages, setTaxPercentage] = useState([]);
  const [yesNo, setYesNo] = useState([]);
  const [therapyCategory, setTherapyCategory] = useState([]);
  const [selectedTimes, setSelectedTimes] = useState([1]);
  const [IsIncluding, setIsIncluding] = useState(0);
  const [SourcePanel, setSourcePanel] = useState([]);
  const fetchTherapycat = async () => {
    try {
      const response = await getTherapyCategory();
      if (response.status === 200) {
        setTherapyCategory(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching Therapycat:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSource = async () => {
    try {
      setLoading(true);
      const response = await getSourcepanel();
      if (response.status === 200) {
        setSourcePanel(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching Source Panel:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPageSettings = async () => {
    try {
      const response = await getMasterTherapyPageSetting();
      if (response.status === 200) {
        setSessions(response.data.data.sessions || []);
        setTaxPercentage(
          prepareDropdownData(response.data.data.tax_percentage || []),
        );
        setYesNo(response.data.data.yes_no || []);
      }
    } catch (error) {
      console.error('Error fetching Therapycat:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTherapycat();
    fetchSource();
    fetchPageSettings();
  }, []);
  useEffect(() => {
    if (mode === 'edit' && Object.keys(editItems).length > 0) {
      const overrides = {};
      (editItems.sourcepanel || []).forEach(o => {
        overrides[o.source_panel_id] = {
          rate: String(o.rate ?? ''),
        };
      });
      setInitialFormValues({
        name: editItems.name || '',
        description: editItems.description || '',
        code: editItems.code || '',
        rate: String(editItems.rate || ''),
        therapy_category_id: editItems.therapy_category_id || '',
        no_of_therapists: String(editItems.no_of_therapists || ''),
        duration: String(editItems.duration || ''),
        tax_percentage: String(editItems.tax_percentage) || '',
        sourcepanel_charge: overrides || {},
        image: null,
        image_url: editItems.image_url || '',
        video: null,
        video_url: editItems.video_url || '',
        image_delete: 0,
        video_delete: 0,
      });
      const sessionArray = Array.isArray(editItems.session)
        ? editItems.session.map(item => Number(item))
        : [];

      setSelectedTimes(sessionArray);
      setIsIncluding(editItems.is_including_tax ? 1 : 0);
    }
  }, [mode, editItems]);

  const handleSubmitForm = async values => {
    try {
      setLoading(true);
      values.is_including_tax = IsIncluding;
      values.session = selectedTimes;
      const formData = new FormData();

      Object.entries(values).forEach(([key, value]) => {
        if (key === 'image') {
          if (value?.uri) {
            formData.append('image', {
              uri: value.uri,
              name: value.name || `image_${Date.now()}.jpg`,
              type: value.type || 'image/jpeg',
            });
          }
        } else if (key === 'video') {
          if (value?.uri) {
            formData.append('video', {
              uri: value.uri,
              name: value.name || `video_${Date.now()}.mp4`,
              type: value.type || 'video/mp4',
            });
          }
        } else if (typeof value === 'object' && value !== null) {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, String(value));
        }
      });
      if (mode === 'edit' && Id) {
        await updateTherapy(Id, formData);
        AlertSuccess('Success', 'Therapy updated successfully');
      } else {
        await createTherapy(formData);
        AlertSuccess('Success', 'Therapy saved successfully');
      }
      navigation.navigate(Routes.setting.MasterTherapyList);
    } catch (error) {
      console.error('Error saving Therapy :', error);
      AlertError('Error', 'Failed to save Therapy ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#fff'}}>
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        <Container style={styles.container}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets={true}
            contentInsetAdjustmentBehavior="automatic"
            nestedScrollEnabled={true}
            contentContainerStyle={{paddingBottom: 50}}>
            <Formik
              enableReinitialize={true}
              initialValues={initialFormValues}
              validationSchema={validationSchema}
              onSubmit={handleSubmitForm}>
              {({
                handleChange,
                handleBlur,
                setFieldValue,
                handleSubmit,
                values,
                errors,
                touched,
              }) => {
                return (
                  <>
                    <FloatingDropdownApp
                      placeholder="Select Category"
                      data={therapyCategory}
                      selectedValue={values.therapy_category_id}
                      onValueChange={value =>
                        setFieldValue('therapy_category_id', value)
                      }
                      errorMessage={
                        touched.therapy_category_id &&
                        errors.therapy_category_id
                      }
                      marginTop={5}
                    />

                    <FloatingInputApp
                      placeholder="Name"
                      value={values.name}
                      marginTop={scale(16)}
                      onChangeText={handleChange('name')}
                      onBlur={handleBlur('name')}
                      errorMessage={touched.name && errors.name}
                    />

                    <FloatingInputApp
                      placeholder="Code"
                      value={values.code}
                      marginTop={scale(16)}
                      onChangeText={handleChange('code')}
                      onBlur={handleBlur('code')}
                      errorMessage={touched.code && errors.code}
                    />

                    <FloatingInputApp
                      placeholder="Rate"
                      value={values.rate}
                      marginTop={scale(16)}
                      onChangeText={handleChange('rate')}
                      onBlur={handleBlur('rate')}
                      errorMessage={touched.rate && errors.rate}
                    />
                    <SourcePanelCharges
                      panels={SourcePanel}
                      value={values.sourcepanel_charge}
                      baseRate={Number(values.rate) || 0}
                      onChange={map => setFieldValue('sourcepanel_charge', map)}
                      currencySymbol="₹"
                      allowBulk={true}
                    />

                    <CheckboxButtonGroup
                      title="Session Time"
                      items={sessions}
                      selectedValues={selectedTimes}
                      onSelectionChange={setSelectedTimes}
                      multiSelect={true}
                      marginTop={scale(16)}
                      testID="time-selection"
                    />

                    <FloatingInputApp
                      placeholder="No Of Therapist"
                      value={values.no_of_therapists}
                      onChangeText={handleChange('no_of_therapists')}
                      onBlur={handleBlur('no_of_therapists')}
                      marginTop={scale(16)}
                      errorMessage={
                        touched.no_of_therapists && errors.no_of_therapists
                      }
                    />

                    <FloatingInputApp
                      placeholder="Duration (min)"
                      value={values.duration}
                      onChangeText={handleChange('duration')}
                      onBlur={handleBlur('duration')}
                      marginTop={scale(16)}
                      errorMessage={touched.duration && errors.duration}
                    />

                    <FloatingDropdownApp
                      placeholder="Select Tax Percentage"
                      data={taxPercentages}
                      selectedValue={values.tax_percentage}
                      onValueChange={value =>
                        setFieldValue('tax_percentage', value)
                      }
                      errorMessage={
                        touched.tax_percentage && errors.tax_percentage
                      }
                      marginTop={scale(16)}
                    />

                    <RadioButtonGroup
                      title="Including GST ?"
                      items={yesNo}
                      selectedValue={IsIncluding}
                      onSelectionChange={setIsIncluding}
                      showRadioIcon={false}
                      testID="size-selection"
                      marginTop={scale(16)}
                    />

                    <Text
                      size={20}
                      lineHeight={24}
                      bold
                      marginBottom={5}
                      marginTop={scale(16)}>
                      Marketing Content
                    </Text>

                    <Layout style={styles.card}>
                      <Text size={20} lineHeight={24} bold marginBottom={16}>
                        Therapy Image
                      </Text>

                      {/* Aadhar Card */}
                      <ImageUpload
                        title="Therapy Image"
                        mode="single"
                        value={
                          values.image ??
                          (values.image_url
                            ? {
                                uri: values.image_url,
                                type: 'image/*',
                                name: 'preview.jpg',
                              }
                            : '')
                        }
                        onChange={file => setFieldValue('image', file)}
                        onRemove={() => {
                          setFieldValue('image_delete', 1);
                          setFieldValue('image', null);
                          setFieldValue('image_url', '');
                        }}
                      />
                    </Layout>
                    <Layout style={styles.card}>
                      <Text size={20} lineHeight={24} bold marginBottom={16}>
                        Therapy Video
                      </Text>

                      {/* Aadhar Card */}
                      <MediaUpload
                        title="Therapy Video"
                        mode="single"
                        value={
                          values.video ??
                          (values.video_url
                            ? {
                                uri: values.video_url,
                                type: 'video/*',
                                name: 'preview.mp4',
                              }
                            : '')
                        }
                        onChange={file => setFieldValue('video', file)}
                        onRemove={() => {
                          setFieldValue('video_delete', 1);
                          setFieldValue('video', null);
                          setFieldValue('video_url', '');
                        }}
                        mediaType="video"
                      />
                    </Layout>

                    <FloatingInputApp
                      placeholder="Description"
                      value={values.description}
                      onChangeText={handleChange('description')}
                      onBlur={handleBlur('description')}
                      marginTop={scale(16)}
                      errorMessage={touched.description && errors.description}
                      multiline
                      numberOfLines={4}
                    />

                    {/* Save Button */}
                    <ButtonLinear
                      title={mode === 'edit' ? 'Update' : 'Save'}
                      disabled={loading}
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
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddEditTherapyMaster;

const styles = StyleSheet.create({
  container: {
    padding: scale(16),
  },
  saveButton: {
    marginTop: scale(20),
  },
  card: {
    ...Theme.defaultcard,
  },
});
