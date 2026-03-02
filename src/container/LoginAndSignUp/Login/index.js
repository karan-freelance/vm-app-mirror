import React, {memo, useState, useCallback, useEffect, useContext} from 'react';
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
import {Formik} from 'formik';
import Text from '@components/Text';
import {getStatusBarHeight, getBottomSpace} from 'react-native-iphone-x-helper';
import scale from '@utils/scale';
import {Colors, Routes} from '@configs';
import InputApp from '@components/InputApp';
import Theme from '@style/Theme';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import {useNavigation} from '@react-navigation/native';
import validationEmail from '@utils/validation/email';
import Container from '@components/Layout/Container';
import {useTheme} from '@configs/Theme';
import {AuthContext} from '../../../context/AuthContext';
import api from '../../../configs/api';
import RNRestart from 'react-native-restart';
import FloatingInputApp from '@components/FloatingInputApp';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import {FEATURES} from '@configs/featureFlags';

const Login = memo(props => {
  const {theme} = useTheme();
  const {login} = useContext(AuthContext);
  const {navigate} = useNavigation();
  const [visiblePassword, setVisiblePassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    // Configure Google Sign-In
    GoogleSignin.configure({
      webClientId:
        '1081141232818-ipto8idmdhhe1fuik184r7sepkft5jc2.apps.googleusercontent.com', // From Firebase Console
      offlineAccess: true,
    });
  }, []);

  const onShowHidePassword = useCallback(() => {
    setVisiblePassword(prev => !prev);
  }, []);

  const onSignUp = useCallback(() => {
    navigate(Routes.SignUp);
  }, [navigate]);

  const onForgotPassword = useCallback(() => {
    navigate(Routes.ForgetPassword);
  }, [navigate]);

  const handleLoginSubmit = async (values, {setSubmitting}) => {
    setLoading(true);
    try {
      const userData = {
        identifier: values.email,
        password: values.password,
      };

      const response = await api.post('login', userData);

      if (response.status === 200 && response.data) {
        await login(response.data);
        RNRestart.Restart();
      } else {
        Alert.alert('Error', 'Invalid credentials. Please try again.');
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert(
        'Error',
        error?.response?.data?.message ||
          'Invalid credentials. Please try again.',
      );
    } finally {
      setLoading(false);
      setSubmitting(false);
    }
  };

  const onGoogleSignIn = useCallback(async () => {
    setGoogleLoading(true);
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();

      // Send Google token to your backend
      const response = await api.post('login/google', {
        idToken: userInfo.data.idToken,
        user: userInfo.data.user,
      });

      const userData = response.data;
      if (response.status === 200) {
        await login(userData);
        RNRestart.Restart();
      }
    } catch (error) {
      console.error('Google Sign-In error:', error);

      // Sign out from Google to allow account selection next time
      try {
        await GoogleSignin.signOut();
      } catch (signOutError) {
        console.error('Sign out error:', signOutError);
      }

      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        Alert.alert('Cancelled', 'Google Sign-In was cancelled');
      } else if (error.code === statusCodes.IN_PROGRESS) {
        Alert.alert('In Progress', 'Sign-In is already in progress');
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert('Error', 'Play Services not available or outdated');
      } else if (
        error?.response?.status === 404 ||
        error?.response?.status === 401
      ) {
        // Backend error - user not registered
        Alert.alert(
          'Account Not Found',
          error?.response?.data?.message ||
            'This account is not registered. Please sign up first.',
        );
      } else {
        Alert.alert(
          'Error',
          error?.response?.data?.message || 'Failed to sign in with Google',
        );
      }
    } finally {
      setGoogleLoading(false);
    }
  }, [login]);

  return (
    <Container style={styles.container}>
      <Formik
        initialValues={{email: '', password: ''}}
        onSubmit={handleLoginSubmit}
        validate={values => {
          const errors = {};
          if (!values.email) {
            errors.email = 'Email is required';
          }
          if (!values.password) {
            errors.password = 'Password is required';
          }
          return errors;
        }}>
        {({
          values,
          handleChange,
          handleSubmit,
          errors,
          touched,
          isSubmitting,
        }) => (
          <KeyboardAvoidingView
            style={{flex: 1}}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}>
            <ScrollView
              contentContainerStyle={{flexGrow: 1}}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}>
              <View style={styles.logoApp}>
                <Image
                  source={require('images/logo.png')}
                  style={styles.logo}
                />
              </View>
              <View style={styles.inputLogin}>
                <FloatingInputApp
                  backgroundColor={theme.backgroundItem}
                  placeholder={'Mobile / Email'}
                  value={values.email}
                  onChangeText={handleChange('email')}
                  icon={
                    <Image
                      source={require('images/ic_accept.png')}
                      style={styles.icon}
                    />
                  }
                />
                <FloatingInputApp
                  backgroundColor={theme.backgroundItem}
                  placeholder={'Password'}
                  value={values.password}
                  onChangeText={handleChange('password')}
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
                title={
                  loading ? (
                    <ActivityIndicator color={Colors.White} />
                  ) : (
                    'Log In'
                  )
                }
                onPress={() => {
                  if (!values.email || !values.password) {
                    Alert.alert('Error', 'Please fill in all fields.');
                    return;
                  }
                  handleSubmit();
                }}
                styleButton={styles.buttonLogin}
                disabled={loading || isSubmitting}
              />
              <TouchableOpacity
                style={styles.forgot}
                onPress={onForgotPassword}>
                <Text
                  type="H6"
                  color={Colors.GrayBlue}
                  style={styles.textUnderline}>
                  Forget Password?
                </Text>
              </TouchableOpacity>

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text
                  type="H6"
                  color={Colors.GrayBlue}
                  style={styles.dividerText}>
                  OR
                </Text>
                <View style={styles.dividerLine} />
              </View>
              {FEATURES.SHOW_DEV && (
                <TouchableOpacity
                  style={styles.googleButton}
                  onPress={onGoogleSignIn}
                  disabled={googleLoading}>
                  {googleLoading ? (
                    <ActivityIndicator color={Colors.DarkJungleGreen} />
                  ) : (
                    <Image
                      source={require('images/google-symbol.png')}
                      style={styles.googleIcon}
                    />
                  )}
                  <Text type="H6" semiBold color={Colors.DarkJungleGreen}>
                    {googleLoading ? 'Signing in...' : 'Sign in with Google'}
                  </Text>
                </TouchableOpacity>
              )}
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
        )}
      </Formik>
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
    marginBottom:
      Platform.OS === 'ios' ? getBottomSpace() : getBottomSpace() + scale(100),
  },
  textUnderline: {
    textDecorationLine: 'underline',
  },
  buttonLogin: {
    marginTop: 24,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: scale(24),
    marginBottom: scale(16),
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.GrayBlue,
    opacity: 0.3,
  },
  dividerText: {
    marginHorizontal: scale(16),
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.White,
    borderWidth: 1,
    borderColor: Colors.GrayBlue,
    borderRadius: 12,
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    marginTop: scale(8),
    marginBottom: scale(10),
  },
  googleIcon: {
    width: scale(24),
    height: scale(24),
    marginRight: scale(12),
  },
});
