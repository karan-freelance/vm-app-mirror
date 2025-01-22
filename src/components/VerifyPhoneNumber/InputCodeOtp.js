import React, {useCallback, useRef} from 'react';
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
import {Colors, Constants} from '@configs';
import Theme from '@style/Theme';
import fillNumberLength from '@utils/convert/fillNumberLength';
import {useTheme} from '@configs/Theme';

const InputCodeOtp = ({style, codeLength = 6, code, autoFocus, setCode}) => {
  const {theme} = useTheme();
  const _code = fillNumberLength(code, codeLength);
  const inputRef = useRef();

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
          />
        </TouchableOpacity>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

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
    opacity: 0,
  },
  alreadyEnter: {
    borderColor: Colors.Malachite,
  },
});
