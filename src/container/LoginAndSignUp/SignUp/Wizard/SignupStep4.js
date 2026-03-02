'use client';

import React, {useState, useEffect, useCallback, useMemo} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Image,
  TouchableOpacity,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import {useNavigation} from '@react-navigation/native';
import {useLoading} from '@context/LoadingContext';
import {AlertError} from '@configs/alert';
import {saveStorageData, getStorageData} from '@configs/authToken';
import {launchImageLibrary} from 'react-native-image-picker';
import api from '@configs/api';

// Import components
import Text from '@components/Text';
import Container from '@components/Layout/Container';
import HeaderButton from '@components/HeaderButton';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import FloatingInputApp from '@components/FloatingInputApp';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import CityAutocomplete from '@components/Autocomplete/CityAutocomplete';
import {useSignupFormData} from './SignupWizardForm';
import {Colors} from '@configs';
import Theme from '@style/Theme';
import scale from '@utils/scale';
import getProfileLabels from '@utils/getProfileLabels';
import Feather from 'react-native-vector-icons/Feather';
import Autocomplete from '@components/Autocomplete/Autocomplete';

const SignupStep4 = () => {
  const navigation = useNavigation();
  const {setLoading} = useLoading();
  const {formData, updateFormData} = useSignupFormData();

  useEffect(() => {
    const initializeData = async () => {
      try {
        await saveStorageData('software_type_id', 1);
        await saveStorageData('software_type', 1);
        // const cartItems = [];
        // await saveStorageData('cartItems', cartItems);
        // updateFormData({
        //   selectedPlan: 1,
        //   finalPrice: 0,
        //   checkedFeatures: {},
        //   cartItems,
        //   planAmount: 0,
        // });
        // await saveStorageData('plan_id', 1);
        // await saveStorageData('isYearly', 1);
        // await saveStorageData('selectedFeatures', null);
        // await saveStorageData('finalPrice', '0');
      } catch (error) {
        AlertError('Error', 'Failed to initialize data');
      }
    };

    initializeData();
  }, [navigation, updateFormData]);

  useEffect(() => {
    // Initialize logo preview if logo_file exists in formData
    if (formData.basicInfo?.logo_file?.uri) {
      setLogoPreview(formData.basicInfo.logo_file.uri);
    }
  }, [formData.basicInfo?.logo_file]);

  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const [softwareType, setSoftwareType] = useState(1);
  const [logoPreview, setLogoPreview] = useState(null);
  const labels = useMemo(() => getProfileLabels(softwareType), [softwareType]);

  const validationSchema = useMemo(() => {
    return Yup.object().shape({
      name: Yup.string().required(labels.nameError),
      legal_name: Yup.string().required('Legal Name is required'),
      branch_mobile_no: Yup.string()
        .required('Mobile No is required')
        .matches(/^\d{10}$/, 'Mobile No must be 10 digits'),
      trade_name: Yup.string().required(labels.tradeNameError),
      addressline1: Yup.string().required('Address is required'),
      country_id: Yup.string().required('Country is required'),
      state_id: Yup.string().required('State is required'),
      city_id: Yup.string().required('City is required'),
      pincode: Yup.string()
        .required('Pincode is required')
        .matches(/^\d{6}$/, 'Pincode must be 6 digits'),
    });
  }, [labels]);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await api.country();
        setCountries(response.data.data);
      } catch (error) {
        console.error('Error fetching country:', error);
      }
    };

    const getSoftwareType = async () => {
      const software_type = await getStorageData('software_type');
      setSoftwareType(parseInt(software_type) || 1);
    };

    fetchCountries();
    getSoftwareType();
  }, []);

  const fetchStates = async countryId => {
    try {
      const response = await api.state(countryId);
      if (response.status === 200) {
        setStates(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching states:', error);
    }
  };

  const handleCitySelect = async (city, setFieldValue) => {
    setSelectedCity(city);
    setFieldValue('city_id', city.id);
    setFieldValue('city_name', city.name);

    const locationData = await api.fetchLocationByCity(city.id);
    if (locationData) {
      const {state_id, country_id} = locationData.data.data;
      setFieldValue('country_id', country_id);
      await fetchStates(country_id);
      setFieldValue('state_id', state_id);
    }
  };

  const onUploadAvatar = useCallback(setFieldValue => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
      },
      response => {
        if (response.assets && response.assets.length > 0) {
          const {uri, fileName, type} = response.assets[0];
          setFieldValue('logo_file', {uri, fileName, type});
          setLogoPreview(uri);
        }
      },
    );
  }, []);

  const onSubmit = async values => {
    try {
      const dataArray = [];
      let logo_file = {};

      Object.entries(values).forEach(([key, value]) => {
        if (key === 'logo_file' && value) {
          logo_file = {
            uri: value.uri,
            type: value.type,
            name: value.fileName,
          };
        } else {
          dataArray.push([key, value]);
        }
      });

      await saveStorageData('logo_file', logo_file);
      await saveStorageData('step1_data', dataArray);
      await saveStorageData('legal_name', values.legal_name);
      await saveStorageData('branch_mobile_no', values.branch_mobile_no);
      updateFormData({
        basicInfo: values,
        countries,
        states,
      });

      navigation.replace('SignupStep5');
    } catch (error) {
      console.error(error);
      AlertError('Error', error.message);
    }
  };

  const initialValues = {
    name: formData.basicInfo?.name || '',
    legal_name: formData.basicInfo?.legal_name || '',
    trade_name: formData.basicInfo?.trade_name || '',
    addressline1: formData.basicInfo?.addressline1 || '',
    addressline2: formData.basicInfo?.addressline2 || '',
    country_id: formData.basicInfo?.country_id || '',
    state_id: formData.basicInfo?.state_id || '',
    city_id: formData.basicInfo?.city_id || '',
    city_name: formData.basicInfo?.city_name || '',
    pincode: formData.basicInfo?.pincode || '',
    logo_file: formData.basicInfo?.logo_file || null,
  };

  return (
    <Container style={styles.container}>
      {/* <HeaderButton headertitle="Basic Information" onPress={goBack} /> */}
      <Text center size={24} bold marginTop={scale(10)}>
        Basic Information
      </Text>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{flex: 1}}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 80}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{paddingBottom: 100}}>
            <Formik
              initialValues={initialValues}
              validationSchema={validationSchema}
              onSubmit={onSubmit}>
              {({
                handleChange,
                handleBlur,
                handleSubmit,
                values,
                errors,
                touched,
                setFieldValue,
              }) => (
                <>
                  {/* Logo Upload - Circular Preview */}
                  <View style={styles.logoContainer}>
                    <TouchableOpacity
                      style={styles.logoCircle}
                      onPress={() => onUploadAvatar(setFieldValue)}>
                      {logoPreview || values.logo_file?.uri ? (
                        <Image
                          source={{uri: logoPreview || values.logo_file?.uri}}
                          style={styles.logoImage}
                        />
                      ) : (
                        <View style={styles.logoPlaceholder}>
                          <Feather
                            name="camera"
                            size={scale(32)}
                            color={Colors.GrayBlue}
                          />
                          <Text size={12} color={Colors.GrayBlue} marginTop={8}>
                            Upload Logo
                          </Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  </View>

                  <FloatingInputApp
                    placeholder={labels.nameLabel}
                    marginTop={16}
                    value={values.name}
                    onChangeText={handleChange('name')}
                    onBlur={handleBlur('name')}
                    errorMessage={touched.name && errors.name}
                  />

                  <FloatingInputApp
                    placeholder={labels.tradeNameLabel}
                    marginTop={15}
                    value={values.trade_name}
                    onChangeText={handleChange('trade_name')}
                    onBlur={handleBlur('trade_name')}
                    errorMessage={touched.trade_name && errors.trade_name}
                  />

                  <FloatingInputApp
                    placeholder="Legal Name (As per Pan Card)"
                    marginTop={15}
                    value={values.legal_name}
                    onChangeText={handleChange('legal_name')}
                    onBlur={handleBlur('legal_name')}
                    errorMessage={touched.legal_name && errors.legal_name}
                  />

                  <FloatingInputApp
                    placeholder="Mobile No"
                    marginTop={15}
                    value={values.branch_mobile_no}
                    onChangeText={handleChange('branch_mobile_no')}
                    onBlur={handleBlur('branch_mobile_no')}
                    errorMessage={
                      touched.branch_mobile_no && errors.branch_mobile_no
                    }
                  />

                  <FloatingInputApp
                    placeholder="Address Line 1"
                    marginTop={15}
                    value={values.addressline1}
                    onChangeText={handleChange('addressline1')}
                    onBlur={handleBlur('addressline1')}
                    errorMessage={touched.addressline1 && errors.addressline1}
                  />

                  <FloatingInputApp
                    placeholder="Address Line 2"
                    marginTop={15}
                    value={values.addressline2}
                    onChangeText={handleChange('addressline2')}
                    onBlur={handleBlur('addressline2')}
                  />

                  {/* <CityAutocomplete
                    title="City"
                    marginTop={9}
                    value={values.city_name}
                    onSelectCity={city => handleCitySelect(city, setFieldValue)}
                    errorMessage={touched.city_id && errors.city_id}
                  /> */}
                  <Autocomplete
                    placeholder="City"
                    value={values.city_name}
                    onSelectItem={city => {
                      handleCitySelect(city, setFieldValue);
                    }}
                    clearInput={false}
                    endpoint="/city/search"
                    marginTop={9}
                    errorMessage={touched.city_id && errors.city_id}
                  />

                  <FloatingDropdownApp
                    placeholder="State"
                    data={states}
                    marginTop={15}
                    containerStyle={styles.dropdownContainer}
                    selectedValue={values.state_id}
                    onValueChange={value => setFieldValue('state_id', value)}
                    errorMessage={touched.state_id && errors.state_id}
                    disabled={true}
                  />

                  <FloatingDropdownApp
                    placeholder="Country"
                    marginTop={15}
                    data={countries}
                    containerStyle={styles.dropdownContainer}
                    selectedValue={values.country_id}
                    onValueChange={value => {
                      setFieldValue('country_id', value);
                      fetchStates(value);
                    }}
                    errorMessage={touched.country_id && errors.country_id}
                    disabled={true}
                  />

                  <FloatingInputApp
                    placeholder="Pincode"
                    marginTop={16}
                    value={values.pincode}
                    onChangeText={handleChange('pincode')}
                    onBlur={handleBlur('pincode')}
                    errorMessage={touched.pincode && errors.pincode}
                  />

                  <ButtonLinear
                    white
                    title="Continue"
                    onPress={handleSubmit}
                    style={styles.buttonLinear}
                  />
                </>
              )}
            </Formik>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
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
  logoContainer: {
    alignItems: 'center',
    marginTop: scale(24),
    marginBottom: scale(16),
  },
  logoCircle: {
    width: scale(120),
    height: scale(120),
    borderRadius: scale(60),
    backgroundColor: Colors.White,
    borderWidth: 2,
    borderColor: Colors.GrayBlue,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  logoImage: {
    width: '100%',
    height: '100%',
    borderRadius: scale(60),
  },
  logoPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default SignupStep4;
