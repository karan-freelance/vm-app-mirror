import React, {memo, useCallback} from 'react';
import {View, StyleSheet, Image, Platform} from 'react-native';
import Text from '@components/Text';
import Theme from '@style/Theme';
import {Colors, Routes} from '@configs';
import scale from '@utils/scale';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import {useNavigation} from '@react-navigation/native';
import Layout from '@components/Layout/Layout';
import Container from '@components/Layout/Container';
import RNRestart from 'react-native-restart';

const SignUpSuccessful = memo(props => {
  const {navigate} = useNavigation();
  const onPressFillProfile = useCallback(() => {
    // navigate(Routes.MainTab);
    RNRestart.Restart();
  }, [RNRestart]);

  return (
    <Container style={styles.container}>
      <Image
        source={require('images/img_success_1.png')}
        style={styles.successImage}
      />
      <Text size={20} lineHeight={24} bold>
        Welcome to Vaidyamanager!
      </Text>
      <Text size={15} lineHeight={24} center marginTop={16}>
        Account Setup Successfully. Enjoy your journey with us!
      </Text>
      <ButtonLinear
        white
        title={'Go to Dashboard'}
        onPress={onPressFillProfile}
        style={styles.buttonLinear}
      />
    </Container>
  );
});

export default SignUpSuccessful;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    ...Theme.center,
    paddingHorizontal: 24,
  },
  buttonLinear: {
    paddingHorizontal: Platform.OS === 'ios' ? 0 : 32,
    marginTop: 32,
  },
  successImage: {
    width: scale(160, true),
    height: scale(160, true),
    marginBottom: scale(55, true),
  },
});
