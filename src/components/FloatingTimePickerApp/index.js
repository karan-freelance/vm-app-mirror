import {memo} from 'react';
import {View, StyleSheet} from 'react-native';
import Text from '../Text';
import FloatingTimePicker from '@components/FloatingTimePicker';
import {Colors} from '@configs';
import {useTheme} from '@configs/Theme';
import scale from '@utils/scale';

const FloatingTimePickerApp = memo(
  ({
    value,
    onChangeTime,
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
    defaultPeriod = 'AM',
  }) => {
    const {theme} = useTheme();

    // Get the correct background color from theme or props
    const bgColor = backgroundColor || theme.backgroundItem || theme.background;

    // Default clock emoji icon
    const defaultClockIcon = (
      <Text style={{fontSize: 18, color: Colors.GrayBlue}}>🕒</Text>
    );

    return (
      <View style={[styles.container, styleView, {marginTop}]}>
        {title && (
          <Text type="H6" semiBold style={styles.title}>
            {title}
          </Text>
        )}
        <FloatingTimePicker
          value={value}
          onChangeTime={onChangeTime}
          placeholder={placeholder}
          errorMessage={errorMessage}
          isShowIcon={isShowIcon}
          icon={icon || defaultClockIcon}
          iconPress={iconPress}
          isShowIconLeft={isShowIconLeft}
          iconLeft={iconLeft}
          iconPressLeft={iconPressLeft}
          borderColor={borderColor}
          backgroundColor={bgColor}
          style={[styles.input, style]}
          defaultPeriod={defaultPeriod}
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
    height: scale(56),
  },
});

export default FloatingTimePickerApp;
