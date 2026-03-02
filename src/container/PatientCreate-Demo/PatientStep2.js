import React from 'react';
import {View, StyleSheet, ScrollView, Image} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';

// Import components
import Text from '@components/Text';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Container from '@components/Layout/Container';
import Theme from '@style/Theme';
import scale from '@utils/scale';
import {Routes} from '@configs';
import FloatingInputApp from '@components/FloatingInputApp';

const step2ValidationSchema = Yup.object({
  // height: Yup.string().required('Height is required'),
  // weight: Yup.string().required('Weight is required'),
  // temperature: Yup.string().required('Temperature is required'),
  // bloodPressure: Yup.string().required('Blood Pressure is required'),
  // pulseRate: Yup.string().required('Pulse Rate is required'),
});

// Step 2: General Examination
const PatientStep2 = ({navigation, route}) => {
  const {formData, updateFormData} = route.params || {};

  const initialValues = {
    height: formData?.height || '',
    weight: formData?.weight || '',
    bmi: formData?.bmi || '',
    temperature: formData?.temperature || '',
    spo2: formData?.spo2 || '',
    bloodPressure: formData?.bloodPressure || '',
    pulseRate: formData?.pulseRate || '',
  };

  const onSubmit = values => {
    // Update the form context with step 2 data
    const updatedFormData = {
      ...formData,
      ...values,
    };

    if (updateFormData) {
      updateFormData(values);
    }

    // Navigate to the next step with the updated form data
    navigation.navigate('PatientStep3', {
      formData: updatedFormData,
      updateFormData,
    });
  };

  return (
    <Container style={styles.container}>
      <Formik
        initialValues={initialValues}
        validationSchema={step2ValidationSchema}
        onSubmit={onSubmit}>
        {({
          handleChange,
          handleBlur,
          handleSubmit,
          values,
          errors,
          touched,
        }) => (
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text size={24} lineHeight={28} bold marginTop={16}>
              General Examination
            </Text>

            <View style={styles.inputApp}>
              <FloatingInputApp
                placeholder={'Height'}
                value={values.height}
                onChangeText={handleChange('height')}
                onBlur={handleBlur('height')}
                errorMessage={touched.height && errors.height}
                styleView={styles.TwoInputR}
              />
              <FloatingInputApp
                placeholder={'Weight'}
                value={values.weight}
                onChangeText={handleChange('weight')}
                onBlur={handleBlur('weight')}
                errorMessage={touched.weight && errors.weight}
                styleView={styles.TwoInputR}
              />
              <FloatingInputApp
                placeholder={'BMI'}
                value={values.bmi}
                onChangeText={handleChange('bmi')}
                onBlur={handleBlur('bmi')}
                styleView={styles.TwoInputR}
              />
            </View>

            <View style={styles.inputApp}>
              <FloatingInputApp
                placeholder={'Temperature'}
                value={values.temperature}
                onChangeText={handleChange('temperature')}
                onBlur={handleBlur('temperature')}
                errorMessage={touched.temperature && errors.temperature}
                styleView={styles.TwoInputR}
              />
              <FloatingInputApp
                placeholder={'SPO2'}
                value={values.spo2}
                onChangeText={handleChange('spo2')}
                onBlur={handleBlur('spo2')}
                styleView={styles.TwoInputR}
              />
            </View>

            <View style={styles.inputApp}>
              <FloatingInputApp
                placeholder={'Blood Pressure'}
                value={values.bloodPressure}
                onChangeText={handleChange('bloodPressure')}
                onBlur={handleBlur('bloodPressure')}
                errorMessage={touched.bloodPressure && errors.bloodPressure}
                styleView={styles.TwoInputR}
              />
              <FloatingInputApp
                placeholder={'Pulse Rate'}
                value={values.pulseRate}
                onChangeText={handleChange('pulseRate')}
                onBlur={handleBlur('pulseRate')}
                errorMessage={touched.pulseRate && errors.pulseRate}
                styleView={styles.TwoInputR}
              />
            </View>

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

export default PatientStep2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: scale(24),
  },
  inputApp: {
    marginTop: scale(24),
    ...Theme.flexDirection,
  },
  TwoInputR: {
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
});
