'use client';

import {
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {View, StyleSheet, ScrollView, Image, Alert} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import HeaderButton from '@components/HeaderButton';
import Theme from '@style/Theme';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import {useNavigation} from '@react-navigation/native';
import Container from '@components/Layout/Container';
import {Routes} from '@configs';
import {useLoading} from '@context/LoadingContext';
import {
  AllSignupremoveStorage,
  getStorageData,
  saveStorageData,
} from '@configs/authToken';
import FloatingInputApp from '@components/FloatingInputApp';
import Colors from '@configs/Colors';
import RazorpayCheckout from 'react-native-razorpay';
import {
  calculateTotalPaymentAmount,
  getRazorpayOptions,
  createRazorpayOrder,
  verifyPaymentSignature,
} from '@services/razorpay';
import api from '@configs/api';
import {AlertError, AlertSuccess} from '@configs/alert';
import {AuthContext} from '@context/AuthContext';

// Validation Schema
const validationSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  password: Yup.string().required('Password is required'),
  confirmPassword: Yup.string()
    .required('Confirm Password is required')
    .oneOf([Yup.ref('password'), null], 'Confirm Password must match'),
  mobile_no: Yup.string()
    .required('Mobile No is required')
    .matches(/^\d{10}$/, 'Mobile No must be 10 digits'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  // register_no: Yup.string().required('Reg. No is required'),
});

