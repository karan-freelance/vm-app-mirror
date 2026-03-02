import React, {useLayoutEffect, useState} from 'react';
import {ScrollView, StyleSheet, ActivityIndicator} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import Container from '@components/Layout/Container';
import FloatingInputApp from '@components/FloatingInputApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import scale from '@utils/scale';
import api from '@configs/api';
import Colors from '@configs/Colors';
import {AlertError, AlertSuccess} from '@configs/alert';
import Routes from '@configs/Routes';
import {useLoading} from '@context/LoadingContext';
import useCustomBack from '@hooks/useCustomBack';
import {createTherapycat, updateTherapycat} from '@services/mastertherapy';
const validationSchema = Yup.object().shape({
  name: Yup.string().required('name is required'),
});

const AddEditTherapyCategory = () => {
  const navigation = useNavigation();
  const {params} = useRoute();
  const {Id, Name = '', mode = 'add'} = params || {};
  const {setLoading, loading} = useLoading();
  useCustomBack(Routes.setting.TherapyCategoryList);
  useLayoutEffect(() => {
    navigation.setOptions({
      title: mode === 'edit' ? 'Edit Therapy Category' : 'Add Therapy Category',
    });
  }, [navigation, mode]);

  const handleSubmitForm = async values => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('name', values.name);

      if (mode === 'edit' && Id) {
        await updateTherapycat(Id, formData);
        AlertSuccess('Success', 'Therapy Category updated successfully');
      } else {
        await createTherapycat(formData);
        AlertSuccess('Success', 'Therapy Category saved successfully');
      }
      navigation.navigate(Routes.setting.TherapyCategoryList);
    } catch (error) {
      console.error('Error saving Therapy Category:', error);
      AlertError('Error', 'Failed to save Therapy Category');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container style={styles.container}>
      <ScrollView keyboardShouldPersistTaps="handled">
        <Formik
          initialValues={{
            name: Name,
          }}
          validationSchema={validationSchema}
          onSubmit={handleSubmitForm}>
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            values,
            errors,
            touched,
          }) => {
            return (
              <>
                {/* Department Name */}
                <FloatingInputApp
                  placeholder="Name"
                  value={values.name}
                  style={{marginTop: scale(10)}}
                  onChangeText={handleChange('name')}
                  onBlur={handleBlur('name')}
                  errorMessage={touched.name && errors.name}
                />

                {/* Save Button */}
                <ButtonLinear
                  title={mode === 'edit' ? 'Update' : 'Save'}
                  disabled={loading}
                  style={styles.saveButton}
                  onPress={handleSubmit}
                  white
                />
              </>
            );
          }}
        </Formik>
      </ScrollView>
    </Container>
  );
};

export default AddEditTherapyCategory;

const styles = StyleSheet.create({
  container: {
    padding: scale(16),
  },
  saveButton: {
    marginTop: scale(20),
  },
});
