'use client';

import {useState, useLayoutEffect} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import Container from '@components/Layout/Container';
import FloatingInputApp from '@components/FloatingInputApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Colors from '@configs/Colors';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import scale from '@utils/scale';
import Text from '@components/Text';
import Layout from '@components/Layout/Layout';
import Theme from '@style/Theme';
import api from '@configs/api';
import Routes from '@configs/Routes';
import {AlertError, AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import {useLoading} from '@context/LoadingContext';

const validationSchema = Yup.object().shape({
  oldPassword: Yup.string()
    .required('Current password is required')
    .min(1, 'Current password is required'),

  newPassword: Yup.string()
    .required('New password is required')
    .min(6, 'Password must be at least 6 characters'),

  confirmPassword: Yup.string()
    .required('Please confirm your new password')
    .oneOf([Yup.ref('newPassword'), null], 'Passwords must match'),
});

const ChangePassword = ({navigation}) => {
  const {setLoading, loading} = useLoading();
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const initialValues = {
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Change Password',
    });
  }, [navigation]);

  const handleSubmitForm = async (values, {resetForm, setFieldError}) => {
    try {
      setLoading(true);

      // Check if new password is different from old password
      if (values.oldPassword === values.newPassword) {
        setFieldError(
          'newPassword',
          'New password must be different from current password',
        );
        return;
      }

      const formData = {
        currentPassword: values.oldPassword,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      };

      const response = await api.post('change-password', formData);

      if (response.status === 200) {
        AlertSuccess('Success', 'Password changed successfully!');
        resetForm();
        navigation.goBack();
      }
    } catch (error) {
      //   console.error('Error changing password:', error);

      // Handle specific error messages from API
      if (error.response?.status === 400) {
        setFieldError(
          'oldPassword',
          'Current password is incorrect. Please try again.',
        );
      } else if (error.response?.status === 422) {
        AlertError(
          'Error',
          'Password validation failed. Please check requirements.',
        );
      } else {
        AlertError('Error', 'Failed to change password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container style={styles.container}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmitForm}>
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            values,
            errors,
            touched,
          }) => (
            <>
              {/* Change Password Card */}
              <Layout style={styles.card}>
                {/* Current Password */}
                <View style={styles.inputContainer}>
                  <FloatingInputApp
                    placeholder="Current Password"
                    value={values.oldPassword}
                    onChangeText={handleChange('oldPassword')}
                    onBlur={handleBlur('oldPassword')}
                    errorMessage={touched.oldPassword && errors.oldPassword}
                    secureTextEntry={!showOldPassword}
                    isShowIcon={true}
                    icon={
                      <TouchableOpacity
                        onPress={() => setShowOldPassword(!showOldPassword)}
                        style={styles.eyeIcon}>
                        <Icon
                          name={showOldPassword ? 'eye-off' : 'eye'}
                          size={20}
                          color={Colors.Gray}
                        />
                      </TouchableOpacity>
                    }
                    marginTop={5}
                  />
                </View>

                {/* New Password */}
                <View style={styles.inputContainer}>
                  <FloatingInputApp
                    placeholder="New Password"
                    value={values.newPassword}
                    onChangeText={handleChange('newPassword')}
                    onBlur={handleBlur('newPassword')}
                    errorMessage={touched.newPassword && errors.newPassword}
                    secureTextEntry={!showNewPassword}
                    isShowIcon={true}
                    icon={
                      <TouchableOpacity
                        onPress={() => setShowNewPassword(!showNewPassword)}
                        style={styles.eyeIcon}>
                        <Icon
                          name={showNewPassword ? 'eye-off' : 'eye'}
                          size={20}
                          color={Colors.Gray}
                        />
                      </TouchableOpacity>
                    }
                    marginTop={16}
                  />
                </View>

                {/* Confirm New Password */}
                <View style={styles.inputContainer}>
                  <FloatingInputApp
                    placeholder="Confirm New Password"
                    value={values.confirmPassword}
                    onChangeText={handleChange('confirmPassword')}
                    onBlur={handleBlur('confirmPassword')}
                    errorMessage={
                      touched.confirmPassword && errors.confirmPassword
                    }
                    secureTextEntry={!showConfirmPassword}
                    isShowIcon={true}
                    icon={
                      <TouchableOpacity
                        onPress={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        style={styles.eyeIcon}>
                        <Icon
                          name={showConfirmPassword ? 'eye-off' : 'eye'}
                          size={20}
                          color={Colors.Gray}
                        />
                      </TouchableOpacity>
                    }
                    marginTop={16}
                  />

                  {/* Password Match Indicator */}
                  {values.confirmPassword && values.newPassword && (
                    <View style={styles.matchIndicator}>
                      <Icon
                        name={
                          values.confirmPassword === values.newPassword
                            ? 'check-circle'
                            : 'close-circle'
                        }
                        size={16}
                        color={
                          values.confirmPassword === values.newPassword
                            ? Colors.Green
                            : Colors.Red
                        }
                      />
                      <Text
                        style={[
                          styles.matchText,
                          {
                            color:
                              values.confirmPassword === values.newPassword
                                ? Colors.Green
                                : Colors.Red,
                          },
                        ]}>
                        {values.confirmPassword === values.newPassword
                          ? 'Passwords match'
                          : 'Passwords do not match'}
                      </Text>
                    </View>
                  )}
                </View>
              </Layout>

              {/* Action Buttons */}
              <View style={styles.buttonContainer}>
                <View style={styles.buttonRow}>
                  <View style={styles.buttonWrapper}>
                    <ButtonLinear
                      title="Save"
                      disabled={loading}
                      style={styles.buttonCommon}
                      onPress={handleSubmit}
                      white
                    />
                  </View>

                  <TouchableOpacity
                    style={[styles.buttonCommon, styles.cancelButton]}
                    onPress={() => navigation.goBack()}
                    disabled={loading}>
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </>
          )}
        </Formik>
      </ScrollView>
    </Container>
  );
};

