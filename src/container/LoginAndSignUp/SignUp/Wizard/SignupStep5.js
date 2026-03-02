'use client';

import React, {
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  BackHandler,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import {useNavigation} from '@react-navigation/native';
import {useLoading} from '@context/LoadingContext';
import {AlertError, AlertSuccess} from '@configs/alert';
import {
  AllSignupremoveStorage,
  getStorageData,
  saveStorageData,
} from '@configs/authToken';
import RazorpayCheckout from 'react-native-razorpay';
import {
  calculateTotalPaymentAmount,
  getRazorpayOptions,
  createRazorpayOrder,
  verifyPaymentSignature,
} from '@services/razorpay';
import api from '@configs/api';
import {AuthContext} from '@context/AuthContext';

// Import components
import Text from '@components/Text';
import Container from '@components/Layout/Container';
import HeaderButton from '@components/HeaderButton';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import FloatingInputApp from '@components/FloatingInputApp';
import {useSignupFormData} from './SignupWizardForm';
import {Colors} from '@configs';
import Theme from '@style/Theme';
import scale from '@utils/scale';

const validationSchema = Yup.object().shape({
  user_name: Yup.string().required('Name is required'),
  password: Yup.string()
    .required('Password is required')
    .min(6, 'The password field must be at least 6 characters.'),
  confirmPassword: Yup.string()
    .required('Confirm Password is required')
    .oneOf([Yup.ref('password'), null], 'Confirm Password must match'),
  mobile_no: Yup.string()
    .required('Mobile No is required')
    .matches(/^\d{10}$/, 'Mobile No must be 10 digits'),
  email: Yup.string().email('Invalid email').required('Email is required'),
});

const SignupStep5 = memo(() => {
  const {setLoading} = useLoading();
  const {navigate, goBack} = useNavigation();
  const {login} = useContext(AuthContext);
  const {formData, updateFormData} = useSignupFormData();

  const [SignUpNo, setSignUpNo] = useState('');
  const [softwareType, setSoftwareType] = useState(1);
  const [totalPaymentAmount, setTotalPaymentAmount] = useState(0);
  const [visiblePassword, setVisiblePassword] = useState(false);
  const [visiblePassword2, setVisiblePassword2] = useState(false);
  const [apiErrors, setApiErrors] = useState([]);

  // Memoize the payment calculation to avoid recalculating on every render
  const calculatedPaymentAmount = useMemo(() => {
    try {
      const cartItems = formData.cartItems || [];
      const finalPrice = formData.finalPrice || 0;
      const isYearly = formData.isYearly || false;

      const addonTotal = cartItems.reduce(
        (acc, item) =>
          acc +
          (Number(
            isYearly ? item.addons?.yearly_price : item.addons?.monthly_price,
          ) || 0) *
            (item.qty || 0),
        0,
      );

      return Number(addonTotal) + Number(finalPrice);
    } catch (error) {
      console.error('Error calculating payment details:', error);
      return 0;
    }
  }, [formData.cartItems, formData.finalPrice, formData.isYearly]);

  // Update totalPaymentAmount when calculation changes
  useEffect(() => {
    setTotalPaymentAmount(calculatedPaymentAmount);
  }, [calculatedPaymentAmount]);

  // Prevent back navigation
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        // Return true to prevent default back behavior
        return true;
      },
    );

    return () => backHandler.remove();
  }, []);

  useEffect(() => {
    const getSoftwareType = async () => {
      const software_type = await getStorageData('software_type');
      setSoftwareType(parseInt(software_type) || 1);
    };
    getSoftwareType();
  }, []);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const mobileNo = await getStorageData('signup_mobile_no');
        if (mobileNo && typeof mobileNo === 'number') {
          setSignUpNo(mobileNo.toString());
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    fetchUserData();
  }, []);

  const labels = useMemo(() => {
    const defaultLabels = {
      nameLabel: 'Owner / Doctor Details',
    };

    switch (softwareType) {
      case 1:
        return {nameLabel: 'Owner / Doctor Details'};
      case 2:
        return {nameLabel: 'Hospital / Primary Doctor Details'};
      case 3:
        return {nameLabel: 'Hospital / Primary Doctor Details'};
      case 4:
        return {nameLabel: 'Admin / Principal Details'};
      case 5:
        return {nameLabel: 'Admin / Owner Details'};
      case 6:
        return {nameLabel: 'Therapist / Doctor Details'};
      default:
        return defaultLabels;
    }
  }, [softwareType]);

  const onShowHidePassword = useCallback(() => {
    setVisiblePassword(prev => !prev);
  }, []);

  const onShowHidePassword2 = useCallback(() => {
    setVisiblePassword2(prev => !prev);
  }, []);

  const RegisterProcess = useCallback(
    async (paymentData, accountData, setFieldError, setFieldTouched) => {
      try {
        setLoading(true);
        const formDataObj = new FormData();

        // Get auth_id from storage (this might still be needed from initial signup flow)
        const auth_id = await getStorageData('authid');

        // Use formData instead of storage data
        formDataObj.append('payment_id', paymentData.razorpay_payment_id);
        formDataObj.append('auth_id', auth_id);
        const software_type = await getStorageData('software_type_id');
        formDataObj.append(
          'software_type',
          formData.selectedSoftware?.id || software_type,
        );
        formDataObj.append('is_yearly', formData.isYearly ? 1 : 0);
        formDataObj.append('plan_id', formData.selectedPlan || '');
        formDataObj.append('amount', paymentData.totalAmountInPaise / 100);

        // Basic Information from formData
        if (formData.basicInfo) {
          Object.entries(formData.basicInfo).forEach(([key, value]) => {
            if (key === 'logo_file' && value?.uri) {
              formDataObj.append('logo_file', {
                uri: value.uri,
                type: value.type,
                name: value.fileName,
              });
            } else if (key !== 'logo_file') {
              formDataObj.append(key, value || '');
            }
          });
        }

        // Account Information
        Object.entries(accountData).forEach(([key, value]) => {
          if (key !== 'confirmPassword') {
            // Don't send confirm password
            formDataObj.append(key, value || '');
          }
        });

        // Addon Items
        formDataObj.append(
          'addon_items',
          JSON.stringify(formData.cartItems || []),
        );

        // Selected Features (if any)
        formDataObj.append(
          'CustomFeatures',
          JSON.stringify(formData.checkedFeatures || {}),
        );
        console.log(formDataObj);
        const response = await api.post('sign-up', formDataObj);

        if (response.status === 200) {
          AlertSuccess('Success', 'Signup completed successfully!');
          await AllSignupremoveStorage('all');
          await login(response.data);
          navigate('SignupStep6');
        } else {
          AlertError('Error', response.data.message || 'Something went wrong');
        }
      } catch (error) {
        console.error('Error in RegisterProcess:', error);

        // Handle API validation errors
        if (error.response?.data?.errors) {
          const apiErrorsData = error.response.data.errors;
          // List of form fields that exist in the UI
          const formFields = [
            'user_name',
            'mobile_no',
            'email',
            'password',
            'confirmPassword',
            'register_no',
          ];

          const nonFormErrors = [];

          // Set field errors for each validation error from API
          Object.keys(apiErrorsData).forEach(fieldName => {
            const errorMessages = apiErrorsData[fieldName];
            if (Array.isArray(errorMessages) && errorMessages.length > 0) {
              // Check if field exists in the form
              if (formFields.includes(fieldName)) {
                setFieldError(fieldName, errorMessages[0]);
                // Mark field as touched so error displays
                if (setFieldTouched) {
                  setFieldTouched(fieldName, true);
                }
              } else {
                // Collect errors for fields not in the UI
                nonFormErrors.push(...errorMessages);
              }
            }
          });

          // Set non-form field errors to display on screen
          if (nonFormErrors.length > 0) {
            setApiErrors(nonFormErrors);
          } else {
            setApiErrors([]);
          }

          // Show general error message if available
          const errorMessage =
            error.response.data.message ||
            'Validation failed. Please check the form.';
          AlertError('Validation Error', errorMessage);
        } else {
          setApiErrors([]);
          AlertError(
            'Error',
            error.message || 'An error occurred during registration.',
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [formData, setLoading, navigate, login],
  );

  const onSubmit = useCallback(
    async (values, {setFieldError, setFieldTouched}) => {
      // Clear previous API errors when submitting
      setApiErrors([]);
      setLoading(true);
      try {
        // Update formData with account information
        updateFormData({
          accountInfo: values,
        });

        const totalAmountInPaise = Math.round(totalPaymentAmount * 100);

        if (totalAmountInPaise <= 0) {
          const paymentData = {
            razorpay_payment_id: '',
            totalAmountInPaise: totalAmountInPaise,
          };
          await RegisterProcess(
            paymentData,
            values,
            setFieldError,
            setFieldTouched,
          );
          return;
        }

        let orderId;
        try {
          const orderResponse = await createRazorpayOrder(
            totalAmountInPaise,
            'INR',
          );
          orderId = orderResponse.data.order_id;
        } catch (orderError) {
          console.error('Failed to create order:', orderError);
          AlertError('Error', 'Failed to create payment order');
          setLoading(false);
          return;
        }

        const options = await getRazorpayOptions({
          amount: totalAmountInPaise,
          orderId,
          name: values.user_name,
          email: values.email,
          contact: values.mobile_no,
        });

        RazorpayCheckout.open(options)
          .then(async data => {
            const isVerified = await verifyPaymentSignature({
              razorpay_payment_id: data.razorpay_payment_id,
              razorpay_order_id: data.razorpay_order_id,
              razorpay_signature: data.razorpay_signature,
            });

            if (isVerified === true) {
              const paymentData = {
                razorpay_payment_id: data.razorpay_payment_id,
                totalAmountInPaise: totalAmountInPaise,
              };
              await RegisterProcess(
                paymentData,
                values,
                setFieldError,
                setFieldTouched,
              );
            } else {
              Alert.alert(
                'Payment Verification Failed',
                'We could not verify your payment. Please contact support.',
                [{text: 'OK'}],
              );
            }
          })
          .catch(error => {
            console.error('Payment error:', error);
            Alert.alert(
              'Payment Failed',
              'Your payment was not successful. Please try again.',
              [{text: 'OK'}],
            );
          })
          .finally(() => {
            setLoading(false);
          });
      } catch (error) {
        console.error('Error in payment process:', error);
        Alert.alert('Error', 'Something went wrong. Please try again.');
        setLoading(false);
      }
    },
    [totalPaymentAmount, updateFormData, RegisterProcess, setLoading],
  );

  const initialValues = useMemo(
    () => ({
      user_name:
        formData.accountInfo?.user_name || formData.basicInfo?.name || '',
      mobile_no: formData.accountInfo?.mobile_no || SignUpNo || '',
      password: formData.accountInfo?.password || '',
      confirmPassword: formData.accountInfo?.confirmPassword || '',
      email: formData.accountInfo?.email || '',
      register_no: formData.accountInfo?.register_no || '',
    }),
    [formData.accountInfo, formData.basicInfo, SignUpNo],
  );

  return (
    <Container style={styles.container}>
      <Text center size={24} bold marginTop={scale(10)}>
        {labels.nameLabel}
      </Text>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          enableReinitialize
          onSubmit={onSubmit}>
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            values,
            errors,
            touched,
            setFieldError,
            setFieldTouched,
          }) => (
            <>
              <FloatingInputApp
                placeholder="Name"
                marginTop={20}
                value={values.user_name}
                onChangeText={handleChange('user_name')}
                onBlur={handleBlur('user_name')}
                errorMessage={touched.user_name && errors.user_name}
              />

              <FloatingInputApp
                placeholder="Mobile No"
                marginTop={16}
                value={values.mobile_no}
                onChangeText={handleChange('mobile_no')}
                onBlur={handleBlur('mobile_no')}
                keyboardType="number-pad"
                errorMessage={touched.mobile_no && errors.mobile_no}
              />

              <FloatingInputApp
                placeholder="Email"
                marginTop={16}
                value={values.email}
                onChangeText={handleChange('email')}
                onBlur={handleBlur('email')}
                keyboardType="email-address"
                autoCapitalize="none"
                errorMessage={touched.email && errors.email}
              />

              <FloatingInputApp
                placeholder="Password"
                marginTop={16}
                value={values.password}
                onChangeText={handleChange('password')}
                onBlur={handleBlur('password')}
                secureTextEntry={!visiblePassword}
                icon={
                  <Image
                    source={require('images/ic_eye_on.png')}
                    style={styles.icon}
                  />
                }
                isShowIcon
                iconPress={onShowHidePassword}
                errorMessage={touched.password && errors.password}
              />

              <FloatingInputApp
                placeholder="Confirm Password"
                marginTop={16}
                value={values.confirmPassword}
                onChangeText={handleChange('confirmPassword')}
                onBlur={handleBlur('confirmPassword')}
                secureTextEntry={!visiblePassword2}
                icon={
                  <Image
                    source={require('images/ic_eye_on.png')}
                    style={styles.icon}
                  />
                }
                isShowIcon
                iconPress={onShowHidePassword2}
                errorMessage={touched.confirmPassword && errors.confirmPassword}
              />

              {(softwareType === 1 || softwareType === 6) && (
                <FloatingInputApp
                  placeholder="Reg. No"
                  marginTop={16}
                  value={values.register_no}
                  onChangeText={handleChange('register_no')}
                  onBlur={handleBlur('register_no')}
                  errorMessage={touched.register_no && errors.register_no}
                />
              )}

              {/* Payment Summary */}
              {totalPaymentAmount > 0 && (
                <View style={styles.paymentSummary}>
                  <Text style={styles.summaryTitle}>Payment Summary</Text>
                  <View style={styles.summaryRow}>
                    <Text>Plan Amount:</Text>
                    <Text>₹{formData.finalPrice || 0}</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text>Addons:</Text>
                    <Text>
                      ₹
                      {(
                        totalPaymentAmount - (formData.finalPrice || 0)
                      ).toFixed(2)}
                    </Text>
                  </View>
                  <View style={[styles.summaryRow, styles.totalRow]}>
                    <Text style={styles.totalText}>Total Amount:</Text>
                    <Text style={styles.totalText}>
                      ₹{totalPaymentAmount.toFixed(2)}
                    </Text>
                  </View>
                </View>
              )}

              {/* Display API errors for fields not in the UI */}
              {apiErrors.length > 0 && (
                <View style={styles.apiErrorContainer}>
                  {apiErrors.map((errorMsg, index) => (
                    <Text key={index} style={styles.apiErrorText}>
                      {errorMsg}
                    </Text>
                  ))}
                </View>
              )}

              <ButtonLinear
                white
                title={totalPaymentAmount > 0 ? 'Continue & Pay' : 'Continue'}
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
  icon: {
    width: 24,
    height: 24,
  },
  paymentSummary: {
    backgroundColor: Colors.White,
    padding: 16,
    marginTop: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.GrayLight,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: Colors.TextPrimary,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.GrayLight,
    paddingTop: 8,
    marginTop: 8,
  },
  totalText: {
    fontWeight: 'bold',
    fontSize: 16,
    color: Colors.LogoColor,
  },
  apiErrorContainer: {
    backgroundColor: '#FFEBEE',
    padding: 12,
    marginTop: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F44336',
  },
  apiErrorText: {
    color: '#C62828',
    fontSize: 14,
    marginBottom: 4,
  },
});

export default SignupStep5;
