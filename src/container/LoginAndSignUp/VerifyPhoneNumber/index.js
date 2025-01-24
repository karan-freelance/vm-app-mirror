import React, { memo, useState, useCallback } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import Text from '@components/Text';
import Theme from '@style/Theme';
import { Colors, Routes } from '@configs';
import HeaderButton from '@components/HeaderButton';
import scale from '@utils/scale';
import InputCodeOtp from '@components/VerifyPhoneNumber/InputCodeOtp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import { useNavigation } from '@react-navigation/native';
import Layout from '@components/Layout/Layout';
import Container from '@components/Layout/Container';


const VerifyPhoneNumber = memo((props) => {
  const [code, setCode] = useState('');
  const { navigate } = useNavigation();
  const onSendAgain = useCallback(() => {}, []);
  const onVerify = useCallback(() => {
    navigate(Routes.SignUpSuccessful);
  }, [navigate]);

  return (
    <Container style={styles.container}>
      <HeaderButton />
      <Text size={24} lineHeight={28} bold marginTop={scale(40)}>
        Verification
      </Text>
      <Text size={13} lineHeight={22} marginTop={16}>
        Please check you message for a six-digit security code and enter it
        below.
      </Text>
      <InputCodeOtp autoFocus style={styles.enterCode} {...{ code, setCode }} />
      <Text size={13} lineHeight={22} center color={Colors.DarkJungleGreen}>
        Didn'nt get a code?{' '}
        <Text
          blueLight
          size={13}
          lineHeight={22}
          color={Colors.BlueCrayola}
          onPress={onSendAgain}
        >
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
