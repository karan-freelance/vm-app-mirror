// src/components/SignUp.js
import React, {memo, useState, useCallback, useEffect} from 'react';
import {View, StyleSheet, Modal} from 'react-native';
import * as Animatable from 'react-native-animatable';
import Theme from '@style/Theme';
import scale from '@utils/scale';
import validationEmail from '@utils/validation/email';
import {phonesAreaCodes} from '@configs/Data';
import SignUpUi from './UI/SignUpUi';
import {useNavigation} from '@react-navigation/native';
import {Routes} from '@configs';
import ModalSlideBottom from '@components/ModalSlideBottom';
import ModalChangePhoneCode from '@components/SignUp/ModalChangePhoneCode';
import useModalAnimation from '@hooks/useModalAnimation';
import api from '@configs/api';
import {AlertError, AlertSuccess} from '@configs/alert';
import {saveStorageData} from '@configs/authToken';
import {useLoading} from '@context/LoadingContext';

const SignUp = memo(() => {
  const [email, setEmail] = useState('dainitpatel@gmail.com');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('12345678');
  const [visiblePassword, setVisiblePassword] = useState(false);
  const [isValidEmail, setIsValidEmail] = useState(false);
  const [codeArea, setCodeArea] = useState(phonesAreaCodes[0]);
  // const [loading, setLoading] = useState(false);
  const {visible, open, close} = useModalAnimation();
  const {navigate} = useNavigation();
  const {setLoading, loading} = useLoading();

  const onShowHidePassword = useCallback(() => {
    setVisiblePassword(prev => !prev);
  }, []);

  const onSignUp = useCallback(async () => {
    if (!phoneNumber) {
      return AlertError('Error', 'Please enter phone number');
    }
    setLoading(true);
    try {
      const res = await api.post('signup/Otp', {mobile_no: phoneNumber});
      if (res.status === 200) {
        // AlertSuccess(res.data.message);
        await saveStorageData('signup_mobile_no', phoneNumber);
        await saveStorageData('authid', res.data.auth_id);
        navigate(Routes.VerifyPhoneNumber);
      } else {
        AlertError('Error ', res.data.message);
        // console.log('Error:', res);
      }
    } catch (error) {
      // console.log(error.message);
      AlertError(
        'Error',
        error.response?.data?.message ||
          'Something went wrong. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, [phoneNumber, navigate]);

  const onGoToLogin = useCallback(() => {
    navigate(Routes.Login);
  }, [navigate]);

  const onChangeCode = useCallback(
    item => {
      setCodeArea(item);
      close();
    },
    [close],
  );

  useEffect(() => {
    setIsValidEmail(validationEmail(email));
  }, [email]);

  return (
    <View style={styles.container}>
      <SignUpUi
        {...{
          email,
          setEmail,
          isValidEmail,
          codeArea,
          phoneNumber,
          setPhoneNumber,
          password,
          setPassword,
          visiblePassword,
          onShowHidePassword,
          onSignUp,
          onGoToLogin,
        }}
        openModalChange={open}
        loading={loading}
      />
    </View>
  );
});

export default SignUp;

const styles = StyleSheet.create({
  container: {flex: 1},
  modalContent: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  password: {
    marginTop: 24,
  },
  phoneNumber: {
    marginLeft: 8,
    flex: 1,
  },
  emailInput: {
    marginTop: scale(34),
  },
  bottom: {
    ...Theme.flexOne,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  flag: {
    width: 32,
    height: 20,
  },
  changePhoneCode: {
    position: 'absolute',
    right: 16,
    alignSelf: 'center',
  },
  phoneView: {
    ...Theme.flexRow,
    marginTop: 4,
  },
});
