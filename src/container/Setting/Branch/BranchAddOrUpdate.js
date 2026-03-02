'use client';

import React, {
  memo,
  useEffect,
  useState,
  useCallback,
  useMemo,
  useContext,
  useLayoutEffect,
  useRef,
} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  TouchableOpacity,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';

import Theme from '@style/Theme';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Container from '@components/Layout/Container';
import api from '@configs/api';
import CityAutocomplete from '@components/Autocomplete/CityAutocomplete';
import Routes from '@configs/Routes';
import {AlertError, AlertSuccess} from '@configs/alert';
import {useLoading} from '@context/LoadingContext';
import FloatingInputApp from '@components/FloatingInputApp';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import {AuthContext} from '@context/AuthContext';
import useCustomBack from '@hooks/useCustomBack';
import getProfileLabels from '@utils/getProfileLabels';
import FloatingFileUploadApp from '@components/FloatingFileUploadApp';
import {formValidationhandler} from '@utils/validation/formValidationhandler';
import Text from '@components/Text';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Colors from '@configs/Colors';
import useUnsavedChangesGuard from '@hooks/useUnsavedChangesGuard';
import useFormDirtyTracker from '@hooks/useFormDirtyTracker';
const defaultinitialValues = {
  name: '',
  legal_name: '',
  trade_name: '',
  branch_name: '',
  addressline1: '',
  addressline2: '',
  mobile_no: '',
  email: '',
  register_no: '',
  country_id: '',
  state_id: '',
  city_id: '',
  city_name: '',
  pincode: '',
  users: [],
  facebook: '',
  instagram: '',
  youtube: '',
};

