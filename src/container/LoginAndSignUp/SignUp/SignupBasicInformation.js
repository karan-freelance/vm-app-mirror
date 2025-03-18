'use client';

import {memo, useEffect, useState, useCallback, useMemo} from 'react';
import {View, StyleSheet, ScrollView} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import HeaderButton from '@components/HeaderButton';
import Theme from '@style/Theme';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import {useNavigation} from '@react-navigation/native';
import Uploaditem from '@components/UpdateProfile/BasicInformation/Uploaditem';
import Container from '@components/Layout/Container';
import {launchImageLibrary} from 'react-native-image-picker';
import api from '@configs/api';
import {getStorageData, saveStorageData} from '@configs/authToken';
import InputApp from '@components/InputApp';
import Dropdown from '@components/Dropdown';
import CityAutocomplete from '@components/Autocomplete/CityAutocomplete';
import Routes from '@configs/Routes';
import {AlertError} from '@configs/alert';
import {useLoading} from '@context/LoadingContext';
import FloatingInputApp from '@components/FloatingInputApp';
import FloatingDropdownApp from '@components/FloatingDropdownApp';

const initialValues = {
  name: '',
  legal_name: '',
  trade_name: '',
  addressline1: '',
  addressline2: '',
  country_id: '',
  state_id: '',
  city_id: '',
  city_name: '', // Added for display purposes
  pincode: '',
  logo_file: null,
};

const SignupBasicInformation = memo(() => {
  const {setLoading, loading} = useLoading();
  const {navigate} = useNavigation();
  const [countries, setCountries] = useState([]);
  const [SoftwareType, setSoftwareType] = useState(1);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);

  // Define global labels based on SoftwareType
  const labels = useMemo(() => {
    // Default labels
    const defaultLabels = {
      nameLabel: 'Name',
      tradeNameLabel: 'Trade Name',
      nameError: 'Name is required',
      tradeNameError: 'Trade Name is required',
    };

    // Return appropriate labels based on SoftwareType
    switch (SoftwareType) {
      case 1:
        return {
          nameLabel: 'Doctor Name',
          tradeNameLabel: 'Clinic Name',
          nameError: 'Doctor Name is required',
          tradeNameError: 'Clinic Name is required',
        };
      case 2:
        return {
          nameLabel: 'Primary Doctor Name',
          tradeNameLabel: 'Hospital Name',
          nameError: 'Primary Doctor Name is required',
          tradeNameError: 'Hospital Name is required',
        };
      case 3:
        return {
          nameLabel: 'Primary Doctor Name',
          tradeNameLabel: 'Brand Name',
          nameError: 'Primary Doctor Name is required',
          tradeNameError: 'Brand Name is required',
        };
      case 4:
        return {
          nameLabel: 'Admin/Principal Name',
          tradeNameLabel: 'College/Institution Name',
          nameError: 'Admin/Principal Name is required',
          tradeNameError: 'College/Institution Name is required',
        };
      case 5:
        return {
          nameLabel: 'Admin/Owner Name',
          tradeNameLabel: 'Resort Name',
          nameError: 'Admin/Owner Name is required',
          tradeNameError: 'Resort Name is required',
        };
      case 6:
        return {
          nameLabel: 'Therapist/Doctor Name',
          tradeNameLabel: 'Center Name',
          nameError: 'Therapist/Doctor Name is required',
          tradeNameError: 'Center Name is required',
        };
      default:
        return defaultLabels;
    }
  }, [SoftwareType]);

  // Define dynamic validation schema based on SoftwareType
  const validationSchema = useMemo(() => {
    return Yup.object().shape({
      name: Yup.string().required(labels.nameError),
      legal_name: Yup.string().required('Legal Name is required'),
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

  // Fetch Countries on Component Mount
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await api.country();
        setCountries(response.data.data);
      } catch (error) {
        console.error('Error fetching country:', error);
      }
    };

    const software_type = async () => {
      const software_type = await getStorageData('software_type');
      setSoftwareType(Number.parseInt(software_type) || 1);
    };
    fetchCountries();
    software_type();
  }, []);

  // Fetch State and Country based on City
  const fetchLocationByCity = async cityId => {
    try {
      const response = await api.cityDetails(cityId);
      if (response.status === 200 && response.data.data) {
        const {state_id, country_id} = response.data.data;
        return {state_id, country_id};
      }
      return null;
    } catch (error) {
      console.error('Error fetching location by city:', error);
      return null;
    }
  };

  // Fetch States Based on Country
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

  // Handle city selection and auto-populate state and country
  const handleCitySelect = async (city, setFieldValue) => {
    setSelectedCity(city);
    setFieldValue('city_id', city.id);
    setFieldValue('city_name', city.name);

    // Fetch state and country based on selected city
    const locationData = await api.fetchLocationByCity(city.id);
    if (locationData) {
      const {state_id, country_id} = locationData.data.data;

      // Set country first to load states
      setFieldValue('country_id', country_id);
      await fetchStates(country_id);

      // Then set state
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
        }
      },
    );
  }, []);

  const onSubmit = async values => {
    setLoading(true);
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
      navigate(Routes.SignupStep2);
    } catch (error) {
      console.error(error);
      AlertError('Error', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container style={styles.container}>
      <HeaderButton
        route={Routes.SignupAddonItems}
        headertitle="Basic Information"
      />
      <ScrollView showsVerticalScrollIndicator={false}>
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
            isSubmitting,
          }) => (
            <>
              <FloatingInputApp
                placeholder={labels.nameLabel}
                marginTop={38}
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
                errorMessage={touched.addressline2 && errors.addressline2}
              />

              <CityAutocomplete
                title="City"
                marginTop={15}
                value={values.city_name}
                onSelectCity={city => handleCitySelect(city, setFieldValue)}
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
                marginTop={24}
                value={values.pincode}
                onChangeText={handleChange('pincode')}
                onBlur={handleBlur('pincode')}
                errorMessage={touched.pincode && errors.pincode}
              />
              <Uploaditem
                title="Upload Logo"
                showimage={values.logo_file !== null}
                imagepath={values.logo_file}
                onPress={() => onUploadAvatar(setFieldValue)}
              />
              <ButtonLinear
                white
                title={'Continue'}
                onPress={handleSubmit}
                style={styles.buttonLinear}
              />
            </>
          )}
        </Formik>
      </ScrollView>
    </Container>
  );
});

export default SignupBasicInformation;

const styles = StyleSheet.create({
  container: {
    ...Theme.container,
  },
  buttonLinear: {
    marginTop: 52,
  },
  dropdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  dropdownContainer: {
    flex: 1,
    marginHorizontal: 4,
  },
});
