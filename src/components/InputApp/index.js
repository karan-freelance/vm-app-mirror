import React, { memo } from 'react';
import { TouchableOpacity } from 'react-native';
import Text from '../Text';
import TextInput from '../TextInput';
import { Colors } from '../../configs';

const InputApp = memo(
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
    borderColor = Colors.Isabelline,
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
  }) => {
    return (
      <TouchableOpacity
        style={[styleView, { marginTop: marginTop }]}
        onPress={onPress}
        disabled={!onPress}
        activeOpacity={0.7}
      >
        <Text type="H6" semiBold>
          {title}
        </Text>
        <TextInput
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
            backgroundColor: backgroundColor,
            maxLength,
            errorMessage,
            keyboardType,
            autoCapitalize,
            returnKeyType,
          }}
          style={{ marginTop: 4, ...style }}
        />
      </TouchableOpacity>
    );
  },
);

export default InputApp;
