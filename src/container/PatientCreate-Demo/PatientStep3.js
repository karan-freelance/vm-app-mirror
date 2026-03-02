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

const step3ValidationSchema = Yup.object({
  // presentIllness: Yup.string().required('Present illness is required'),
  consultationDept: Yup.string().required(
    'Consultation Department is required',
  ),
  doctor: Yup.string().required('Doctor is required'),
});

// Step 3: Medical Details
const PatientStep3 = ({navigation, route}) => {
  const {formData, updateFormData} = route.params || {};

  const initialValues = {
    presentIllness: formData?.presentIllness || '',
    previousTreatment: formData?.previousTreatment || '',
    referenceFrom: formData?.referenceFrom || '',
    consultationDept: formData?.consultationDept || '',
    doctor: formData?.doctor || '',
  };

  // Function to handle final submission with all form data
  const handleFinalSubmit = values => {
    // Update the form context with step 3 data
    const step3Data = values;

    if (updateFormData) {
      updateFormData(step3Data);
    }

    // Combine all form data for final submission
    const completeFormData = {
      ...formData,
      ...step3Data,
    };

    console.log('Complete Form Data:', completeFormData);

    // Here you would typically send the data to your API
    // For example:
    // submitPatientData(completeFormData);

    // Navigate to the next screen
    navigation.navigate('MainTab');
  };

  return (
    <Container style={styles.container}>
      <Formik
        initialValues={initialValues}
        validationSchema={step3ValidationSchema}
        onSubmit={handleFinalSubmit}>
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
              Medical Details
            </Text>

            <FloatingInputApp
              placeholder={'Present illness'}
              value={values.presentIllness}
              onChangeText={handleChange('presentIllness')}
              onBlur={handleBlur('presentIllness')}
              errorMessage={touched.presentIllness && errors.presentIllness}
              marginTop={20}
            />

            <FloatingInputApp
              placeholder={'Previously taken treatment'}
              value={values.previousTreatment}
              onChangeText={handleChange('previousTreatment')}
              onBlur={handleBlur('previousTreatment')}
              marginTop={24}
            />

            <FloatingInputApp
              placeholder={'Reference From'}
              value={values.referenceFrom}
              onChangeText={handleChange('referenceFrom')}
              onBlur={handleBlur('referenceFrom')}
              marginTop={24}
            />

            <FloatingInputApp
              placeholder={'Consultation Department'}
              value={values.consultationDept}
              onChangeText={handleChange('consultationDept')}
              onBlur={handleBlur('consultationDept')}
              errorMessage={touched.consultationDept && errors.consultationDept}
              marginTop={24}
            />

            <FloatingInputApp
              placeholder={'Doctor'}
              value={values.doctor}
              onChangeText={handleChange('doctor')}
              onBlur={handleBlur('doctor')}
              errorMessage={touched.doctor && errors.doctor}
              marginTop={24}
            />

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
          </ScrollView>
        )}
      </Formik>
    </Container>
  );
};

export default PatientStep3;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: scale(24),
  },
  buttonChildren: {
    ...Theme.icons,
    marginLeft: scale(8),
  },
  buttonLinear: {
    marginTop: scale(52),
  },
  summaryContainer: {
    marginTop: scale(20),
    padding: scale(16),
    backgroundColor: '#f5f5f5',
    borderRadius: scale(8),
  },
});
