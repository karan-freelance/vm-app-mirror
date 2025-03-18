import {useState, useRef, useEffect} from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {Colors} from '@configs';
import Theme from '@style/Theme';
import {useTheme} from '@configs/Theme';

const FloatingTimePicker = ({
  value,
  onChangeTime,
  placeholder,
  style,
  borderColor,
  backgroundColor,
  errorMessage,
  isShowIcon = true,
  icon,
  iconStyle,
  iconPress,
  isShowIconLeft,
  iconLeft,
  iconPressLeft,
  marginTop,
  ...props
}) => {
  const {theme} = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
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

  useEffect(() => {
    // Update animation when value changes
    if (value) {
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
  }, [value]);

  // Platform-specific position adjustments
  const labelPosition = animatedValue.interpolate({
    inputRange: [0, 1],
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
    return borderColor || theme.lineColor;
  };

  const handlePress = () => {
    setIsFocused(true);
    setShowTimePicker(true);
  };

  const handleTimeChange = (event, selectedTime) => {
    setShowTimePicker(Platform.OS === 'ios');
    setIsFocused(Platform.OS === 'ios');

    if (event.type === 'dismissed') {
      setIsFocused(false);
      return;
    }

    if (selectedTime) {
      const hours = selectedTime.getHours();
      const minutes = selectedTime.getMinutes();
      const formattedHours = hours < 10 ? `0${hours}` : hours;
      const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
      const timeString = `${formattedHours}:${formattedMinutes}`;
      onChangeTime(timeString);

      if (Platform.OS !== 'ios') {
        setIsFocused(false);
      }
    }
  };

  const formatTimeForDisplay = timeString => {
    if (!timeString) return '';

    // Convert 24-hour format to 12-hour format with AM/PM
    const [hours, minutes] = timeString.split(':');
    const hour = Number.parseInt(hours, 10);
    const minute = Number.parseInt(minutes, 10);

    const period = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12; // Convert 0 to 12 for 12 AM

    return `${hour12}:${minute < 10 ? '0' + minute : minute} ${period}`;
  };

  // Default clock icon (simple text-based fallback)
  const defaultClockIcon = (
    <Text style={{fontSize: 18, color: Colors.GrayBlue}}>🕒</Text>
  );

  return (
    <View style={[styles.container, {marginTop}, style]}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={handlePress}
        style={[
          styles.inputContainer,
          {
            borderColor: getBorderColor(),
            backgroundColor: bgColor,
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
                  left: 10,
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

        <View style={styles.valueContainer}>
          <Text
            style={[
              styles.valueText,
              {
                color: value ? theme.text : Colors.GrayBlue,
                paddingLeft: isShowIconLeft ? 0 : 16,
              },
            ]}>
            {value ? formatTimeForDisplay(value) : ''}
          </Text>
        </View>

        {isShowIcon && (
          <View style={[styles.iconView, iconStyle]}>
            {icon || defaultClockIcon}
          </View>
        )}
      </TouchableOpacity>

      {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

      {showTimePicker && (
        <DateTimePicker
          value={value ? new Date(`2000-01-01T${value}:00`) : new Date()}
          mode="time"
          is24Hour={false}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleTimeChange}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  inputContainer: {
    height: 56,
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
  valueContainer: {
    flex: 1,
    height: 56,
    justifyContent: 'center',
  },
  valueText: {
    fontSize: 15,
    fontFamily: 'Mulish-SemiBold',
    paddingTop: 8,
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
  errorText: {
    marginTop: 4,
    fontSize: 12,
    color: Colors.Red,
    fontFamily: 'Mulish-Regular',
  },
});

export default FloatingTimePicker;
