import React, {memo, useContext, useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import Text from '@components/Text';
import HeaderButton from '@components/HeaderButton';
import Theme from '@style/Theme';
import {Routes} from '@configs';
import InputApp from '@components/InputApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import {useNavigation} from '@react-navigation/native';
import Container from '@components/Layout/Container';
import CheckBox from '@components/CheckBox';
import {useLoading} from '@context/LoadingContext';
import {
  AllSignupremoveStorage,
  getStorageData,
  saveStorageData,
} from '@configs/authToken';
import Colors from '@configs/Colors';
import {AlertError, AlertSuccess} from '@configs/alert';
import api from '@configs/api';
import {AuthContext} from '@context/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

const validationSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  // password: Yup.string().required('Password is required'),
  mobile_no: Yup.string()
    .required('Mobile No is required')
    .matches(/^\d{10}$/, 'Mobile No must be 10 digits'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  register_no: Yup.string().required('Reg. No is required'),
});
const validationSchemaold = Yup.object().shape({
  same_as_above: Yup.boolean(),
  name: Yup.string()
    .nullable()
    .when('same_as_above', (sameAsAbove, schema) =>
      sameAsAbove ? schema.notRequired() : schema.required('Name is required'),
    ),
  mobile_no: Yup.string()
    .nullable()
    .when('same_as_above', (sameAsAbove, schema) =>
      sameAsAbove
        ? schema.notRequired()
        : schema
            .required('Mobile No is required')
            .matches(/^\d{10}$/, 'Mobile No must be 10 digits'),
    ),
  email: Yup.string()
    .nullable()
    .when('same_as_above', (sameAsAbove, schema) =>
      sameAsAbove
        ? schema.notRequired()
        : schema.required('Email is required').email('Invalid email address'),
    ),
  register_no: Yup.string()
    .nullable()
    .when('same_as_above', (sameAsAbove, schema) =>
      sameAsAbove
        ? schema.notRequired()
        : schema.required('Reg. No is required'),
    ),
});

const SignupStep3 = memo(() => {
  const {login} = useContext(AuthContext);
  const {setLoading, loading} = useLoading();
  const {navigate} = useNavigation();
  const [initialValues, setInitialValues] = useState({
    name: '',
    mobile_no: '',
    email: '',
    register_no: '',
  });
  useEffect(() => {
    const fetchPrefilledData = async () => {
      const step2_data = await getStorageData('step2_data'); // Fetch data from storage
      if (Array.isArray(step2_data)) {
        // Convert array to object
        const formDataObject = Object.fromEntries(step2_data);
        setInitialValues({
          name: formDataObject.name || '',
          mobile_no: formDataObject.mobile_no || '',
          email: formDataObject.email || '',
          register_no: formDataObject.register_no || '',
        });
      }
    };
    fetchPrefilledData();
  }, []);
  // Submit Function
  const onSubmit = async values => {
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(values).forEach(([key, value]) => {
        formData.append(key, value);
      });
      const auth_id = await getStorageData('authid');
      const step1_data = await getStorageData('step1_data');
      const step2_data = await getStorageData('step2_data');
      const software_type = await getStorageData('software_type_id');
      const plan_id = await getStorageData('plan_id');
      const isYearly = await getStorageData('isYearly');
      const cartItems = await getStorageData('cartItems');
      const logo_file = await getStorageData('logo_file');
      formData.append('auth_id', auth_id);
      formData.append('software_type', software_type);
      formData.append('is_yearly', isYearly);

      formData.append('step1_data', JSON.stringify(step1_data));
      formData.append('step2_data', JSON.stringify(step2_data));
      formData.append('addon_items', JSON.stringify(cartItems));
      formData.append('plan_id', plan_id);
      if (logo_file?.uri) {
        formData.append('logo_file', {
          uri: logo_file.uri,
          type: logo_file.type,
          name: logo_file.name,
        });
      }
      const response = await api.post('signup/final', formData);
      // console.log(response.data);
      if (response.status === 200) {
        AlertSuccess('Success', 'Signup successfully');
        await AllSignupremoveStorage('all');
        // console.log(response.data);
        await login(response.data);
        navigate(Routes.SignUpSuccessful);
      } else {
        AlertError('Error', response.data.message || 'Something went wrong');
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
      <HeaderButton route={Routes.SignupStep2} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text size={13} lineHeight={16} bold marginTop={32}>
          Step 3 of 3
        </Text>
        <Text size={24} lineHeight={28} bold marginTop={16}>
          Doctor Details
        </Text>

        <Formik
          enableReinitialize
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
            console.log('Errors:', errors); // Log validation errors
            console.log('Values:', values); // Log form values
            return (
              <>
                {/* Checkbox Section */}
                {/* <View style={[Theme.flexDirection, {marginTop: 20}]}>
                    <CheckBox isCheck={values.same_as_above} onPress={()=>
                        setFieldValue('same_as_above', !values.same_as_above)
                        }
                        />
                        <TouchableOpacity onPress={()=>
                            setFieldValue('same_as_above', !values.same_as_above)
                            }>
                            <Text marginLeft={10} lineHeight={22}>
                                Same as above
                            </Text>
                        </TouchableOpacity>
                </View> */}
                {/* {!values.same_as_above && ( */}
                <>
                  <InputApp
                    title={'Name'}
                    marginTop={20}
                    value={values.name}
                    onChangeText={handleChange('name')}
                    onBlur={handleBlur('name')}
                    errorMessage={touched.name && errors.name}
                  />
                  <InputApp
                    title={'Mobile No'}
                    marginTop={24}
                    value={values.mobile_no}
                    onChangeText={handleChange('mobile_no')}
                    onBlur={handleBlur('mobile_no')}
                    keyboardType="number-pad"
                    errorMessage={touched.mobile_no && errors.mobile_no}
                  />
                  <InputApp
                    title={'Email'}
                    marginTop={24}
                    value={values.email}
                    onChangeText={handleChange('email')}
                    onBlur={handleBlur('email')}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    errorMessage={touched.email && errors.email}
                  />
                  <InputApp
                    title={'Doctor Reg. No'}
                    marginTop={38}
                    value={values.register_no}
                    onChangeText={handleChange('register_no')}
                    onBlur={handleBlur('register_no')}
                    errorMessage={touched.register_no && errors.register_no}
                  />
                </>
                {/* )} */}
                {/* Submit Button */}
                <ButtonLinear
                  white
                  title={'Submit'}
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

export default SignupStep3;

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
});
