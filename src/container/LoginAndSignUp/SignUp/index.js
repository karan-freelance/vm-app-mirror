// src/components/SignUp.js
import React, { memo, useState, useCallback, useEffect } from 'react';
import { View, StyleSheet, Modal } from 'react-native';
import * as Animatable from 'react-native-animatable';
import Theme from '@style/Theme';
import scale from '@utils/scale';
import validationEmail from '@utils/validation/email';
import { phonesAreaCodes } from '@configs/Data';
import SignUpUi from './UI/SignUpUi';
import { useNavigation } from '@react-navigation/native';
import { Routes } from '@configs';
import ModalSlideBottom from '@components/ModalSlideBottom';
import ModalChangePhoneCode from '@components/SignUp/ModalChangePhoneCode';
import useModalAnimation from '@hooks/useModalAnimation';

const SignUp = memo(() => {
  const [email, setEmail] = useState('dainitpatel@gmail.com');
  const [phoneNumber, setPhoneNumber] = useState('419-319-9837');
  const [password, setPassword] = useState('12345678');
  const [visiblePassword, setVisiblePassword] = useState(false);
  const [isValidEmail, setIsValidEmail] = useState(false);
  const [codeArea, setCodeArea] = useState(phonesAreaCodes[0]);
  
  const { visible, open, close } = useModalAnimation();
  const { navigate } = useNavigation();

  const onShowHidePassword = useCallback(() => {
    setVisiblePassword((prev) => !prev);
  }, []);

  const onSignUp = useCallback(() => {
    navigate(Routes.MainTab);
  }, [navigate]);

  const onGoToLogin = useCallback(() => {
    navigate(Routes.Login);
  }, [navigate]);

  const onChangeCode = useCallback((item) => {
    setCodeArea(item);
    close();
  }, [close]);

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
      />
      <Modal
        visible={visible}
        onRequestClose={close}
        transparent
        animationType="none"
      >
        <Animatable.View
          animation={visible ? 'slideInUp' : 'slideOutDown'}
          duration={500}
          style={styles.modalContent}
        >
          <ModalSlideBottom onClose={close}>
            <ModalChangePhoneCode onChangeCode={onChangeCode} />
          </ModalSlideBottom>
        </Animatable.View>
      </Modal>
    </View>
  );
});

export default SignUp;

const styles = StyleSheet.create({
  container: { flex: 1 },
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