const SignupStep2 = memo(() => {
  const {setLoading, loading} = useLoading();
  const {navigate} = useNavigation();
  const {login} = useContext(AuthContext);
  const [SoftwareType, setSoftwareType] = useState(1);
  const [totalPaymentAmount, setTotalPaymentAmount] = useState(0);

  useEffect(() => {
    const software_type = async () => {
      const software_type = await getStorageData('software_type');
      setSoftwareType(Number.parseInt(software_type) || 1);
    };
    software_type();
  }, []);

  useEffect(() => {
    fetchPaymentDetails();
  }, []);

  const initialValues = {
    name: '',
    mobile_no: '',
    password: '',
    confirmPassword: '',
    email: '',
    register_no: '',
    // is_doctor: true,
  };

  const labels = useMemo(() => {
    // Default labels
    const defaultLabels = {
      nameLabel: 'Owner / Doctor Details',
    };

    // Return appropriate labels based on SoftwareType
    switch (SoftwareType) {
      case 1:
        return {
          nameLabel: 'Owner / Doctor Details',
        };
      case 2:
        return {
          nameLabel: 'Hospital / Primary Doctor Details',
        };
      case 3:
        return {
          nameLabel: 'Hospital / Primary Doctor Details',
        };
      case 4:
        return {
          nameLabel: 'Admin / Principal Details',
        };
      case 5:
        return {
          nameLabel: 'Admin / Owner Details',
        };
      case 6:
        return {
          nameLabel: 'Therapist / Doctor Details',
        };
      default:
        return defaultLabels;
    }
  }, [SoftwareType]);

  const onSubmit = async values => {
    setLoading(true);
    try {
      const dataArray = [];
      Object.entries(values).forEach(([key, value]) => {
        dataArray.push([key, value]);
      });
      await saveStorageData('step2_data', dataArray);

      const totalAmountInPaise = await calculateTotalPaymentAmount();
      console.log('totalAmountInPaise', totalAmountInPaise);
      if (totalAmountInPaise <= 0) {
        const rdata = {
          razorpay_payment_id: '',
          totalAmountInPaise: totalAmountInPaise,
        };
        RegisterProcess(rdata);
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
      }
      const options = await getRazorpayOptions({
        amount: totalAmountInPaise,
        orderId,
        name: values.name,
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
            const rdata = {
              razorpay_payment_id: data.razorpay_payment_id,
              totalAmountInPaise: totalAmountInPaise,
            };
            RegisterProcess(rdata);
          } else {
            Alert.alert(
              'Payment Verification Failed',
              'We could not verify your payment. Please contact support.',
              [{text: 'OK'}],
            );
          }
        })
        .catch(error => {
          // Handle failure
          // console.error('Payment error:', error.description);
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
  };

  const RegisterProcess = async data => {
    try {
      setLoading(true);
      const formData = new FormData();

      const auth_id = await getStorageData('authid');
      const step1_data = await getStorageData('step1_data');
      const step2_data = await getStorageData('step2_data');
      const software_type = await getStorageData('software_type_id');
      const plan_id = await getStorageData('plan_id');
      const isYearly = await getStorageData('isYearly');
      const cartItems = await getStorageData('cartItems');
      const selectedFeatures = await getStorageData('selectedFeatures');
      formData.append('payment_id', data.razorpay_payment_id);
      formData.append('auth_id', auth_id);
      formData.append('software_type', software_type);
      formData.append('is_yearly', isYearly);
      formData.append('step1_data', JSON.stringify(step1_data));
      formData.append('step2_data', JSON.stringify(step2_data));
      formData.append('addon_items', JSON.stringify(cartItems));
      formData.append('plan_id', plan_id);
      formData.append('amount', data.totalAmountInPaise / 100);
      formData.append('CustomFeatures', JSON.stringify(selectedFeatures));
      const logo_file = await getStorageData('logo_file');
      if (logo_file?.uri) {
        formData.append('logo_file', {
          uri: logo_file.uri,
          type: logo_file.type,
          name: logo_file.name,
        });
      }
      // console.log('formData', formData);
      const response = await api.post('signup/final', formData);
      if (response.status === 200) {
        AlertSuccess('Success', 'Signup successfully');
        await AllSignupremoveStorage('all');
        await login(response.data);
        // navigate(Routes.SignUpSuccessful);
        navigate(Routes.SignupStep3);
      } else {
        AlertError('Error', response.data.message || 'Something went wrong');
      }
    } catch (error) {
      console.error('Error in RegisterProcess:', error);
      AlertError('Error', 'An error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentDetails = async () => {
    try {
      const cartItems = (await getStorageData('cartItems')) || [];
      const finalPrice = (await getStorageData('finalPrice')) || 0;
      const isYearly = (await getStorageData('isYearly')) || false;

      const addonTotal = cartItems.reduce(
        (acc, item) =>
          acc +
          (Number(
            isYearly ? item.addons.yearly_price : item.addons.monthly_price,
          ) || 0) *
            (item.qty || 0),
        0,
      );

      const totalAmount = Number(addonTotal) + Number(finalPrice);
      setTotalPaymentAmount(totalAmount);
    } catch (error) {
      console.error('Error fetching payment details:', error);
    }
  };

  const [visiblePassword, setVisiblePassword] = useState(false);
  const [visiblePassword2, setVisiblePassword2] = useState(false);

  const onShowHidePassword = useCallback(() => {
    setVisiblePassword(prev => !prev);
  }, []);

  const onShowHidePassword2 = useCallback(() => {
    setVisiblePassword2(prev => !prev);
  }, []);

  return (
    <Container style={styles.container}>
      <HeaderButton
        route={Routes.SignupBasicInformation}
        headertitle={labels.nameLabel}
      />
      <ScrollView showsVerticalScrollIndicator={false}>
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
            useEffect(() => {
              const fetchUserData = async () => {
                try {
                  const legalName = await getStorageData('legal_name');

                  const mobileNo = await getStorageData('signup_mobile_no');
                  if (legalName) {
                    setFieldValue('name', legalName);
                  }

                  if (mobileNo && typeof mobileNo === 'number') {
                    setFieldValue('mobile_no', mobileNo.toString());
                  }
                } catch (error) {}
              };

              fetchUserData();
            }, [setFieldValue]);

            return (
              <>
                {/* <Text size={13} lineHeight={16} bold marginTop={32}>
                        Step 2 of 3
                    </Text>
                    <Text size={24} lineHeight={28} bold marginTop={16}>
                        {labels.nameLabel}
                    </Text> */}
                {/* <View style={[Theme.flexDirection, {marginTop: 20}]}>
                        <CheckBox isCheck={values.is_doctor} onPress={()=> setFieldValue('is_doctor',
                            !values.is_doctor)}
                            />
                            <TouchableOpacity onPress={()=> setFieldValue('is_doctor', !values.is_doctor)}>
                                <Text marginLeft={10} lineHeight={22}>
                                    Owner is Doctor
                                </Text>
                            </TouchableOpacity>
                    </View> */}
                <FloatingInputApp
                  placeholder={'Name'}
                  marginTop={20}
                  value={values.name}
                  onChangeText={handleChange('name')}
                  onBlur={handleBlur('name')}
                  errorMessage={touched.name && errors.name}
                />
                <FloatingInputApp
                  placeholder={'Mobile No'}
                  marginTop={16}
                  value={values.mobile_no}
                  onChangeText={handleChange('mobile_no')}
                  onBlur={handleBlur('mobile_no')}
                  keyboardType="number-pad"
                  errorMessage={touched.mobile_no && errors.mobile_no}
                />
                <FloatingInputApp
                  placeholder={'Email'}
                  marginTop={16}
                  value={values.email}
                  onChangeText={handleChange('email')}
                  onBlur={handleBlur('email')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  errorMessage={touched.email && errors.email}
                />
                <FloatingInputApp
                  placeholder={'Password'}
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
                  placeholder={'Confirm Password'}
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
                  errorMessage={
                    touched.confirmPassword && errors.confirmPassword
                  }
                />
                {SoftwareType === 1 ||
                  (SoftwareType === 6 && (
                    <>
                      <FloatingInputApp
                        placeholder={'Reg. No'}
                        marginTop={38}
                        value={values.register_no}
                        onChangeText={handleChange('register_no')}
                        onBlur={handleBlur('register_no')}
                        errorMessage={touched.register_no && errors.register_no}
                      />
                    </>
                  ))}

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
            );
          }}
        </Formik>
      </ScrollView>
    </Container>
  );
});

export default SignupStep2;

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
    marginTop: 30,
    padding: 15,
    borderWidth: 1,
    borderColor: Colors.GrayLight,
    borderRadius: 8,
    backgroundColor: Colors.White,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
});
