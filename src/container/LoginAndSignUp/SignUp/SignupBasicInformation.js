'use client';

import {memo, useEffect, useState, useCallback, useMemo} from 'react';
import {View, StyleSheet, ScrollView} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import Text from '@components/Text';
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
import Dropdown from '@components/Dropdown'; // Assumed dropdown component
import Routes from '@configs/Routes';
import {AlertError} from '@configs/alert';
import {useLoading} from '@context/LoadingContext';

const initialValues = {
  name: '',
  legal_name: '',
  trade_name: '',
  addressline1: '',
  addressline2: '',
  country_id: '',
  state_id: '',
  city_id: '',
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
        const response = await api.country(); // Example endpoint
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
    software_type(); // Make sure to call this function to set SoftwareType
  }, []);

  // Fetch States Based on Country
  const fetchStates = async countryId => {
    try {
      const response = await api.state(countryId);
      if (response.status === 200) {
        setStates(response.data.data);
        setCities([]);
      }
    } catch (error) {
      console.error('Error fetching states:', error);
    }
  };

  // Fetch Cities Based on State
  const fetchCities = async stateId => {
    try {
      const response = await api.city(stateId);
      if (response.status === 200) {
        setCities(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching cities:', error);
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
      <HeaderButton route={Routes.SignupAddonItems} />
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
              <Text size={13} lineHeight={16} bold marginTop={32}>
                Step 1 of 3
              </Text>
              <Text size={24} lineHeight={28} bold marginTop={16}>
                Basic Information
              </Text>
              <InputApp
                title={labels.nameLabel}
                marginTop={38}
                value={values.name}
                onChangeText={handleChange('name')}
                onBlur={handleBlur('name')}
                errorMessage={touched.name && errors.name}
              />
              <InputApp
                title={labels.tradeNameLabel}
                marginTop={38}
                value={values.trade_name}
                onChangeText={handleChange('trade_name')}
                onBlur={handleBlur('trade_name')}
                errorMessage={touched.trade_name && errors.trade_name}
              />
              <InputApp
                title="Legal Name (As per Pan Card)"
                marginTop={38}
                value={values.legal_name}
                onChangeText={handleChange('legal_name')}
                onBlur={handleBlur('legal_name')}
                errorMessage={touched.legal_name && errors.legal_name}
              />
              <InputApp
                title="Address"
                marginTop={38}
                value={values.addressline1}
                onChangeText={handleChange('addressline1')}
                onBlur={handleBlur('addressline1')}
                errorMessage={touched.addressline1 && errors.addressline1}
              />
              <InputApp
                title=""
                marginTop={10}
                value={values.addressline2}
                onChangeText={handleChange('addressline2')}
                onBlur={handleBlur('addressline2')}
                errorMessage={touched.addressline2 && errors.addressline2}
              />
              <Dropdown
                title="Country"
                data={countries}
                containerStyle={styles.dropdownContainer}
                selectedValue={values.country_id}
                onValueChange={value => {
                  setFieldValue('country_id', value);
                  fetchStates(value);
                }}
                errorMessage={touched.country_id && errors.country_id}
              />
              <View style={styles.dropdownRow}>
                <Dropdown
                  title="State"
                  data={states}
                  containerStyle={styles.dropdownContainer}
                  selectedValue={values.state_id}
                  onValueChange={value => {
                    setFieldValue('state_id', value);
                    fetchCities(value); // Fetch cities based on state
                  }}
                  errorMessage={touched.state_id && errors.state_id}
                />
                <Dropdown
                  title="City"
                  data={cities}
                  containerStyle={styles.dropdownContainer}
                  selectedValue={values.city_id}
                  onValueChange={value => setFieldValue('city_id', value)}
                  errorMessage={touched.city_id && errors.city_id}
                />
              </View>
              <InputApp
                title="Pincode"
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
