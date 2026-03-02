import React, {useCallback, useRef, useEffect, useImperativeHandle} from 'react';
import {
  View,
  StyleSheet,
  Keyboard,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
} from 'react-native';
import Text from '@components/Text';
import {Colors} from '@configs';
import Theme from '@style/Theme';
import fillNumberLength from '@utils/convert/fillNumberLength';
import {useTheme} from '@configs/Theme';
import OtpVerify from 'react-native-otp-verify';

const InputCodeOtp = React.forwardRef(({style, codeLength = 6, code, autoFocus, setCode, onAutoSubmit}, ref) => {
  const {theme} = useTheme();
  const _code = fillNumberLength(code, codeLength);
  const inputRef = useRef();

  // Expose focus method to parent component via ref
  useImperativeHandle(ref, () => ({
    focus: () => {
      inputRef.current?.focus();
    },
  }));

  const applyOtp = useCallback(
    otp => {
      if (otp && String(otp).length === codeLength && /^\d+$/.test(String(otp))) {
        setCode(String(otp).substring(0, codeLength));
      }
    },
    [codeLength, setCode],
  );

  // Auto-submit when OTP is complete (6 digits filled) - works for both auto-filled and manual entry
  const hasAutoSubmittedRef = useRef(false);
  const lastSubmittedCodeRef = useRef('');
  const submitTimerRef = useRef(null);
  
  useEffect(() => {
    const currentCode = String(code || '').trim();
    const isComplete = currentCode.length === codeLength && /^\d+$/.test(currentCode);
    
    // Clear any pending timer
    if (submitTimerRef.current) {
      clearTimeout(submitTimerRef.current);
      submitTimerRef.current = null;
    }
    
    if (isComplete && currentCode !== lastSubmittedCodeRef.current) {
      // Small delay to ensure state is updated and avoid multiple submissions
      // Also gives user a moment to see the code before auto-submitting
      submitTimerRef.current = setTimeout(() => {
        if (!hasAutoSubmittedRef.current && onAutoSubmit) {
          hasAutoSubmittedRef.current = true;
          lastSubmittedCodeRef.current = currentCode;
          onAutoSubmit(currentCode);
        }
      }, 800); // 800ms delay - enough time to see the code, not too long
    } else if (!isComplete) {
      // Reset flag when code is cleared or incomplete
      hasAutoSubmittedRef.current = false;
      lastSubmittedCodeRef.current = '';
    }
    
    return () => {
      if (submitTimerRef.current) {
        clearTimeout(submitTimerRef.current);
        submitTimerRef.current = null;
      }
    };
  }, [code, codeLength, onAutoSubmit]);

  // Extract 4–8 digit OTP from SMS Retriever message (regex matches common formats)
  const extractOtpFromMessage = useCallback(
    message => {
      if (!message || typeof message !== 'string') return null;
      const keywordPattern = /(?:code|otp|verification)[\s:]*is[\s:]*(\d{4,8})/i;
      const keywordMatch = message.match(keywordPattern);
      if (keywordMatch) return keywordMatch[1];
      const exactLengthRegex = new RegExp(`(\\d{${codeLength}})`, 'g');
      const matches = message.match(exactLengthRegex);
      return matches?.find(m => m.length === codeLength) || matches?.[0] || null;
    },
    [codeLength],
  );

  const otpHandler = useCallback(
    message => {
      const otp = extractOtpFromMessage(message);
      if (otp && otp.length === codeLength) {
        applyOtp(otp);
        OtpVerify.removeListener();
      }
    },
    [codeLength, applyOtp, extractOtpFromMessage],
  );

  // Android: SMS Retriever API only (no SMS permissions; SMS must contain app hash – see OTP_SMS_FORMAT.md)
  useEffect(() => {
    if (Platform.OS !== 'android') return;

    OtpVerify.getOtp()
      .then(() => OtpVerify.addListener(otpHandler))
      .catch(() => {});

    return () => OtpVerify.removeListener();
  }, [otpHandler]);

  // Debug: log app hash once for backend/SMS sender configuration (SMS must end with this hash)
  useEffect(() => {
    if (Platform.OS !== 'android' || !__DEV__) return;
    OtpVerify.getHash()
      .then(hashList => {
        if (hashList?.length > 0) {
          console.log('[OTP] App hash for SMS (use in backend):', hashList[0]);
        }
      })
      .catch(() => {});
  }, []);

  const renderInputBox = useCallback(() => {
    let arrBox = [];
    for (let i = 0; i < _code.length; i++) {
      arrBox.push(
        <View
          key={i.toString()}
          style={[
            styles.box,
            {borderColor: theme.activeTincolor},
            i !== codeLength - 1 && styles.space,
            _code.charAt(i) !== '#' && styles.alreadyEnter,
          ]}>
          {_code.charAt(i) !== '#' && (
            <Text size={32} semibold center lineHeight={40}>
              {_code.charAt(i)}
            </Text>
          )}
        </View>,
      );
    }
    return arrBox;
  }, [_code, theme, codeLength]);

  const onPressInput = useCallback(() => {
    // Blur and then refocus the TextInput to ensure the keyboard opens
    inputRef.current?.blur();
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  const onChangeText = useCallback(
    text => {
      // Remove any non-numeric characters
      const numericText = text.replace(/[^0-9]/g, '');
      let _text = numericText;
      if (numericText.length > codeLength) {
        _text = numericText.substring(0, codeLength);
      }
      setCode(_text);
    },
    [codeLength, setCode],
  );
  return (
    <KeyboardAvoidingView
      style={styles.containerWrapper}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <TouchableOpacity
          style={[styles.container, style]}
          onPress={onPressInput}>
          {renderInputBox()}
          <TextInput
            autoFocus={autoFocus}
            value={code}
            onChangeText={onChangeText}
            style={styles.fakeInput}
            ref={inputRef}
            keyboardType="number-pad"
            textContentType={Platform.OS === 'ios' ? 'oneTimeCode' : undefined}
            autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'off'}
            importantForAutofill="yes"
            editable={true}
            maxLength={codeLength}
            selectTextOnFocus={false}
            autoCorrect={false}
          />
        </TouchableOpacity>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
});

InputCodeOtp.displayName = 'InputCodeOtp';

export default InputCodeOtp;

const styles = StyleSheet.create({
  containerWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    ...Theme.flexRow,
    alignSelf: 'center',
  },
  box: {
    width: 48,
    height: 56,
    borderWidth: 1,
    borderRadius: 12,
    ...Theme.center,
  },
  space: {
    marginRight: 8,
  },
  fakeInput: {
    position: 'absolute',
    opacity: Platform.OS === 'android' ? 0.01 : 0,
    left: 0,
    right: 0,
    height: 56,
    fontSize: Platform.OS === 'android' ? 16 : 1,
    color: 'transparent',
    backgroundColor: 'transparent',
  },
  alreadyEnter: {
    borderColor: Colors.Malachite,
  },
});
