import React, {memo, useContext} from 'react';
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
import Colors from '@configs/Colors';
import {AlertError, AlertSuccess} from '@configs/alert';

// Validation Schema
const initialValues = {
  name: '',
  mobile_no: '',
  email: '',
  register_no: '',
  same_as_above: true,
};
const validationSchema = Yup.object().shape({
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
  const {setLoading, loading} = useLoading();
  const {navigate} = useNavigation();

  // Submit Function
  const onSubmit = async values => {    
        navigate(Routes.SignUpSuccessful);
  };

  return (
    <Container style={styles.container}>
      <HeaderButton route={Routes.SignupStep2} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text size={13} lineHeight={16} bold marginTop={32}>
          Step 3 of 3
        </Text>
        <Text size={24} lineHeight={28} bold marginTop={16}>
          Primary Doctor Details
        </Text>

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
            console.log('Errors:', errors); // Log validation errors
            console.log('Values:', values); // Log form values
            return (
              <>
                {/* Checkbox Section */}
                <View style={[Theme.flexDirection, {marginTop: 20}]}>
                  <CheckBox
                    isCheck={values.same_as_above}
                    onPress={() =>
                      setFieldValue('same_as_above', !values.same_as_above)
                    }
                  />
                  <TouchableOpacity
                    onPress={() =>
                      setFieldValue('same_as_above', !values.same_as_above)
                    }>
                    <Text marginLeft={10} lineHeight={22}>
                      Same as above
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Conditionally Render Input Fields */}
                {!values.same_as_above && (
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
                      title={'Reg. No'}
                      marginTop={38}
                      value={values.register_no}
                      onChangeText={handleChange('register_no')}
                      onBlur={handleBlur('register_no')}
                      errorMessage={touched.register_no && errors.register_no}
                    />
                  </>
                )}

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
