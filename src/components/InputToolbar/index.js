import React, { memo, useState, useCallback, useRef } from 'react';
import { View, TextInput, Platform, StyleSheet, Animated } from 'react-native';
import ButtonIcon from '../Buttons/ButtonIcon';
import { useKeyboardShowTranslation } from '../../hooks/useKeyboardShowTranslation';

export default memo(
  ({
    style,
    onSendMessage,
    onShare,
    onSendFile,
    onScrollToEnd,
    placeholder,
    inputToolBarStyle,
    onFocusInput,
    onBlur,
  }) => {
    const [chatContent, setContent] = useState('');
    const inputRef = useRef();
    const { animatedStyle } = useKeyboardShowTranslation();

    const _onSendMessage = useCallback(() => {
      onSendMessage && onSendMessage(chatContent);
      inputRef.current.clear();
      setContent('');
    }, [chatContent, onSendMessage]);

    const _onFocusInput = useCallback(() => {
      onScrollToEnd && onScrollToEnd();
      onFocusInput && onFocusInput();
    }, [onScrollToEnd, onFocusInput]);

    return (
      <Animated.View style={[styles.container, animatedStyle, style]}>
        <ButtonIcon icon={'share'} onPress={onShare} />
        <ButtonIcon
          style={styles.buttonAttack}
          icon={'attack'}
          onPress={onSendFile}
        />
        <View style={[styles.inputToolBarStyle, inputToolBarStyle]}>
          <TextInput
            ref={inputRef}
            placeholder={placeholder || ''}
            style={styles.textInput}
            value={chatContent}
            onChangeText={setContent}
            onFocus={_onFocusInput}
            onBlur={onBlur}
          />
        </View>
        <ButtonIcon
          style={styles.buttonSend}
          icon={'send'}
          onPress={_onSendMessage}
        />
      </Animated.View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  inputToolBarStyle: {
    backgroundColor: 'rgba(240, 240, 240, 0.68)',
    borderRadius: 8,
    paddingHorizontal: 20,
    height: 38,
    flex: 1,
    ...Platform.select({
      ios: {
        paddingVertical: 12,
      },
    }),
  },
  textInput: {
    fontSize: 16,
  },
  buttonAttack: {
    marginHorizontal: 16,
  },
  buttonSend: {
    marginLeft: 16,
  },
});
