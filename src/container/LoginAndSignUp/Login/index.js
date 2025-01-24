import React, { memo, useState, useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';
import Text from '@components/Text';
import {
  getStatusBarHeight,
  getBottomSpace,
} from 'react-native-iphone-x-helper';
import scale from '@utils/scale';
import { Colors, Routes } from '@configs';
import TextInput from '@components/TextInput';
import InputApp from '@components/InputApp';
import LinearColors from '@components/LinearColors';
import Theme from '@style/Theme';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import { useNavigation } from '@react-navigation/native';
import validationEmail from '@utils/validation/email';
import Container from '@components/Layout/Container';
import { useTheme } from '@configs/Theme';


const Login = memo((props) => {
  const { theme } = useTheme();
  const { navigate } = useNavigation();
  const [email, setEmail] = useState('lehieuds@gmail.com');
  const [password, setPassword] = useState('12345678');
  const [visiblePassword, setVisiblePassword] = useState(false);
  const [isValidEmail, setIsValidEmail] = useState(false);

  const onShowHidePassword = useCallback(() => {
    setVisiblePassword((prev) => !prev);
  }, []);

  const onSignUp = useCallback(() => {
    navigate(Routes.SignUp);
  }, [navigate]);

  const onLogin = useCallback(() => {
    navigate(Routes.MainTab);
  }, []);

  const onForgotPassword = useCallback(() => {
    navigate(Routes.ForgetPassword);
  }, [navigate]);

  useEffect(() => {
    const validation = validationEmail(email);
    setIsValidEmail(validation);
  }, [email]);

  return (
    <Container style={styles.container}>
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}>
        <ScrollView
          contentContainerStyle={{flexGrow: 1}}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.logoApp}>
            <Image source={require('images/logo.png')} style={styles.logo} />
          </View>
          <View style={styles.inputLogin}>
            <InputApp
              backgroundColor={theme.backgroundItem}
              title={'Mobile / Email'}
              value={email}
              onChangeText={setEmail}
              icon={
                <Image
                  source={require('images/ic_accept.png')}
                  style={styles.icon}
                />
              }
            />
            <InputApp
              backgroundColor={theme.backgroundItem}
              title={'Password'}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!visiblePassword}
              marginTop={24}
              icon={
                <Image
                  source={require('images/ic_eye_on.png')}
                  style={styles.icon}
                />
              }
              isShowIcon
              iconPress={onShowHidePassword}
            />
          </View>
          <ButtonLinear
            white
            title={loading ? <ActivityIndicator color={Colors.White} /> : 'Log In'}
            onPress={onLogin}
            styleButton={styles.buttonLogin}
            disabled={loading}
          />
          <TouchableOpacity style={styles.forgot} onPress={onForgotPassword}>
            <Text type="H6" color={Colors.GrayBlue} style={styles.textUnderline}>
              Forget Password?
            </Text>
          </TouchableOpacity>
          <View style={styles.signUp}>
            <Text type="H6" color={Colors.GrayBlue}>
              Don't have an account?{' '}
              <Text
                blueLight
                type="H6"
                color={Colors.BlueCrayola}
                semiBold
                onPress={onSignUp}>
                Sign Up
              </Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Container>
  );
});

export default Login;

const styles = StyleSheet.create({
  container: {
    ...Theme.container,
  },
  logoApp: {
    marginTop: getStatusBarHeight() + scale(46),
    alignSelf: 'center',
    alignItems: 'center',
  },
  logo: {
    marginBottom: 12,
    marginLeft: 12,
  },
  inputLogin: {
    marginTop: scale(60),
  },
  icon: {
    width: 24,
    height: 24,
  },
  forgot: {
    alignSelf: 'center',
    marginTop: 32,
  },
  signUp: {
    alignSelf: 'center',
    flex: 1,
    justifyContent: 'flex-end',
    marginBottom: getBottomSpace(),
  },
  textUnderline: {
    textDecorationLine: 'underline',
  },
  buttonLogin: {
    marginTop: 24,
  },
});