export default ChangePassword;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: scale(20),
  },
  card: {
    ...Theme.defaultcard,
    marginBottom: scale(16),
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: scale(20),
  },
  headerIcon: {
    marginBottom: scale(12),
  },
  inputContainer: {
    marginBottom: scale(8),
  },
  eyeIcon: {
    padding: scale(0),
  },
  requirementsContainer: {
    marginTop: scale(12),
    padding: scale(12),
    backgroundColor: '#f8f9fa',
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  requirementsTitle: {
    fontSize: scale(12),
    fontWeight: 'bold',
    color: Colors.Black,
    marginBottom: scale(8),
  },
  requirementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(4),
  },
  requirementText: {
    fontSize: scale(11),
    marginLeft: scale(8),
    flex: 1,
  },
  matchIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: scale(8),
  },
  matchText: {
    fontSize: scale(12),
    marginLeft: scale(8),
    fontWeight: '500',
  },
  tipsContainer: {
    marginTop: scale(20),
    padding: scale(16),
    backgroundColor: '#e3f2fd',
    borderRadius: scale(8),
    borderLeftWidth: 4,
    borderLeftColor: Colors.LogoColor,
  },
  tipsTitle: {
    fontSize: scale(14),
    fontWeight: 'bold',
    color: Colors.Black,
    marginBottom: scale(8),
  },
  tipText: {
    fontSize: scale(12),
    color: Colors.DarkGray,
    marginBottom: scale(4),
    lineHeight: scale(16),
  },
  buttonContainer: {
    marginTop: scale(8),
    marginBottom: scale(24),
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: scale(4),
  },
  buttonWrapper: {
    flex: 1,
    marginRight: scale(8),
  },
  buttonCommon: {
    flex: 1,
    minHeight: scale(48),
    paddingVertical: scale(14),
    borderRadius: scale(8),
  },
  cancelButton: {
    marginLeft: scale(8),
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.Gray,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
