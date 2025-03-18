'use client';

import {useState, useRef, useEffect} from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Text,
  Platform,
} from 'react-native';
import {Colors} from '@configs';
import Theme from '@style/Theme';
import {useTheme} from '@configs/Theme';

export default ({
  value,
  placeholder,
  onChangeText,
  onSubmitEditing,
  onEndEditing,
  onSelectionChange,
  isShowIcon,
  icon,
  iconStyle,
  secureTextEntry,
  style,
  borderColor,
  backgroundColor,
  iconPress,
  isShowIconLeft,
  iconLeft,
  iconPressLeft,
  autoFocus,
  onFocus,
  onBlur,
  color,
  errorMessage,
  ...props
}) => {
  const {theme} = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const animatedValue = useRef(new Animated.Value(value ? 1 : 0)).current;

  // Use the provided backgroundColor or fall back to theme background
  const bgColor =
    backgroundColor || theme.backgroundItem || theme.background || '#F8F9FA';

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: isFocused || value ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isFocused, value, animatedValue]);

  // Platform-specific position adjustments
  const labelPosition = animatedValue.interpolate({
    inputRange: [0, 1],
    // iOS needs slightly different positioning than Android
    outputRange: Platform.OS === 'ios' ? [16, -9] : [16, -9],
  });

  const labelSize = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 12],
  });

  // Fixed color handling - no interpolation for colors
  const getLabelColor = () => {
    if (errorMessage) return Colors.Red;
    if (isFocused) return theme.primary;
    return Colors.GrayBlue;
  };

  const getBorderColor = () => {
    if (errorMessage) return Colors.Red;
    if (isFocused) return theme.primary;
    return Colors.GrayBlue;
  };

  const handleFocus = e => {
    setIsFocused(true);
    if (onFocus) onFocus(e);
  };

  const handleBlur = e => {
    setIsFocused(false);
    if (onBlur) onBlur(e);
  };

  let lineHeight;
  if (props.multiline) {
    lineHeight = 24;
  }

  // Platform-specific text input styles
  const textInputStyle = {
    flex: 1,
    fontSize: 15,
    height: '100%',
    color: theme.text,
    fontFamily: 'Mulish-SemiBold',
    paddingTop: 16,
    paddingLeft: isShowIconLeft ? 0 : 16,
    // iOS needs slightly different padding
    ...Platform.select({
      ios: {
        paddingTop: 18, // Slightly more top padding on iOS
      },
    }),
  };

  return (
    <View style={[styles.container, style]}>
      <View
        style={[
          styles.inputContainer,
          {
            borderColor: getBorderColor(),
            backgroundColor: bgColor,
          },
          props.multiline && styles.multi,
          // iOS-specific border adjustments
          Platform.OS === 'ios' && {
            borderWidth: StyleSheet.hairlineWidth * 2, // Thinner border on iOS for a more native look
          },
        ]}>
        {/* Floating Label */}
        <Animated.View
          style={[
            styles.labelContainer,
            {
              top: labelPosition,
              zIndex: 2,
              // iOS-specific label container adjustments
              ...Platform.select({
                ios: {
                  left: 10, // Slightly different positioning on iOS
                },
              }),
            },
          ]}>
          <Animated.Text
            style={[
              styles.label,
              {
                fontSize: labelSize,
                color: getLabelColor(),
                backgroundColor: bgColor,
                // iOS-specific label padding
                ...Platform.select({
                  ios: {
                    paddingHorizontal: 5,
                  },
                  android: {
                    paddingHorizontal: 4,
                  },
                }),
              },
            ]}>
            {placeholder}
          </Animated.Text>
        </Animated.View>

        {isShowIconLeft && !!iconLeft && (
          <TouchableOpacity
            style={styles.iconLeftView}
            onPress={iconPressLeft}
            disabled={!iconPressLeft}>
            {iconLeft}
          </TouchableOpacity>
        )}

        {props.editable ? (
          <TextInput
            numberOfLines={1}
            value={value}
            onChangeText={onChangeText}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onSubmitEditing={onSubmitEditing}
            onEndEditing={onEndEditing}
            onSelectionChange={onSelectionChange}
            style={[styles.textInput, textInputStyle]}
            secureTextEntry={secureTextEntry}
            editable={props.editable}
            placeholderTextColor="transparent"
            autoFocus={autoFocus}
            {...props}
          />
        ) : (
          <Text
            style={{
              ...textInputStyle,
            }}>
            {value}
          </Text>
        )}

        {isShowIcon && !!icon && (
          <TouchableOpacity
            style={[styles.iconView, iconStyle]}
            onPress={iconPress}
            disabled={!iconPress}>
            {icon}
          </TouchableOpacity>
        )}
      </View>
      {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  inputContainer: {
    minHeight: 56,
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    ...Theme.flexRow,
    paddingRight: 16,
    paddingLeft: 0,
  },
  labelContainer: {
    position: 'absolute',
    left: 12,
    paddingHorizontal: 4,
    backgroundColor: 'transparent',
  },
  label: {
    fontFamily: 'Mulish-SemiBold',
  },
  iconView: {
    width: 24,
    height: 24,
    ...Theme.center,
  },
  iconLeftView: {
    width: 24,
    height: 24,
    ...Theme.center,
    marginLeft: 16,
    marginRight: 8,
  },
  multi: {
    paddingBottom: 11,
  },
  textInput: {
    // Base styles moved to textInputStyle in the component
  },
  errorText: {
    marginTop: 4,
    fontSize: 12,
    color: Colors.Red,
    fontFamily: 'Mulish-Regular',
  },
});
