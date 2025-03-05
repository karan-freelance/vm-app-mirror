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

// Validation Schema
const initialValues = {
  name: '',
  mobile_no: '',
  password: '',
  email: '',
  // register_no: '',
  // is_doctor: true,
};
const validationSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  password: Yup.string().required('Password is required'),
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

  return (
    <Container style={styles.container}>
      <HeaderButton route={Routes.SignupBasicInformation} />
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
          }) => (
            <>
              <Text size={13} lineHeight={16} bold marginTop={32}>
                Step 2 of 3
              </Text>
              <Text size={24} lineHeight={28} bold marginTop={16}>
                {labels.nameLabel}
              </Text>
              {/* <View style={[Theme.flexDirection, {marginTop: 20}]}>
                <CheckBox
                  isCheck={values.is_doctor}
                  onPress={() => setFieldValue('is_doctor', !values.is_doctor)}
                />
                <TouchableOpacity
                  onPress={() => setFieldValue('is_doctor', !values.is_doctor)}>
                  <Text marginLeft={10} lineHeight={22}>
                    Owner is Doctor
                  </Text>
                </TouchableOpacity>
              </View> */}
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
                title={'Password'}
                marginTop={24}
                value={values.password}
                onChangeText={handleChange('password')}
                onBlur={handleBlur('password')}
                errorMessage={touched.password && errors.password}
              />
              {/* <InputApp
                title={'Reg. No'}
                marginTop={38}
                value={values.register_no}
                onChangeText={handleChange('register_no')}
                onBlur={handleBlur('register_no')}
                errorMessage={touched.register_no && errors.register_no}
              /> */}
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
          )}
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
});