const BranchAddOrUpdate = ({route, navigation}) => {
  // useCustomBack(Routes.setting.BranchList);
  const {setLoading} = useLoading();
  const {dirtyRef, markFormDirty} = useFormDirtyTracker();
  const formRef = useRef(null);
  const {Id, mode = 'add', branch = null} = route?.params || {};
  const {user} = useContext(AuthContext);
  const [countries, setCountries] = useState([]);
  // const [branch, setBranch] = useState({});
  const [states, setStates] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const SoftwareType = user?.software_type;
  const labels = useMemo(() => getProfileLabels(SoftwareType), [SoftwareType]);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [initialValues, setInitialValues] = useState(defaultinitialValues);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: `${mode === 'add' ? 'Add' : 'Update'} Branch`,
    });
  }, [navigation, labels, mode]);

  const validationSchema = useMemo(() => {
    return Yup.object().shape({
      name: Yup.string().required(labels.nameError),
      // legal_name: Yup.string().required('Legal Name is required'),
      trade_name: Yup.string().required('Clinic/Hospital Name is required'),
      mobile_no: Yup.string().required('Mobile No is required'),
      email: Yup.string().required('Email is required'),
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
    if (branch?.address?.[0]?.country_id)
      fetchStates(branch?.address?.[0]?.country_id || '');
    setInitialValues({
      ...initialValues,
      name: branch?.name || '',
      legal_name: branch?.legal_name || '',
      branch_name: branch?.branch_name || '',
      mobile_no: branch?.mobile_no || '',
      email: branch?.email || '',
      register_no: branch?.register_no || '',
      trade_name: branch?.trade_name || '',
      addressline1: branch?.address?.[0]?.addressline1 || '',
      addressline2: branch?.address?.[0]?.addressline2 || '',
      country_id: branch?.address?.[0]?.country_id || '',
      state_id: branch?.address?.[0]?.state_id || '',
      city_id: branch?.address?.[0]?.city_id || '',
      city_name: branch?.address?.[0]?.city_name || '',
      pincode: branch?.address?.[0]?.pincode || '',
      users: branch?.users?.map(u => u.user_id) || [],
      facebook: branch?.facebook || '',
      instagram: branch?.instagram || '',
      youtube: branch?.youtube || '',
    });

    fetchCountries();
  }, [user]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.userList({branch_id: 'all'});
        if (response.status === 200) {
          setAllUsers(response.data.data || []);
          if (mode === 'edit' && branch) {
            if (branch && branch.users) {
              const existingUsers = response.data.data.filter(u =>
                branch.users.some(bu => bu.user_id === u.id),
              );
              setSelectedUsers(existingUsers);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };

    fetchUsers();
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
  const handleSelectUser = userId => {
    const exists = selectedUsers.some(u => u.id === userId);
    if (!exists) {
      const user = allUsers.find(u => u.id === userId);
      if (user) {
        setSelectedUsers(prev => [...prev, user]);
      }
    }
  };
  const handleRemoveUser = userId => {
    setSelectedUsers(prev => prev.filter(u => u.id !== userId));
  };

  const onSubmit = async (values, setFieldError) => {
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(values).forEach(([key, value]) => {
        // if (key === 'logo' && values[key]?.uri) {
        //   formData.append('logo', {
        //     uri: values[key].uri,
        //     name: values[key].name,
        //     type: values[key].type,
        //   });
        // } else {
        formData.append(key, values[key]);
        // }
      });
      selectedUsers.forEach(user => {
        formData.append('users[]', user.id);
      });
      let response;
      if (mode === 'add') {
        response = await api.createBranch(formData);
      } else {
        response = await api.updateBranch(Id, formData);
      }
      if (response.status == 200) {
        await formRef.current?.resetForm?.({values});
        dirtyRef.current = false;
        AlertSuccess(
          'Success',
          response.data.message || labels.PageName + ' updated successfully!',
        );
        await new Promise(resolve => setTimeout(resolve, 100));
        navigation.navigate(Routes.setting.BranchList);
      } else {
        AlertError(
          'Error',
          response.data.message || 'Failed to update ' + labels.PageName,
        );
      }
    } catch (error) {
      const isHandled = formValidationhandler(error, setFieldError, false);
      if (!isHandled) {
        AlertError('Error', 'Something went wrong ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };
  const [selectedIdProofFile, setSelectedIdProofFile] = useState(null);
  const [error, setError] = useState('');
  const handleFileSelect = (file, error, setFieldValue) => {
    // console.log('File selected:', file);

    if (error) {
      setError('Error selecting file: ' + error.message);
      setSelectedIdProofFile(null);
      setFieldValue('logo', '');
      return;
    }

    if (file && file.uri) {
      setFieldValue('logo', file);
      setSelectedIdProofFile(file);
      setError('');
    } else {
      setFieldValue('logo', '');
      setSelectedIdProofFile(null);
    }
  };
  useUnsavedChangesGuard({
    targetRoute: Routes.setting.BranchList,
    isDirtyRef: dirtyRef,
  });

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
              innerRef={formRef}
              initialValues={initialValues}
              validationSchema={validationSchema}
              enableReinitialize={true}
              onSubmit={(values, {setFieldError}) => {
                onSubmit(values, setFieldError);
              }}>
              {({
                handleChange,
                handleBlur,
                handleSubmit,
                values,
                errors,
                touched,
                setFieldValue,
                dirty,
              }) => {
                markFormDirty(dirty);
                return (
                  <>
                    <FloatingInputApp
                      placeholder="Name"
                      marginTop={38}
                      value={values.name}
                      onChangeText={text => {
                        setFieldValue('name', text);
                        setFieldValue('branch_name', text);
                      }}
                      onBlur={handleBlur('name')}
                      errorMessage={touched.name && errors.name}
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
                      placeholder="Clinic/Hospital Name"
                      marginTop={15}
                      value={values.trade_name}
                      onChangeText={handleChange('trade_name')}
                      onBlur={handleBlur('trade_name')}
                      errorMessage={touched.trade_name && errors.trade_name}
                    />
                    {/* <FloatingFileUploadApp
                    selectedFile={selectedIdProofFile}
                    onFileSelect={(file, error) =>
                      handleFileSelect(file, error, setFieldValue)
                    }
                    placeholder="Upload Logo"
                    marginTop={16}
                    showFileNameBelow={false}
                  /> */}
                    <FloatingInputApp
                      placeholder="Phone No"
                      marginTop={15}
                      value={values.mobile_no}
                      keyboardType="phone-pad"
                      onChangeText={handleChange('mobile_no')}
                      onBlur={handleBlur('mobile_no')}
                      errorMessage={touched.mobile_no && errors.mobile_no}
                    />
                    <FloatingInputApp
                      placeholder="Email"
                      marginTop={15}
                      keyboardType="email-addressline1"
                      value={values.email}
                      onChangeText={handleChange('email')}
                      onBlur={handleBlur('email')}
                      errorMessage={touched.email && errors.email}
                    />
                    <FloatingInputApp
                      placeholder="Registration No"
                      marginTop={15}
                      value={values.register_no}
                      onChangeText={handleChange('register_no')}
                      onBlur={handleBlur('register_no')}
                      errorMessage={touched.register_no && errors.register_no}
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
                      onSelectCity={city =>
                        handleCitySelect(city, setFieldValue)
                      }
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

                    <View style={{marginTop: 20}}>
                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}>
                        <Text style={{fontWeight: 'bold', fontSize: 16}}>
                          Branch Users:
                        </Text>
                        <ButtonLinear
                          title="Add User"
                          onPress={() =>
                            navigation.navigate(Routes.setting.AddEditUser, {
                              backauthenticate: true,
                            })
                          }
                          style={{paddingHorizontal: 10}}
                          white
                        />
                      </View>

                      <FloatingDropdownApp
                        placeholder="Select User"
                        data={allUsers}
                        selectedValue=""
                        onValueChange={value => handleSelectUser(value)}
                        marginTop={16}
                      />

                      {selectedUsers.length > 0 && (
                        <>
                          {selectedUsers.map(user => (
                            <View
                              key={user.id}
                              style={{
                                backgroundColor: '#fff',
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginTop: 10,
                                padding: 10,
                                borderWidth: 1,
                                borderColor: '#ccc',
                                borderRadius: 5,
                              }}>
                              <View>
                                <Text style={{fontSize: 15}}>{user.name}</Text>
                                <Text style={{color: '#777'}}>
                                  {user.department_name}
                                </Text>
                              </View>

                              <View style={{flexDirection: 'row'}}>
                                <TouchableOpacity
                                  onPress={() =>
                                    navigation.navigate(
                                      Routes.setting.AddEditUser,
                                      {
                                        userId: user.id,
                                        mode: 'edit',
                                        userData: user,
                                        backauthenticate: true,
                                      },
                                    )
                                  }
                                  style={{marginRight: 10}}>
                                  <Icon
                                    name="edit"
                                    size={20}
                                    color={Colors.LogoColor}
                                  />
                                </TouchableOpacity>
                                <TouchableOpacity
                                  onPress={() => handleRemoveUser(user.id)}>
                                  <Icon name="delete" size={20} color="red" />
                                </TouchableOpacity>
                              </View>
                            </View>
                          ))}
                        </>
                      )}
                    </View>
                    <ButtonLinear
                      white
                      title={'Save'}
                      onPress={handleSubmit}
                      style={styles.buttonLinear}
                    />
                  </>
                );
              }}
            </Formik>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Container>
  );
};

export default BranchAddOrUpdate;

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
});
