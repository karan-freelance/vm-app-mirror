import React, {useState, useEffect, useCallback, memo} from 'react';
import {View, StyleSheet, TouchableOpacity, Image, Alert} from 'react-native';
import Text from '@components/Text';
import {Colors, Routes} from '@configs';
import {getStatusBarHeight} from 'react-native-iphone-x-helper';
import Theme from '@style/Theme';
import scale from '@utils/scale';
import InputApp from '@components/InputApp';
import validationEmail from '@utils/validation/email';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import {useNavigation} from '@react-navigation/native';
import HeaderButton from '@components/HeaderButton';
import Container from '@components/Layout/Container';
import {useTheme} from '@configs/Theme';
import FloatingInputApp from '@components/FloatingInputApp';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import api from '@configs/api';
import {AlertError, AlertSuccess} from '@configs/alert';

// Steps enum
const STEPS = {
  MOBILE_INPUT: 1,
  OTP_VERIFICATION: 2,
  PASSWORD_RESET: 3,
};

const ForgetPassword = memo(props => {
  const [currentStep, setCurrentStep] = useState(STEPS.MOBILE_INPUT);
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [authId, setAuthId] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isValidMobile, setIsValidMobile] = useState(false);
  const [isValidOtp, setIsValidOtp] = useState(false);
  const [isValidPassword, setIsValidPassword] = useState(false);
  const [passwordsMatch, setPasswordsMatch] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);

  const {theme} = useTheme();
  const {goBack, navigate} = useNavigation();

  // Validate mobile number (basic validation)
  useEffect(() => {
    const mobileRegex = /^[0-9]{10}$/;
    setIsValidMobile(mobileRegex.test(mobile));
  }, [mobile]);

  // Validate OTP
  useEffect(() => {
    setIsValidOtp(otp.length === 6 && /^[0-9]+$/.test(otp));
  }, [otp]);

  // Validate passwords
  useEffect(() => {
    setIsValidPassword(newPassword.length >= 6);
    setPasswordsMatch(
      newPassword === confirmPassword && newPassword.length > 0,
    );
  }, [newPassword, confirmPassword]);

  // OTP Timer countdown
  useEffect(() => {
    let interval = null;
    if (otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer(timer => timer - 1);
      }, 1000);
    } else if (otpTimer === 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [otpTimer]);

  // API call to send OTP
  const sendOtpApi = async mobileNumber => {
    try {
      // console.log('Sending OTP to:', mobileNumber);

      const response = await api.post('reset-password-otp', {
        mobile_no: mobileNumber,
      });

      // console.log('Send OTP Response:', response);

      // Handle different response structures
      if (response?.data) {
        const responseData = response.data;
        // console.log('Send OTP Response Data:', responseData);
        // Check for success status
        if (response.status === 200 || responseData.success === true) {
          // Extract auth_id from response
          if (responseData.data?.id) {
            setAuthId(responseData.data.id);
          }

          return {
            success: true,
            message: responseData.message || 'OTP sent successfully',
            data: responseData,
          };
        } else {
          // Handle API error response
          throw new Error(responseData.message || 'Failed to send OTP');
        }
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Send OTP Error:', error);

      // Handle different error types
      if (error.response) {
        // Server responded with error status
        const errorMessage =
          error.response.data?.message ||
          error.response.data?.error ||
          `Server error: ${error.response.status}`;
        throw new Error(errorMessage);
      } else if (error.request) {
        // Network error
        throw new Error('Network error. Please check your connection.');
      } else {
        // Other errors
        throw new Error(error.message || 'Failed to send OTP');
      }
    }
  };

  // API call to verify OTP
  const verifyOtpApi = async otpCode => {
    try {
      // console.log('Verifying OTP:', otpCode, 'Auth ID:', authId);

      const response = await api.post('signup/verifyOtp', {
        otp: otpCode,
        auth_id: authId,
      });

      // console.log('Verify OTP Response:', response);

      if (response?.data) {
        const responseData = response.data;

        if (response.status === 200 || responseData.success === true) {
          return {
            success: true,
            message: responseData.message || 'OTP verified successfully',
            data: responseData,
          };
        } else {
          AlertError(responseData.message || 'Invalid OTP');
        }
      } else {
        AlertError('Invalid response from server');
      }
    } catch (error) {
      console.error('Verify OTP Error:', error);

      if (error.response) {
        const errorMessage =
          error.response.data?.message ||
          error.response.data?.error ||
          `Server error: ${error.response.status}`;
        throw new Error(errorMessage);
      } else if (error.request) {
        throw new Error('Network error. Please check your connection.');
      } else {
        throw new Error(error.message || 'Failed to verify OTP');
      }
    }
  };

  // API call to reset password
  const resetPasswordApi = async (mobileNumber, password) => {
    try {
      // console.log('Resetting password for:', mobileNumber);

      const response = await api.post('reset-password', {
        mobile_no: mobileNumber,
        password: password,
        auth_id: authId, // Include auth_id if needed
      });

      // console.log('Reset Password Response:', response);

      if (response?.data) {
        const responseData = response.data;

        if (response.status === 200 || responseData.success === true) {
          return {
            success: true,
            message: responseData.message || 'Password reset successfully',
            data: responseData,
          };
        } else {
          throw new Error(responseData.message || 'Failed to reset password');
        }
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Reset Password Error:', error);

      if (error.response) {
        const errorMessage =
          error.response.data?.message ||
          error.response.data?.error ||
          `Server error: ${error.response.status}`;
        throw new Error(errorMessage);
      } else if (error.request) {
        throw new Error('Network error. Please check your connection.');
      } else {
        throw new Error(error.message || 'Failed to reset password');
      }
    }
  };

  // Handle send OTP
  const onSendOtp = useCallback(async () => {
    if (!isValidMobile) {
      AlertError('Please enter a valid 10-digit mobile number');
      return;
    }

    setIsLoading(true);
    try {
      const result = await sendOtpApi(mobile);

      if (result.success) {
        setCurrentStep(STEPS.OTP_VERIFICATION);
        setOtpTimer(60); // Start 60 second countdown
        AlertSuccess(result.message || 'OTP sent to your mobile number');
      }
    } catch (error) {
      console.error('Send OTP failed:', error);
      AlertError(error.message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  }, [mobile, isValidMobile]);

  // Handle verify OTP
  const onVerifyOtp = useCallback(async () => {
    if (!isValidOtp) {
      AlertError('Please enter a valid 6-digit OTP');
      return;
    }

    if (!authId) {
      AlertError('Session expired. Please request OTP again.');
      setCurrentStep(STEPS.MOBILE_INPUT);
      return;
    }

    setIsLoading(true);
    try {
      const result = await verifyOtpApi(otp);

      if (result.success) {
        setCurrentStep(STEPS.PASSWORD_RESET);
        AlertSuccess(result.message || 'OTP verified successfully');
      }
    } catch (error) {
      console.error('Verify OTP failed:', error);
      AlertError(error.message || 'Invalid OTP');
      // Clear OTP on error
      setOtp('');
    } finally {
      setIsLoading(false);
    }
  }, [otp, authId, isValidOtp]);

  // Handle password reset
  const onResetPassword = useCallback(async () => {
    if (!isValidPassword) {
      AlertError('Password must be at least 6 characters long');
      return;
    }

    if (!passwordsMatch) {
      AlertError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      const result = await resetPasswordApi(mobile, newPassword);

      if (result.success) {
        AlertSuccess(result.message || 'Password reset successfully');
        navigate(Routes.Login);
      }
    } catch (error) {
      console.error('Reset Password failed:', error);
      AlertError(error.message || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  }, [mobile, newPassword, isValidPassword, passwordsMatch, navigate]);

  // Resend OTP
  const onResendOtp = useCallback(async () => {
    if (otpTimer > 0) {
      AlertError(`Please wait ${otpTimer} seconds before requesting again`);
      return;
    }

    setIsLoading(true);
    setOtp(''); // Clear current OTP

    try {
      const result = await sendOtpApi(mobile);

      if (result.success) {
        setOtpTimer(60); // Restart countdown
        AlertSuccess(result.message || 'OTP resent to your mobile number');
      }
    } catch (error) {
      console.error('Resend OTP failed:', error);
      AlertError(error.message || 'Failed to resend OTP');
    } finally {
      setIsLoading(false);
    }
  }, [mobile, otpTimer]);

  // Go back to previous step
  const onGoBack = useCallback(() => {
    if (currentStep === STEPS.OTP_VERIFICATION) {
      setCurrentStep(STEPS.MOBILE_INPUT);
      setOtp('');
      setAuthId('');
      setOtpTimer(0);
    } else if (currentStep === STEPS.PASSWORD_RESET) {
      setCurrentStep(STEPS.OTP_VERIFICATION);
      setNewPassword('');
      setConfirmPassword('');
    } else {
      goBack();
    }
  }, [currentStep, goBack]);

  // Get step title
  const getStepTitle = () => {
    switch (currentStep) {
      case STEPS.MOBILE_INPUT:
        return 'Recovery Password';
      case STEPS.OTP_VERIFICATION:
        return 'Verify OTP';
      case STEPS.PASSWORD_RESET:
        return 'Reset Password';
      default:
        return 'Recovery Password';
    }
  };

  // Get step description
  const getStepDescription = () => {
    switch (currentStep) {
      case STEPS.MOBILE_INPUT:
        return 'Enter your mobile number to receive OTP';
      case STEPS.OTP_VERIFICATION:
        return `Enter the 6-digit OTP sent to +91${mobile}`;
      case STEPS.PASSWORD_RESET:
        return 'Create your new password';
      default:
        return '';
    }
  };

  // Render step content
  const renderStepContent = () => {
    switch (currentStep) {
      case STEPS.MOBILE_INPUT:
        return (
          <>
            <FloatingInputApp
              backgroundColor={theme.backgroundItem}
              placeholder={'Mobile Number'}
              value={mobile}
              onChangeText={setMobile}
              keyboardType="numeric"
              maxLength={10}
              icon={
                <FontAwesome5
                  name="mobile-alt"
                  size={26}
                  color={Colors.White}
                />
              }
            />
            <ButtonLinear
              title={'Send OTP'}
              onPress={onSendOtp}
              styleButton={styles.bottom}
              white
              loading={isLoading}
              disabled={!isValidMobile || isLoading}
            />
          </>
        );

      case STEPS.OTP_VERIFICATION:
        return (
          <>
            <FloatingInputApp
              backgroundColor={theme.backgroundItem}
              placeholder={'Enter 6-digit OTP'}
              value={otp}
              onChangeText={setOtp}
              keyboardType="numeric"
              maxLength={6}
              icon={<FontAwesome5 name="lock" size={26} color={Colors.White} />}
            />
            <ButtonLinear
              title={'Verify OTP'}
              onPress={onVerifyOtp}
              styleButton={styles.bottom}
              white
              loading={isLoading}
              disabled={!isValidOtp || isLoading}
            />
            <TouchableOpacity
              onPress={onResendOtp}
              style={styles.resendButton}
              disabled={isLoading || otpTimer > 0}>
              <Text
                type={'Body2'}
                color={otpTimer > 0 ? Colors.Gray : Colors.Primary}>
                {otpTimer > 0
                  ? `Resend OTP in ${otpTimer}s`
                  : "Didn't receive OTP? Resend"}
              </Text>
            </TouchableOpacity>
          </>
        );

      case STEPS.PASSWORD_RESET:
        return (
          <>
            <FloatingInputApp
              backgroundColor={theme.backgroundItem}
              placeholder={'New Password'}
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry={true}
              icon={<FontAwesome5 name="lock" size={26} color={Colors.White} />}
            />
            <FloatingInputApp
              backgroundColor={theme.backgroundItem}
              placeholder={'Confirm Password'}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={true}
              style={styles.confirmPasswordInput}
              icon={<FontAwesome5 name="lock" size={26} color={Colors.White} />}
            />
            {newPassword.length > 0 &&
              confirmPassword.length > 0 &&
              !passwordsMatch && (
                <Text
                  type={'Caption'}
                  color={Colors.Red}
                  style={styles.errorText}>
                  Passwords do not match
                </Text>
              )}
            <ButtonLinear
              title={'Reset Password'}
              onPress={onResetPassword}
              styleButton={styles.bottom}
              white
              loading={isLoading}
              disabled={!isValidPassword || !passwordsMatch || isLoading}
            />
          </>
        );

      default:
        return null;
    }
  };

  return (
    <Container style={styles.container}>
      {/* <HeaderButton onPress={onGoBack} /> */}
      <View style={styles.content}>
        <Text type={'H2'} bold>
          {getStepTitle()}
        </Text>
        <Text type={'Body2'} color={Colors.Gray} style={styles.description}>
          {getStepDescription()}
        </Text>
      </View>

      {/* Step indicator */}
      <View style={styles.stepIndicator}>
        {[1, 2, 3].map(step => (
          <View
            key={step}
            style={[
              styles.stepDot,
              {
                backgroundColor:
                  step <= currentStep ? Colors.Primary : Colors.Gray,
              },
            ]}
          />
        ))}
      </View>

      {renderStepContent()}
    </Container>
  );
});

export default ForgetPassword;

const styles = StyleSheet.create({
  container: {
    ...Theme.container,
  },
  content: {
    marginTop: scale(40),
    marginBottom: scale(24),
  },
  description: {
    marginTop: 16,
  },
  bottom: {
    marginTop: 24,
  },
  icon: {
    width: 24,
    height: 24,
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: scale(32),
  },
  stepDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginHorizontal: 8,
  },
  resendButton: {
    alignItems: 'center',
    marginTop: 16,
  },
  confirmPasswordInput: {
    marginTop: 16,
  },
  errorText: {
    marginTop: 8,
    textAlign: 'center',
  },
});
