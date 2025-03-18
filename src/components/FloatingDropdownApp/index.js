'use client';

import {memo} from 'react';
import {TouchableOpacity, StyleSheet} from 'react-native';
import Text from '../Text';
import FloatingDropdown from '@components/FloatingDropdown';
import {Colors} from '../../configs';
import {useTheme} from '@configs/Theme';

const FloatingDropdownApp = memo(
  ({
    data,
    selectedValue,
    onValueChange,
    placeholder,
    style,
    styleView,
    title,
    borderColor = Colors.GrayBlue,
    isShowIcon,
    icon,
    iconPress,
    isShowIconLeft,
    iconLeft,
    iconPressLeft,
    marginTop = 0,
    backgroundColor,
    styleInput,
    errorMessage,
  }) => {
    const {theme} = useTheme();

    // Get the correct background color from theme or props
    const bgColor = backgroundColor || theme.backgroundItem || theme.background;

    return (
      <TouchableOpacity
        style={[styles.container, styleView, {marginTop: marginTop}]}
        activeOpacity={1}>
        {/* {title && (
          <Text type="H6" semiBold style={styles.title}>
            {title}
          </Text>
        )} */}
        <FloatingDropdown
          data={data}
          selectedValue={selectedValue}
          onValueChange={onValueChange}
          placeholder={placeholder}
          errorMessage={errorMessage}
          isShowIcon={isShowIcon}
          icon={icon}
          iconPress={iconPress}
          isShowIconLeft={isShowIconLeft}
          iconLeft={iconLeft}
          iconPressLeft={iconPressLeft}
          borderColor={borderColor}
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
    marginBottom: 8,
  },
  input: {
    marginTop: 0,
  },
});

export default FloatingDropdownApp;
