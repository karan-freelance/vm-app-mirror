import React, {memo, useState, useCallback} from 'react';
import {View, StyleSheet, Image, ActivityIndicator} from 'react-native';
import Text from '@components/Text';
import Theme from '@style/Theme';
import {Colors, Routes} from '@configs';
import HeaderButton from '@components/HeaderButton';
import scale from '@utils/scale';
import InputCodeOtp from '@components/VerifyPhoneNumber/InputCodeOtp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import {useNavigation} from '@react-navigation/native';
import Layout from '@components/Layout/Layout';
import Container from '@components/Layout/Container';
import api from '@configs/api';
import {
  getStorageData,
  removeStorageData,
  saveStorageData,
} from '@configs/authToken';
import {AlertSuccess} from '@configs/alert';
import {useLoading} from '@context/LoadingContext';

const VerifyPhoneNumber = memo(props => {
  const [code, setCode] = useState('');
  const {setLoading, loading} = useLoading();
  const {navigate} = useNavigation();
  const onSendAgain = useCallback(async () => {
    setLoading(true);

    setTimeout(async () => {
      /* Uncomment below lines for actual API call
    const authid = await getStorageData('authid');
    try {
      const res = await api.post('signup/resendOtp', {auth_id: authid});
      if (res.status === 200) {
        AlertSuccess('Success', 'A new OTP has been sent to your phone.');
      } else {
        AlertError('Error', res.data.message);
      }
    } catch (error) {
      AlertError('Error', 'Failed to resend OTP. Please try again.');
    } 
    */

      setLoading(false);
      AlertSuccess('Success', 'A new OTP has been sent to your phone.');
    }, 2000); // 2-second delay
  }, [setLoading]);

  const onVerify = useCallback(async () => {
    setLoading(true);
    const authid = await getStorageData('authid');
    try {
      const res = await api.post('signup/verifyOtp', {
        otp: code,
        auth_id: authid,
      });
      if (res.status === 200) {
        // AlertSuccess(res.data.message);
        // await saveStorageData('signUpStep', Routes.SoftwareSelectionScreen);
        navigate(Routes.SoftwareSelectionScreen);
      } else {
        AlertError('Error ', res.data.message);
      }
    } catch (error) {
      AlertError('Error', 'Please try again.');
    } finally {
      setLoading(false);
    }
    //
  }, [code, navigate]);

  return (
    <Container style={styles.container}>
      <HeaderButton route={Routes.SignUp} />
      <Text size={24} lineHeight={28} bold marginTop={scale(40)}>
        Verification
      </Text>
      <Text size={13} lineHeight={22} marginTop={16}>
        Please check your message for a six-digit security code and enter it
        below.
      </Text>
      <InputCodeOtp autoFocus style={styles.enterCode} {...{code, setCode}} />
      <Text size={13} lineHeight={22} center color={Colors.DarkJungleGreen}>
        Didn't get a code?{' '}
        <Text
          blueLight
          size={13}
          lineHeight={22}
          color={Colors.BlueCrayola}
          onPress={onSendAgain}>
          Send again
        </Text>
      </Text>
      <ButtonLinear
        white
        title={'Verify'}
        style={styles.buttonLinear}
        children={
          <Image
            source={require('images/ic_next.png')}
            style={styles.buttonChildren}
          />
        }
        onPress={onVerify}
      />
    </Container>
  );
});

export default VerifyPhoneNumber;

const styles = StyleSheet.create({
  container: {
    ...Theme.container,
  },
  enterCode: {
    marginTop: scale(56),
    marginBottom: 32,
  },
  buttonChildren: {
    ...Theme.icons,
    marginLeft: 8,
  },
  buttonLinear: {
    marginTop: 32,
  },
});
