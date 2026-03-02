'use client';

import {memo} from 'react';
import {TouchableOpacity, StyleSheet} from 'react-native';
import FloatingDropdown from '@components/FloatingDropdown';
import {Colors} from '../../configs';
import {useTheme} from '@configs/Theme';
import scale from '@utils/scale';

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
    hideDefaultIcon,
    disabled = false,
    maxHeight = 250,
    testID,
  }) => {
    const {theme} = useTheme();

    // Get the correct background color from theme or props
    const bgColor = backgroundColor || theme.backgroundItem || theme.background;

    return (
      <TouchableOpacity
        style={[styles.container, styleView, {marginTop: marginTop}]}
        activeOpacity={1}
        disabled={disabled}>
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
          hideDefaultIcon={hideDefaultIcon}
          disabled={disabled}
          maxHeight={maxHeight}
          testID={testID}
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
  },
  input: {
    marginTop: 0,
  },
});

export default FloatingDropdownApp;
