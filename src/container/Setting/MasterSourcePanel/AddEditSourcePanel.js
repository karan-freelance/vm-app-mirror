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

import {CheckboxButtonGroup} from '@components/CheckboxButtonGroup';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import {RadioButtonGroup} from '@components/RadioButtonGroup';
import {
  createSourcepanel,
  updateSourcepanel,
} from '@services/masterSourcepanel';
const validationSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
});

const AddEditSourcePanel = () => {
  const navigation = useNavigation();
  const {params} = useRoute();
  const {Id, editItems = {}, mode = 'add'} = params || {};
  const {setLoading, loading} = useLoading();
  useCustomBack(Routes.setting.MasterSourcePanelList);
  useLayoutEffect(() => {
    navigation.setOptions({
      title: mode === 'edit' ? 'Edit Source Panel' : 'Add Source Panel',
    });
  }, [navigation, mode]);

  const [initialFormValues, setInitialFormValues] = useState({
    name: '',
    commission: '',
    consulting_charge: '',
    discount: '',
    followup_charge: '',
  });
  useEffect(() => {
    if (mode === 'edit' && Object.keys(editItems).length > 0) {
      setInitialFormValues({
        name: editItems.name || '',
        followup_charge: editItems.followup_charge || '',
        consulting_charge: String(editItems.consulting_charge || ''),
        discount: String(editItems.discount || ''),
        commission: String(editItems.commission || ''),
      });
    }
  }, [mode, editItems]);

  const handleSubmitForm = async values => {
    try {
      setLoading(true);
      if (mode === 'edit' && Id) {
        await updateSourcepanel(Id, values);
        AlertSuccess('Success', 'Source Panel updated successfully');
      } else {
        await createSourcepanel(values);
        AlertSuccess('Success', 'Source Panel saved successfully');
      }
      navigation.navigate(Routes.setting.MasterSourcePanelList);
    } catch (error) {
      console.error('Error saving Source Panel :', error);
      AlertError('Error', 'Failed to save Source Panel ');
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

                <FloatingInputApp
                  placeholder="Followup Charge"
                  value={values.followup_charge}
                  marginTop={scale(16)}
                  onChangeText={handleChange('followup_charge')}
                  onBlur={handleBlur('followup_charge')}
                  errorMessage={
                    touched.followup_charge && errors.followup_charge
                  }
                />

                <FloatingInputApp
                  placeholder="Consulting Charge"
                  value={values.consulting_charge}
                  marginTop={scale(16)}
                  onChangeText={handleChange('consulting_charge')}
                  onBlur={handleBlur('consulting_charge')}
                  errorMessage={
                    touched.consulting_charge && errors.consulting_charge
                  }
                />

                <FloatingInputApp
                  placeholder="Discount"
                  value={values.discount}
                  onChangeText={handleChange('discount')}
                  onBlur={handleBlur('discount')}
                  marginTop={scale(16)}
                  errorMessage={touched.discount && errors.discount}
                />

                <FloatingInputApp
                  placeholder="Commission"
                  value={values.commission}
                  onChangeText={handleChange('commission')}
                  onBlur={handleBlur('commission')}
                  marginTop={scale(16)}
                  errorMessage={touched.commission && errors.commission}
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

export default AddEditSourcePanel;

const styles = StyleSheet.create({
  container: {
    padding: scale(16),
  },
  saveButton: {
    marginTop: scale(20),
  },
});
