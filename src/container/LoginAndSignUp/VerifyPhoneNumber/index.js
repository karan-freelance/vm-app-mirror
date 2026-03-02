import React, {memo, useState, useCallback, useRef, useEffect} from 'react';
import {
  StyleSheet,
  Image,
  View,
  KeyboardAvoidingView,
  ScrollView,
  Keyboard,
  TouchableWithoutFeedback,
  Platform,
  SafeAreaView,
  useWindowDimensions,
} from 'react-native';
import {getStatusBarHeight} from 'react-native-iphone-x-helper';
import Text from '@components/Text';
import Theme from '@style/Theme';
import {Colors, Routes} from '@configs';
import scale from '@utils/scale';
import InputCodeOtp from '@components/VerifyPhoneNumber/InputCodeOtp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import {useNavigation} from '@react-navigation/native';
import Container from '@components/Layout/Container';
import api from '@configs/api';
import {getStorageData, saveStorageData} from '@configs/authToken';
import {AlertSuccess, AlertError} from '@configs/alert';
import {useLoading} from '@context/LoadingContext';

const VerifyPhoneNumber = memo(props => {
  const [code, setCode] = useState('');
  const {setLoading, loading} = useLoading();
  const {navigate} = useNavigation();
  const {height, width} = useWindowDimensions();
  const inputRef = useRef(null);
  const scrollRef = useRef(null);
  const otpSectionRef = useRef(null);
  const scrollContentRef = useRef(null);

  // Scroll OTP into view when keyboard opens so it doesn't stay behind the keyboard
  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidShow', e => {
      const keyboardHeight = e.endCoordinates?.height ?? 0;
      if (
        !keyboardHeight ||
        !otpSectionRef.current ||
        !scrollContentRef.current ||
        !scrollRef.current
      )
        return;
      const delay = Platform.OS === 'android' ? 100 : 50;
      setTimeout(() => {
        otpSectionRef.current?.measureLayout(
          scrollContentRef.current,
          (_x, y, _w, otpHeight) => {
            const visibleHeight =
              height - keyboardHeight - getStatusBarHeight() - scale(24);
            const scrollToY = Math.max(
              0,
              y + otpHeight - visibleHeight + scale(40),
            );
            scrollRef.current?.scrollTo({y: scrollToY, animated: true});
          },
          () => {},
        );
      }, delay);
    });
    return () => sub.remove();
  }, [height]);

  // Responsive breakpoints
  const isSmallScreen = height < 700;
  const isVerySmallScreen = height < 600;
  const isTablet = width >= 768;
  const isLandscape = width > height;
  const horizontalPadding = isTablet
    ? Math.min(scale(48), width * 0.12)
    : scale(24);
  const verticalSpacing = isVerySmallScreen
    ? 0.04
    : isSmallScreen
    ? 0.055
    : 0.065;
  const titleMarginTop = height * (isVerySmallScreen ? 0.02 : verticalSpacing);
  const subtitleMarginTop = height * (isVerySmallScreen ? 0.015 : 0.02);
  const codeMarginTop = height * (isVerySmallScreen ? 0.03 : verticalSpacing);
  const resendMarginTop = height * (isVerySmallScreen ? 0.02 : 0.025);
  const buttonMarginTop = height * (isVerySmallScreen ? 0.02 : verticalSpacing);
  const containerMinHeight = height - scale(180);

  const onSendAgain = useCallback(async () => {
    Keyboard.dismiss(); // Dismiss the keyboard
    setLoading(true);
    try {
      const signup_mobile_no = await getStorageData('signup_mobile_no');
      const res = await api.post('signup/Otp', {mobile_no: signup_mobile_no});
      if (res.status === 200) {
        // AlertSuccess(res.data.message);
        await saveStorageData('signup_mobile_no', signup_mobile_no);
        await saveStorageData('authid', res.data.auth_id);
        AlertSuccess('Success', 'A new OTP has been sent to your phone.');
      } else {
        AlertError('Error ', res.data.message);
      }
    } catch (error) {
      AlertError('Error', error.response.data.message);
    } finally {
      setLoading(false);
    }
  }, [setLoading]);

  const onVerify = useCallback(async (otpCode = null) => {
    // Use provided code or current state code
    const codeToVerify = otpCode || code;
    
    // Prevent multiple submissions
    if (loading || !codeToVerify || String(codeToVerify).length !== 6) {
      return;
    }
    
    Keyboard.dismiss(); // Dismiss the keyboard
    setLoading(true);
    const authid = await getStorageData('authid');
    try {
      const res = await api.post('signup/verifyOtp', {
        otp: codeToVerify,
        auth_id: authid,
      });
      if (res.status === 200) {
        navigate(Routes.SignupWizardForm);
      } else {
        AlertError('Error', res.data.message);
        // Reset code on error so user can try again
        setCode('');
      }
    } catch (error) {
      AlertError('Error', error.response?.data?.message || error.message || 'Failed to verify OTP');
      // Reset code on error so user can try again
      setCode('');
    } finally {
      setLoading(false);
    }
  }, [code, loading, navigate, setLoading]);

  const handleInputFocus = () => {
    if (inputRef.current) {
      inputRef.current.focus(); // Focus the input when clicked
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior="padding"
        style={styles.keyboardAvoidingView}
        keyboardVerticalOffset={
          Platform.OS === 'ios' ? getStatusBarHeight() : 0
        }>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={[
              styles.scrollViewContent,
              {
                minHeight: containerMinHeight,
                paddingBottom: scale(24),
                justifyContent:
                  isSmallScreen || isLandscape ? 'flex-start' : 'center',
              },
            ]}
            keyboardShouldPersistTaps="handled"
            scrollEnabled={true}
            nestedScrollEnabled={true}
            showsVerticalScrollIndicator={false}>
            <View
              ref={scrollContentRef}
              style={styles.scrollContentWrapper}
              collapsable={false}>
              <Container
                style={[
                  styles.container,
                  {
                    minHeight: containerMinHeight,
                    paddingHorizontal: horizontalPadding,
                  },
                ]}>
                <Text
                  size={scale(isTablet ? 28 : isVerySmallScreen ? 22 : 24)}
                  lineHeight={scale(
                    isTablet ? 32 : isVerySmallScreen ? 26 : 28,
                  )}
                  bold
                  marginTop={titleMarginTop}>
                  Verification
                </Text>
                <Text
                  size={scale(isVerySmallScreen ? 12 : 13)}
                  lineHeight={scale(isVerySmallScreen ? 18 : 22)}
                  marginTop={subtitleMarginTop}>
                  Please check your message for a six-digit security code and
                  enter it below.
                </Text>

                <View ref={otpSectionRef} collapsable={false}>
                  <TouchableWithoutFeedback onPress={handleInputFocus}>
                    <InputCodeOtp
                      ref={inputRef}
                      autoFocus
                      style={[styles.enterCode, {marginTop: codeMarginTop}]}
                      code={code}
                      setCode={setCode}
                      onAutoSubmit={onVerify}
                    />
                  </TouchableWithoutFeedback>
                </View>

                <Text
                  size={scale(isVerySmallScreen ? 12 : 13)}
                  lineHeight={scale(isVerySmallScreen ? 18 : 22)}
                  center
                  color={Colors.DarkJungleGreen}
                  style={{marginTop: resendMarginTop}}>
                  Didn't get a code?{' '}
                  <Text
                    blueLight
                    size={scale(isVerySmallScreen ? 12 : 13)}
                    lineHeight={scale(isVerySmallScreen ? 18 : 22)}
                    color={Colors.BlueCrayola}
                    onPress={onSendAgain}
                    hitSlop={{
                      top: scale(10),
                      bottom: scale(10),
                      left: scale(10),
                      right: scale(10),
                    }}>
                    Send again
                  </Text>
                </Text>

                <ButtonLinear
                  white
                  title={'Verify'}
                  style={[styles.buttonLinear, {marginTop: buttonMarginTop}]}
                  children={
                    <Image
                      source={require('images/ic_next.png')}
                      style={styles.buttonChildren}
                    />
                  }
                  onPress={onVerify}
                />
              </Container>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
});

export default VerifyPhoneNumber;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'white',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  scrollContentWrapper: {
    flexGrow: 1,
  },
  container: {
    ...Theme.container,
    justifyContent: 'center',
    paddingVertical: scale(16),
  },
  enterCode: {
    marginBottom: scale(10),
  },
  buttonChildren: {
    ...Theme.icons,
    marginLeft: scale(8),
  },
  buttonLinear: {
    marginTop: scale(32),
    marginBottom: scale(20),
  },
});
