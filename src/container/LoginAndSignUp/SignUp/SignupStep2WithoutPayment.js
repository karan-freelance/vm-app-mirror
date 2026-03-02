import React, {memo, useCallback, useEffect, useMemo, useState} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import Text from '@components/Text';
import HeaderButton from '@components/HeaderButton';
import Theme from '@style/Theme';
import InputApp from '@components/InputApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import {useNavigation} from '@react-navigation/native';
import Uploaditem from '@components/UpdateProfile/BasicInformation/Uploaditem';
import Container from '@components/Layout/Container';
import CheckBox from '@components/CheckBox';
import {Routes} from '@configs';
import {useLoading} from '@context/LoadingContext';
import Colors from '@configs/Colors';
import {getStorageData, saveStorageData} from '@configs/authToken';
import FloatingInputApp from '@components/FloatingInputApp';

// Validation Schema
const validationSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  password: Yup.string().required('Password is required'),
  confirmPassword: Yup.string()
    .required('Confirm Password is required')
    .oneOf([Yup.ref('password'), null], 'Confirm Password must match'),
  mobile_no: Yup.string()
    .required('Mobile No is required')
    .matches(/^\d{10}$/, 'Mobile No must be 10 digits'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  // register_no: Yup.string().required('Reg. No is required'),
});

const SignupStep2 = memo(() => {
  const {setLoading, loading} = useLoading();
  const {navigate} = useNavigation();
  const [SoftwareType, setSoftwareType] = useState(1);

  useEffect(() => {
    const software_type = async () => {
      const software_type = await getStorageData('software_type');
      setSoftwareType(Number.parseInt(software_type) || 1);
    };
    software_type();
  }, []);

  const initialValues = {
    name: '',
    mobile_no: '',
    password: '',
    confirmPassword: '',
    email: '',
    register_no: '',
    // is_doctor: true,
  };

  const labels = useMemo(() => {
    // Default labels
    const defaultLabels = {
      nameLabel: 'Owner / Doctor Details',
    };

    // Return appropriate labels based on SoftwareType
    switch (SoftwareType) {
      case 1:
        return {
          nameLabel: 'Owner / Doctor Details',
        };
      case 2:
        return {
          nameLabel: 'Hospital / Primary Doctor Details',
        };
      case 3:
        return {
          nameLabel: 'Hospital / Primary Doctor Details',
        };
      case 4:
        return {
          nameLabel: 'Admin / Principal Details',
        };
      case 5:
        return {
          nameLabel: 'Admin / Owner Details',
        };
      case 6:
        return {
          nameLabel: 'Therapist / Doctor Details',
        };
      default:
        return defaultLabels;
    }
  }, [SoftwareType]);

  const onSubmit = async values => {
    setLoading(true);
    try {
      const dataArray = [];
      Object.entries(values).forEach(([key, value]) => {
        dataArray.push([key, value]);
      });
      await saveStorageData('step2_data', dataArray);
      // await saveStorageData('signUpStep', Routes.SignupStep3);
      navigate(Routes.SignupStep3);
    } catch (error) {
      console.error(error);
      AlertError('Error', error);
    } finally {
      setLoading(false);
    }
  };

  const [visiblePassword, setVisiblePassword] = useState(false);
  const [visiblePassword2, setVisiblePassword2] = useState(false);

  const onShowHidePassword = useCallback(() => {
    setVisiblePassword(prev => !prev);
  }, []);

  const onShowHidePassword2 = useCallback(() => {
    setVisiblePassword2(prev => !prev);
  }, []);

  return (
    <Container style={styles.container}>
      <HeaderButton
        route={Routes.SignupBasicInformation}
        headertitle={labels.nameLabel}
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
          }) => {
            useEffect(() => {
              const fetchUserData = async () => {
                try {
                  const legalName = await getStorageData('legal_name');

                  const mobileNo = await getStorageData('signup_mobile_no');
                  if (legalName) {
                    setFieldValue('name', legalName);
                  }

                  if (mobileNo) {
                    setFieldValue('mobile_no', mobileNo);
                  }
                } catch (error) {}
              };

              fetchUserData();
            }, [setFieldValue]);

            return (
              <>
                {/* <Text size={13} lineHeight={16} bold marginTop={32}>
                      Step 2 of 3
                  </Text>
                  <Text size={24} lineHeight={28} bold marginTop={16}>
                      {labels.nameLabel}
                  </Text> */}
                {/* <View style={[Theme.flexDirection, {marginTop: 20}]}>
                      <CheckBox isCheck={values.is_doctor} onPress={()=> setFieldValue('is_doctor', !values.is_doctor)}
                          />
                          <TouchableOpacity onPress={()=> setFieldValue('is_doctor', !values.is_doctor)}>
                              <Text marginLeft={10} lineHeight={22}>
                                  Owner is Doctor
                              </Text>
                          </TouchableOpacity>
                  </View> */}
                <FloatingInputApp
                  placeholder={'Name'}
                  marginTop={20}
                  value={values.name}
                  onChangeText={handleChange('name')}
                  onBlur={handleBlur('name')}
                  errorMessage={touched.name && errors.name}
                />
                <FloatingInputApp
                  placeholder={'Mobile No'}
                  marginTop={24}
                  value={values.mobile_no}
                  onChangeText={handleChange('mobile_no')}
                  onBlur={handleBlur('mobile_no')}
                  keyboardType="number-pad"
                  errorMessage={touched.mobile_no && errors.mobile_no}
                />
                <FloatingInputApp
                  placeholder={'Email'}
                  marginTop={24}
                  value={values.email}
                  onChangeText={handleChange('email')}
                  onBlur={handleBlur('email')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  errorMessage={touched.email && errors.email}
                />
                <FloatingInputApp
                  placeholder={'Password'}
                  marginTop={24}
                  value={values.password}
                  onChangeText={handleChange('password')}
                  onBlur={handleBlur('password')}
                  secureTextEntry={!visiblePassword}
                  icon={
                    <Image
                      source={require('images/ic_eye_on.png')}
                      style={styles.icon}
                    />
                  }
                  isShowIcon
                  iconPress={onShowHidePassword}
                  errorMessage={touched.password && errors.password}
                />
                <FloatingInputApp
                  placeholder={'Confirm Password'}
                  marginTop={24}
                  value={values.confirmPassword}
                  onChangeText={handleChange('confirmPassword')}
                  onBlur={handleBlur('confirmPassword')}
                  secureTextEntry={!visiblePassword2}
                  icon={
                    <Image
                      source={require('images/ic_eye_on.png')}
                      style={styles.icon}
                    />
                  }
                  isShowIcon
                  iconPress={onShowHidePassword2}
                  errorMessage={
                    touched.confirmPassword && errors.confirmPassword
                  }
                />
                {SoftwareType === 1 ||
                  (SoftwareType === 6 && (
                    <>
                      <FloatingInputApp
                        placeholder={'Reg. No'}
                        marginTop={38}
                        value={values.register_no}
                        onChangeText={handleChange('register_no')}
                        onBlur={handleBlur('register_no')}
                        errorMessage={touched.register_no && errors.register_no}
                      />
                    </>
                  ))}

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
              </>
            );
          }}
        </Formik>
      </ScrollView>
    </Container>
  );
});

export default SignupStep2;

const styles = StyleSheet.create({
  container: {
    ...Theme.container,
  },
  buttonChildren: {
    ...Theme.icons,
    marginLeft: 8,
  },
  buttonLinear: {
    marginTop: 52,
  },
  icon: {
    width: 24,
    height: 24,
  },
});
