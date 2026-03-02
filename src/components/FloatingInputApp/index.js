'use client';

import {memo} from 'react';
import {TouchableOpacity, StyleSheet} from 'react-native';
import Text from '../Text';
import FloatingTextInput from '@components/FloatingTextInput';
import {Colors} from '@configs';
import {useTheme} from '@configs/Theme';
import scale from '@utils/scale';

const FloatingInputApp = memo(
  ({
    value,
    placeholder,
    onChangeText,
    isShowIcon,
    icon,
    secureTextEntry,
    style,
    styleView,
    title,
    borderColor = Colors.GrayBlue,
    iconPress,
    autoFocus,
    isShowIconLeft,
    iconLeft,
    iconPressLeft,
    marginTop,
    multiline,
    editable = true,
    backgroundColor,
    onPress,
    maxLength,
    styleInput,
    errorMessage,
    keyboardType,
    autoCapitalize,
    returnKeyType,
    onBlur,
    numberOfLines = 1,
    marginBottom,
  }) => {
    const {theme} = useTheme();

    // Get the correct background color from theme or props
    const bgColor = backgroundColor || theme.backgroundItem || theme.background;

    return (
      <TouchableOpacity
        style={[
          styles.container,
          styleView,
          {marginTop: marginTop, marginBottom: marginBottom},
        ]}
        onPress={onPress}
        disabled={!onPress}
        activeOpacity={0.7}>
        {/* {title && (
          <Text type="H6" semiBold style={styles.title}>
            {title}
          </Text>
        )} */}
        <FloatingTextInput
          {...{
            value,
            placeholder,
            onChangeText,
            isShowIcon,
            icon,
            secureTextEntry,
            borderColor,
            iconPress,
            autoFocus,
            isShowIconLeft,
            iconLeft,
            iconPressLeft,
            multiline,
            editable,
            maxLength,
            errorMessage,
            keyboardType,
            autoCapitalize,
            returnKeyType,
            onBlur,
            numberOfLines,
          }}
          backgroundColor={bgColor}
          style={[styles.input, style]}
        />
      </TouchableOpacity>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  title: {
    marginBottom: scale(8),
    fontSize: scale.font(14),
  },
  input: {
    marginTop: scale(0),
  },
});

export default FloatingInputApp;
