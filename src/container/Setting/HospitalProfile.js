'use client';

import React, {
  memo,
  useEffect,
  useState,
  useCallback,
  useMemo,
  useContext,
  useLayoutEffect,
} from 'react';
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
import HeaderButton from '@components/HeaderButton';
import Theme from '@style/Theme';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import {useNavigation} from '@react-navigation/native';
import Uploaditem from '@components/UpdateProfile/BasicInformation/Uploaditem';
import Container from '@components/Layout/Container';
import {launchImageLibrary} from 'react-native-image-picker';
import api from '@configs/api';
import {getStorageData, saveStorageData} from '@configs/authToken';
import CityAutocomplete from '@components/Autocomplete/CityAutocomplete';
import Routes from '@configs/Routes';
import {AlertError, AlertSuccess} from '@configs/alert';
import {useLoading} from '@context/LoadingContext';
import FloatingInputApp from '@components/FloatingInputApp';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import FloatingFileUploadApp from '@components/FloatingFileUploadApp';
import {AuthContext} from '@context/AuthContext';
import useCustomBack from '@hooks/useCustomBack';
import {smartNavigate} from '@configs/NavigationService';
import Feather from 'react-native-vector-icons/Feather';
import scale from '@utils/scale';
import Colors from '@configs/Colors';
import Text from '@components/Text';

const defaultinitialValues = {
  name: '',
  legal_name: '',
  trade_name: '',
  mobile_no: '',
  email: '',
  addressline1: '',
  addressline2: '',
  country_id: '',
  state_id: '',
  city_id: '',
  city_name: '',
  pincode: '',
  facebook: '',
  instagram: '',
  youtube: '',
  logo: '',
};

