'use client';

import {memo} from 'react';
import {View, StyleSheet} from 'react-native';
import Text from '../Text';
import FloatingDatePicker from '@components/FloatingDatePicker';
import {Colors} from '@configs';
import {useTheme} from '@configs/Theme';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import scale from '@utils/scale';
const FloatingDatePickerApp = memo(
  ({
    value,
    onChangeDate,
    placeholder,
    style,
    styleView,
    title,
    borderColor = Colors.GrayBlue,
    isShowIcon = true,
    icon,
    iconPress,
    isShowIconLeft,
    iconLeft,
    iconPressLeft,
    marginTop,
    backgroundColor,
    errorMessage,
    dateFormat,
  }) => {
    const {theme} = useTheme();

    // Get the correct background color from theme or props
    const bgColor = backgroundColor || theme.backgroundItem || theme.background;

    // Default calendar emoji icon
    const defaultCalendarIcon = (
      <Text style={{fontSize: scale.font(18), color: Colors.GrayBlue}}>
        <FontAwesome
          name="calendar"
          size={scale.font(16)}
          color={Colors.LogoColor}
        />
      </Text>
    );

    return (
      <View style={[styles.container, styleView, {marginTop}]}>
        {title && (
          <Text type="H6" semiBold style={styles.title}>
            {title}
          </Text>
        )}
        <FloatingDatePicker
          value={value}
          onChangeDate={onChangeDate}
          placeholder={placeholder}
          errorMessage={errorMessage}
          isShowIcon={isShowIcon}
          icon={icon || defaultCalendarIcon}
          iconPress={iconPress}
          isShowIconLeft={isShowIconLeft}
          iconLeft={iconLeft}
          iconPressLeft={iconPressLeft}
          borderColor={borderColor}
          backgroundColor={bgColor}
          dateFormat={dateFormat}
          style={[styles.input, style]}
        />
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  title: {
    marginBottom: scale(8),
  },
  input: {
    marginTop: 0,
    height: scale(50),
  },
});

export default FloatingDatePickerApp;
