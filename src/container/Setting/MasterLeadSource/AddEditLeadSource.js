import React, {useEffect, useLayoutEffect, useState} from 'react';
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

import {createLeadSource, updateLeadSource} from '@services/masterLeadsource';
const validationSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
});

const AddEditLeadSource = () => {
  const navigation = useNavigation();
  const {params} = useRoute();
  const {Id, editItems = {}, mode = 'add'} = params || {};
  const {setLoading, loading} = useLoading();
  useCustomBack(Routes.setting.MasterLeadSourceList);
  useLayoutEffect(() => {
    navigation.setOptions({
      title: mode === 'edit' ? 'Edit Lead Source' : 'Add Lead Source',
    });
  }, [navigation, mode]);

  const [initialFormValues, setInitialFormValues] = useState({
    name: '',
  });
  useEffect(() => {
    if (mode === 'edit' && Object.keys(editItems).length > 0) {
      setInitialFormValues({
        name: editItems.name || '',
      });
    }
  }, [mode, editItems]);

  const handleSubmitForm = async values => {
    try {
      setLoading(true);
      if (mode === 'edit' && Id) {
        await updateLeadSource(Id, values);
        AlertSuccess('Success', 'Lead Source updated successfully');
      } else {
        await createLeadSource(values);
        AlertSuccess('Success', 'Lead Source saved successfully');
      }
      navigation.navigate(Routes.setting.MasterLeadSourceList);
    } catch (error) {
      console.error('Error saving Lead Source :', error);
      AlertError('Error', 'Failed to save Lead Source ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container style={styles.container}>
      <ScrollView keyboardShouldPersistTaps="handled">
        <Formik
          enableReinitialize={true}
          initialValues={initialFormValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmitForm}>
          {({
            handleChange,
            handleBlur,
            setFieldValue,
            handleSubmit,
            values,
            errors,
            touched,
          }) => {
            return (
              <>
                <FloatingInputApp
                  placeholder="Name"
                  value={values.name}
                  marginTop={scale(16)}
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

export default AddEditLeadSource;

const styles = StyleSheet.create({
  container: {
    padding: scale(16),
  },
  saveButton: {
    marginTop: scale(20),
  },
});
