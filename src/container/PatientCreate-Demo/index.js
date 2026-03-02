import React, {useState, useCallback, useEffect} from 'react';
import {View, StyleSheet, ScrollView, Image} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';

// Import components
import Text from '@components/Text';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Container from '@components/Layout/Container';
import GenderItem from '@components/UpdateProfile/BasicInformation/GenderItem';
import Theme from '@style/Theme';
import scale from '@utils/scale';
import {Routes} from '@configs';
import FloatingInputApp from '@components/FloatingInputApp';
import CityAutocomplete from '@components/Autocomplete/CityAutocomplete';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import api from '@configs/api';

const step1ValidationSchema = Yup.object({
  title: Yup.string().required('Title is required'),
  name: Yup.string().required('Name is required'),
  // birthday: Yup.string().required('Birthday is required'),
  // address: Yup.string().required('Address is required'),
  // city_id: Yup.string().required('City is required'),
  // state_id: Yup.string().required('State is required'),
  // country_id: Yup.string().required('Country is required'),
  // pincode: Yup.string()
  //   .required('Pincode is required')
  //   .matches(/^\d{6}$/, 'Pincode must be 6 digits'),
});

// Step 1: Basic Information
const PatientStep1 = ({navigation, route}) => {
  const {updateFormData, formData} = route.params || {};
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);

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

    fetchCountries();
  }, []);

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
    try {
      const locationData = await api.fetchLocationByCity(city.id);
      if (locationData && locationData.data && locationData.data.data) {
        const {state_id, country_id} = locationData.data.data;

        // Set country first to load states
        setFieldValue('country_id', country_id);
        await fetchStates(country_id);

        // Then set state
        setFieldValue('state_id', state_id);
      }
    } catch (error) {
      console.error('Error fetching location by city:', error);
    }
  };

  const genders = [
    {
      id: 1,
      title: 'Male',
      icon: 'male',
    },
    {
      id: 0,
      title: 'Female',
      icon: 'female',
    },
  ];

  const initialValues = {
    title: formData?.title || '',
    name: formData?.name || '',
    birthday: formData?.birthday || '',
    age: formData?.age || '',
    gender: formData?.gender || {id: 1, title: 'Male', icon: 'male'},
    address: formData?.address || '',
    city_id: formData?.city_id || '',
    city_name: formData?.city_name || '',
    state_id: formData?.state_id || '',
    country_id: formData?.country_id || '',
    pincode: formData?.pincode || '',
  };

  const onSubmit = values => {
    if (updateFormData) {
      updateFormData(values);
    }
    navigation.navigate('PatientStep2', {
      formData: values,
      updateFormData,
    });
  };

  return (
    <Container style={styles.container}>
      <Formik
        initialValues={initialValues}
        validationSchema={step1ValidationSchema}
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
            <Text size={24} lineHeight={28} bold marginTop={16}>
              Basic Information
            </Text>

            <View style={styles.inputApp}>
              <FloatingInputApp
                placeholder={'Title'}
                value={values.title}
                styleView={styles.hnrInput}
                onChangeText={handleChange('title')}
                onBlur={handleBlur('title')}
                errorMessage={touched.title && errors.title}
              />
              <FloatingInputApp
                placeholder={'Name'}
                value={values.name}
                styleView={Theme.flexOne}
                onChangeText={handleChange('name')}
                onBlur={handleBlur('name')}
                errorMessage={touched.name && errors.name}
              />
            </View>

            <View style={styles.inputApp}>
              <FloatingInputApp
                placeholder={'Birthday'}
                value={values.birthday}
                styleView={Theme.flexOne}
                onChangeText={handleChange('birthday')}
                onBlur={handleBlur('birthday')}
                errorMessage={touched.birthday && errors.birthday}
                iconLeft={
                  <Image
                    source={require('images/ic_calendar.png')}
                    style={Theme.icons}
                  />
                }
                isShowIconLeft
              />
              <FloatingInputApp
                placeholder={'Age'}
                styleView={styles.TwoInputL}
                value={values.age}
                onChangeText={handleChange('age')}
                onBlur={handleBlur('age')}
              />
            </View>

            <Text size={13} lineHeight={16} medium marginTop={24}>
              Gender
            </Text>
            <View style={styles.genders}>
              {genders.map((item, index) => (
                <GenderItem
                  key={item.id.toString()}
                  {...item}
                  isChoose={item.id === values.gender.id}
                  isLastItem={index === genders.length - 1}
                  onPress={() => setFieldValue('gender', item)}
                />
              ))}
            </View>

            <FloatingInputApp
              placeholder={'Address'}
              marginTop={38}
              value={values.address}
              onChangeText={handleChange('address')}
              onBlur={handleBlur('address')}
              errorMessage={touched.address && errors.address}
              iconLeft={
                <Image
                  source={require('images/ic_pin_map.png')}
                  style={Theme.icons}
                />
              }
              isShowIconLeft
            />

            {/* City Autocomplete with auto-population of state and country */}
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
              disabled={true} // Disabled because it's auto-populated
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
              disabled={true} // Disabled because it's auto-populated
            />

            <FloatingInputApp
              placeholder={'Pincode'}
              keyboardType="number-pad"
              marginTop={24}
              value={values.pincode}
              onChangeText={handleChange('pincode')}
              onBlur={handleBlur('pincode')}
              errorMessage={touched.pincode && errors.pincode}
            />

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
    </Container>
  );
};

export default PatientStep1;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: scale(24),
  },
  inputApp: {
    marginTop: scale(24),
    ...Theme.flexDirection,
  },
  hnrInput: {
    width: 100,
    marginRight: scale(8),
  },
  TwoInputR: {
    ...Theme.flexOne,
    marginRight: scale(8),
  },
  TwoInputL: {
    width: 100,
    marginLeft: scale(8),
  },
  licenseNumber: {
    ...Theme.flexOne,
    marginRight: scale(8),
  },
  buttonChildren: {
    ...Theme.icons,
    marginLeft: scale(8),
  },
  buttonLinear: {
    marginTop: scale(52),
  },
  genders: {
    marginTop: scale(-20),
    marginBottom: scale(-20),
    ...Theme.flexRow,
    ...Theme.center,
  },
  dropdownContainer: {
    flex: 1,
    marginHorizontal: 4,
  },
});
