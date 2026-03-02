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
const validationSchema = Yup.object().shape({
  name: Yup.string().required('Department name is required'),
});

const AddEditDepartment = () => {
  const navigation = useNavigation();
  const {params} = useRoute();
  const {deptId, deptName = '', mode = 'add'} = params || {};
  const {setLoading, loading} = useLoading();
  useCustomBack(Routes.setting.consultationDepartment);
  useLayoutEffect(() => {
    navigation.setOptions({
      title:
        mode === 'edit'
          ? 'Edit Consultation Department'
          : 'Add Consultation Department',
    });
  }, [navigation, mode]);

  const handleSubmitForm = async values => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('name', values.name);

      if (mode === 'edit' && deptId) {
        await api.updateConsultationDepartment(deptId, formData);
        AlertSuccess('Success', 'Department updated successfully');
      } else {
        await api.createConsultationDepartment(formData);
        AlertSuccess('Success', 'Department saved successfully');
      }
      navigation.navigate(Routes.setting.consultationDepartment);
    } catch (error) {
      console.error('Error saving department:', error);
      AlertError('Error', 'Failed to save department');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container style={styles.container}>
      <ScrollView keyboardShouldPersistTaps="handled">
        <Formik
          initialValues={{
            name: deptName,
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
                  placeholder="Department Name"
                  value={values.name}
                  style={{marginTop: scale(10)}}
                  onChangeText={handleChange('name')}
                  onBlur={handleBlur('name')}
                  errorMessage={touched.name && errors.name}
                />

                {/* Save Button */}
                <ButtonLinear
                  title={
                    mode === 'edit' ? 'Update Department' : 'Save Department'
                  }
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

export default AddEditDepartment;

const styles = StyleSheet.create({
  container: {
    padding: scale(16),
  },
  saveButton: {
    marginTop: scale(20),
  },
});
