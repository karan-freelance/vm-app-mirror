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
  TouchableWithoutFeedback,
} from 'react-native';
import {Colors} from '@configs';
import Theme from '@style/Theme';
import {useTheme} from '@configs/Theme';
import scale from '@utils/scale';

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
  numberOfLines = 1,
  ...props
}) => {
  const {theme} = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const animatedValue = useRef(new Animated.Value(value ? 1 : 0)).current;

  const bgColor =
    backgroundColor || theme.backgroundItem || theme.background || '#F8F9FA';

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: isFocused || value ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isFocused, value, animatedValue]);

  const labelPosition = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange:
      Platform.OS === 'ios'
        ? [scale(12), scale(-9)]
        : [scale(14, true), scale(-9)],
  });

  const labelSize = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [scale.font(16), scale.font(12)],
  });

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
    lineHeight = scale(24);
  }

  const textInputStyle = {
    flex: 1,
    fontSize: scale.font(15),
    height: scale(41),
    color: theme.text,
    fontFamily: 'Mulish-SemiBold',
    paddingTop: scale(8),
    paddingBottom: scale(8),
    paddingLeft: isShowIconLeft ? 0 : scale(12),
    ...Platform.select({
      ios: {
        paddingTop: scale(8),
      },
    }),
  };
  const inputRef = useRef();

  return (
    <TouchableWithoutFeedback onPress={() => inputRef?.current?.focus()}>
      <View style={[styles.container, style]}>
        <View
          style={[
            styles.inputContainer,
            {
              borderColor: getBorderColor(),
              backgroundColor: bgColor,
            },
            props.multiline && styles.multi,
            Platform.OS === 'ios' && {
              borderWidth: StyleSheet.hairlineWidth * 2,
            },
          ]}>
          <Animated.View
            style={[
              styles.labelContainer,
              {
                top: labelPosition,
                zIndex: 2,
                ...Platform.select({
                  ios: {
                    left: scale(10),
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
                  ...Platform.select({
                    ios: {
                      paddingHorizontal: scale(5),
                    },
                    android: {
                      paddingHorizontal: scale(4),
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
              ref={inputRef}
              numberOfLines={numberOfLines}
              value={value}
              onChangeText={onChangeText}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onSubmitEditing={onSubmitEditing}
              onEndEditing={onEndEditing}
              onSelectionChange={onSelectionChange}
              style={[
                styles.textInput,
                textInputStyle,
                props.multiline && {
                  height: numberOfLines * 24,
                  textAlignVertical: 'top',
                },
              ]}
              secureTextEntry={secureTextEntry}
              editable={props.editable}
              placeholderTextColor="transparent"
              autoFocus={autoFocus}
              multiline={props.multiline}
              scrollEnabled={props.multiline}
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
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  inputContainer: {
    minHeight: scale(46),
    justifyContent: 'center',
    borderRadius: scale(8),
    borderWidth: 1,
    ...Theme.flexRow,
    paddingRight: scale(12),
    paddingLeft: 0,
  },
  labelContainer: {
    position: 'absolute',
    left: scale(12),
    paddingHorizontal: scale(4),
    backgroundColor: 'transparent',
    zIndex: 2,
  },
  label: {
    fontFamily: 'Mulish-SemiBold',
    lineHeight: scale(16),
  },
  iconView: {
    width: scale(24),
    height: scale(24),
    ...Theme.center,
  },
  iconLeftView: {
    width: scale(24),
    height: scale(24),
    ...Theme.center,
    marginLeft: scale(16),
    marginRight: scale(8),
  },
  multi: {
    paddingBottom: scale(11),
  },
  textInput: {},
  errorText: {
    marginTop: scale(4),
    fontSize: scale.font(12),
    color: Colors.Red,
    fontFamily: 'Mulish-Regular',
  },
});