const HospitalProfile = memo(() => {
  useCustomBack(Routes.AccountStack);
  const {setLoading} = useLoading();
  const {user, updateUser} = useContext(AuthContext);
  const {navigate} = useNavigation();
  const navigation = useNavigation();
  const [countries, setCountries] = useState([]);
  const [branch, setBranch] = useState({});
  const [states, setStates] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const [selectedIdProofFile, setSelectedIdProofFile] = useState(null);
  const [error, setError] = useState('');
  const [logoPreview, setLogoPreview] = useState(null);
  const SoftwareType = user?.software_type;
  const labels = useMemo(() => {
    const defaultLabels = {
      PageName: 'Clinic Profile',
      nameLabel: 'Name',
      tradeNameLabel: 'Trade Name',
      nameError: 'Name is required',
      tradeNameError: 'Trade Name is required',
    };

    switch (SoftwareType) {
      case 1:
        return {
          PageName: 'Clinic Profile',
          nameLabel: 'Doctor Name',
          tradeNameLabel: 'Clinic Name',
          nameError: 'Doctor Name is required',
          tradeNameError: 'Clinic Name is required',
        };
      case 2:
        return {
          PageName: 'Hospital Profile',
          nameLabel: 'Primary Doctor Name',
          tradeNameLabel: 'Hospital Name',
          nameError: 'Primary Doctor Name is required',
          tradeNameError: 'Hospital Name is required',
        };
      case 3:
        return {
          PageName: 'Hospital Profile',
          nameLabel: 'Primary Doctor Name',
          tradeNameLabel: 'Brand Name',
          nameError: 'Primary Doctor Name is required',
          tradeNameError: 'Brand Name is required',
        };
      case 4:
        return {
          PageName: 'College/Institution Profile',
          nameLabel: 'Admin/Principal Name',
          tradeNameLabel: 'College/Institution Name',
          nameError: 'Admin/Principal Name is required',
          tradeNameError: 'College/Institution Name is required',
        };
      case 5:
        return {
          PageName: 'Resort Profile',
          nameLabel: 'Admin/Owner Name',
          tradeNameLabel: 'Resort Name',
          nameError: 'Admin/Owner Name is required',
          tradeNameError: 'Resort Name is required',
        };
      case 6:
        return {
          PageName: 'Therapist Center Profile',
          nameLabel: 'Therapist/Doctor Name',
          tradeNameLabel: 'Center Name',
          nameError: 'Therapist/Doctor Name is required',
          tradeNameError: 'Center Name is required',
        };
      default:
        return defaultLabels;
    }
  }, [SoftwareType]);

  const [initialValues, setInitialValues] = useState(defaultinitialValues);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: labels.PageName,
    });
  }, [navigation, labels]);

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

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await api.country();
        setCountries(response.data.data);
      } catch (error) {
        console.error('Error fetching country:', error);
      }
    };

    const fetchCurrentBranch = async branch_id => {
      try {
        const response = await api.BranchById(branch_id);
        const data = response.data.data;
        setBranch(data);
        if (data?.address?.[0]?.country_id)
          fetchStates(data?.address?.[0]?.country_id || '');

        // Set logo preview if exists
        if (data?.logo_url) {
          setLogoPreview(data.logo_url);
        }

        setInitialValues({
          ...initialValues,
          name: data?.name || '',
          legal_name: data?.legal_name || '',
          trade_name: data?.trade_name || '',
          branch_name: data?.branch_name || '',
          email: data?.email || '',
          mobile_no: data?.mobile_no || '',
          addressline1: data?.address?.[0]?.addressline1 || '',
          addressline2: data?.address?.[0]?.addressline2 || '',
          country_id: data?.address?.[0]?.country_id || '',
          state_id: data?.address?.[0]?.state_id || '',
          city_id: data?.address?.[0]?.city_id || '',
          city_name: data?.address?.[0]?.city_name || '',
          pincode: data?.address?.[0]?.pincode || '',
          facebook: data?.facebook || '',
          instagram: data?.instagram || '',
          youtube: data?.youtube || '',
        });
      } catch (error) {
        console.error('Error fetching Branch Detail:', error);
      }
    };

    fetchCountries();
    fetchCurrentBranch(user.current_branch_id);
  }, [user]);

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

  const handleFileSelect = (file, error, setFieldValue) => {
    if (error) {
      setError('Error selecting file: ' + error.message);
      setSelectedIdProofFile(null);
      setFieldValue('logo', '');
      setLogoPreview(null);
      return;
    }

    if (file && file.uri) {
      setFieldValue('logo', file);
      setSelectedIdProofFile(file);
      setLogoPreview(file.uri);
      setError('');
    } else {
      setFieldValue('logo', '');
      setSelectedIdProofFile(null);
      setLogoPreview(null);
    }
  };

  const handleLogoSelect = setFieldValue => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 500,
      maxHeight: 500,
    };

    launchImageLibrary(options, response => {
      if (response.assets && response.assets[0]) {
        const file = {
          uri: response.assets[0].uri,
          type: response.assets[0].type || 'image/jpeg',
          name: response.assets[0].fileName || 'logo.jpg',
        };
        setFieldValue('logo', file);
        setSelectedIdProofFile(file);
        setLogoPreview(file.uri);
      }
    });
  };

  const onSubmit = async values => {
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(values).forEach(([key, value]) => {
        if (key === 'logo' && values[key]?.uri) {
          formData.append('logo', {
            uri: values[key].uri,
            name: values[key].name,
            type: values[key].type,
          });
        } else {
          formData.append(key, values[key]);
        }
      });
      const response = await api.updateBranch(user.current_branch_id, formData);
      if (response.status == 200) {
        // Update user's current_branch_logo if logo was updated
        if (values.logo?.uri && response.data?.data?.logo_url) {
          const updatedUser = {
            ...user,
            current_branch_logo: response.data.data.logo_url,
          };
          await updateUser(updatedUser);
        }

        AlertSuccess('Success', labels.PageName + ' updated successfully!');
        smartNavigate(Routes.AccountStack);
      } else {
        AlertError(
          'Error',
          response.data.message || 'Failed to update ' + labels.PageName,
        );
      }
    } catch (error) {
      console.error(error);
      AlertError('Error', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container style={styles.container}>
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
              enableReinitialize={true}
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
                  {/* Logo Upload - First Line with Circular Preview */}
                  <View style={styles.logoContainer}>
                    <TouchableOpacity
                      style={styles.logoCircle}
                      onPress={() => handleLogoSelect(setFieldValue)}>
                      {logoPreview ? (
                        <Image
                          source={{uri: logoPreview}}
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
                    marginTop={24}
                    value={values.name}
                    onChangeText={text => {
                      setFieldValue('name', text);
                      setFieldValue('branch_name', text);
                    }}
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
                    placeholder="Branch Name"
                    marginTop={15}
                    value={values.branch_name}
                    onChangeText={handleChange('branch_name')}
                    onBlur={handleBlur('branch_name')}
                    errorMessage={touched.branch_name && errors.branch_name}
                  />

                  <FloatingInputApp
                    placeholder="Mobile No"
                    marginTop={15}
                    value={values.mobile_no}
                    onChangeText={handleChange('mobile_no')}
                    onBlur={handleBlur('mobile_no')}
                    errorMessage={touched.mobile_no && errors.mobile_no}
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
                    marginTop={9}
                    value={values.city_name}
                    onSelectCity={city => handleCitySelect(city, setFieldValue)}
                    errorMessage={touched.city_id && errors.city_id}
                  />

                  <FloatingDropdownApp
                    placeholder="State"
                    data={states}
                    marginTop={9}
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

                  <FloatingInputApp
                    placeholder="Facebook (Profile/Page Link)"
                    marginTop={16}
                    value={values.facebook}
                    onChangeText={handleChange('facebook')}
                    onBlur={handleBlur('facebook')}
                    errorMessage={touched.facebook && errors.facebook}
                  />

                  <FloatingInputApp
                    placeholder="Instagram (Profile Link)"
                    marginTop={16}
                    value={values.instagram}
                    onChangeText={handleChange('instagram')}
                    onBlur={handleBlur('instagram')}
                    errorMessage={touched.instagram && errors.instagram}
                  />

                  <FloatingInputApp
                    placeholder="YouTube (Channel Link)"
                    marginTop={16}
                    value={values.youtube}
                    onChangeText={handleChange('youtube')}
                    onBlur={handleBlur('youtube')}
                    errorMessage={touched.youtube && errors.youtube}
                  />

                  <ButtonLinear
                    white
                    title={'Save'}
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
});

export default HospitalProfile;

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
