import React, {memo, useCallback} from 'react';
import {View, StyleSheet, Image} from 'react-native';
import Theme from '@style/Theme';
import LinearColors from '@components/LinearColors';
import {Colors, Constants, Routes} from '@configs';
import ButtonText from '@components/Buttons/ButtonText';
import {getBottomSpace} from 'react-native-iphone-x-helper';
import {useNavigation} from '@react-navigation/native';

const OnBoarding = memo(() => {
  const {navigate} = useNavigation();

  const onLogin = useCallback(() => {
    navigate(Routes.Login);
  }, [navigate]);

  const onSignUp = useCallback(() => {
    navigate(Routes.SignUp);
  }, [navigate]);

  return (
    <View style={styles.container}>
      {/* <LinearColors
        style={StyleSheet.absoluteFillObject}
        colors={[Colors.LogoColorLightShade, Colors.LogoColor]}
        vertical={true}> */}
      {/* Logo Image */}
      <Image
        source={require('images/logo.png')}
        style={styles.logo}
        resizeMode="contain"
      />

      <ButtonText
        borderColor={Colors.LogoColor}
        title={'Log in'}
        style={styles.loginButton}
        LogoColor
        textProps={{bold: true}}
        onPress={onLogin}
      />
      <ButtonText
        borderColor={Colors.LogoColor}
        title={'Sign Up'}
        style={styles.signUpButton}
        textProps={{bold: true}}
        onPress={onSignUp}
        LogoColor
      />
      {/* </LinearColors> */}
    </View>
  );
});

export default OnBoarding;

const styles = StyleSheet.create({
  container: {
    ...Theme.container,
  },
  logo: {
    width: Constants.width * 0.6,
    height: Constants.height * 0.2,
    alignSelf: 'center',
    marginTop: (Constants.height - Constants.height * 0.2) / 2 - 110,
  },
  loginButton: {
    width: (Constants.width - 88) / 2,
    height: 50,
    position: 'absolute',
    bottom: (Constants.height / 812) * 80 + getBottomSpace(),
    left: 32,
  },
  signUpButton: {
    width: (Constants.width - 88) / 2,
    height: 50,
    position: 'absolute',
    bottom: (Constants.height / 812) * 80 + getBottomSpace(),
    right: 32,
    // backgroundColor: Colors.White,
  },
});
