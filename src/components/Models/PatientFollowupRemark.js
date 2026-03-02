'use client';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import Feather from 'react-native-vector-icons/Feather';
import Text from '@components/Text';
import FloatingInputApp from '@components/FloatingInputApp';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import scale from '@utils/scale';
import {AlertSuccess, AlertError} from '@configs/alert';
import {currentDate} from '@utils/helper';
import {saveFollowupRemark} from '@services/patient';

// Validation Schema
const validationSchema = Yup.object().shape({
  title: Yup.string()
    .required('Title is required')
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must be less than 100 characters'),
  remarks: Yup.string().required('Remarks are required'),
  followup_date: Yup.string().required('Next followup date is required'),
});

const PatientFollowupRemark = ({
  visible,
  onClose,
  initialData = null,
  loading = false,
}) => {
  // Initial values for the form
  const initialValues = {
    title: initialData?.title || '',
    remarks: initialData?.remarks || '',
    patient_id: initialData?.patient_id || '',
    ref_id: initialData?.ref_id || '',
    ref_type: initialData?.ref_type || '',
    followup_date: initialData?.followup_date || currentDate(),
  };

  const handleSubmitForm = async (values, {setSubmitting, resetForm}) => {
    try {
      setSubmitting(true);

      const response = await saveFollowupRemark(values);
      if (response.data.status == 200) {
        resetForm();
        onClose();
        AlertSuccess('Success', 'Followup remark saved successfully');
      } else {
        AlertError(
          'Error',
          response.data?.message || 'Failed to save followup remark',
        );
      }
    } catch (error) {
      // console.error('Error saving followup remark:', error);
      AlertError('Error', 'Failed to save followup remark');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={handleClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {initialData ? 'Edit Followup Remark' : 'Add Followup Remark'}
            </Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleClose}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Feather name="x" size={scale.font(24)} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Form Content */}
          <ScrollView
            style={styles.modalContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">
            <Formik
              initialValues={initialValues}
              enableReinitialize
              validationSchema={validationSchema}
              onSubmit={handleSubmitForm}>
              {({
                handleChange,
                handleBlur,
                handleSubmit,
                setFieldValue,
                values,
                errors,
                touched,
                isSubmitting,
              }) => (
                <View style={styles.formContainer}>
                  {/* Title Field */}
                  <View style={styles.fieldContainer}>
                    <FloatingInputApp
                      placeholder="Enter followup title"
                      value={values.title}
                      onChangeText={handleChange('title')}
                      onBlur={handleBlur('title')}
                      errorMessage={touched.title && errors.title}
                      marginTop={8}
                    />

                    <FloatingInputApp
                      placeholder="Enter detailed remarks"
                      value={values.remarks}
                      onChangeText={handleChange('remarks')}
                      onBlur={handleBlur('remarks')}
                      errorMessage={touched.remarks && errors.remarks}
                      multiline={true}
                      numberOfLines={4}
                      textAlignVertical="top"
                      marginTop={16}
                    />

                    <FloatingDatePickerApp
                      value={values.followup_date}
                      onChangeDate={newDate =>
                        setFieldValue('followup_date', newDate)
                      }
                      placeholder="Select next followup date"
                      dateFormat="DD/MM/YYYY"
                      errorMessage={
                        touched.followup_date && errors.followup_date
                      }
                      marginTop={16}
                    />
                  </View>

                  {/* Action Buttons */}
                  <ButtonLinear
                    title={initialData ? 'Update' : 'Save'}
                    onPress={handleSubmit}
                    loading={isSubmitting || loading}
                    disabled={isSubmitting || loading}
                    white
                  />
                </View>
              )}
            </Formik>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    maxHeight: '90%',
    minHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(20),
    paddingVertical: scale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: scale.font(20),
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    padding: scale(4),
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: scale(20),
  },
  formContainer: {
    paddingVertical: scale(20),
  },
  fieldContainer: {
    marginBottom: scale(20),
  },
  fieldLabel: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(4),
  },
  remarksInput: {
    minHeight: scale(100),
    textAlignVertical: 'top',
  },
});

export default PatientFollowupRemark;
