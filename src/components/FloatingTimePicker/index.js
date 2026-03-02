'use client';

import {useState, useRef, useEffect} from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Animated,
  Platform,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {Colors} from '@configs';
import Theme from '@style/Theme';
import {useTheme} from '@configs/Theme';
import scale from '@utils/scale';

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
  defaultPeriod = 'AM',
  ...props
}) => {
  const {theme} = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [tempTime, setTempTime] = useState(() => {
    if (value) {
      return new Date(`2000-01-01T${value}:00`);
    } else if (defaultPeriod === 'PM') {
      // Default to 12:00 PM (noon) for PM period
      const date = new Date();
      date.setHours(12, 0, 0, 0);
      return date;
    } else {
      // Default to current time for AM period
      return new Date();
    }
  });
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
    // Update tempTime when value prop changes
    if (value) {
      setTempTime(new Date(`2000-01-01T${value}:00`));
    } else if (defaultPeriod === 'PM' && !showTimePicker) {
      // Update to PM default only if not currently showing picker
      const date = new Date();
      date.setHours(12, 0, 0, 0);
      setTempTime(date);
    }
  }, [value, defaultPeriod]);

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
    // outputRange: Platform.OS === 'ios' ? [16, -9] : [16, -9],
    outputRange:
      Platform.OS === 'ios' ? [scale(12), scale(-9)] : [scale(12), scale(-9)],
  });

  const labelSize = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [scale.font(16), scale.font(12)],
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
    if (value) {
      setTempTime(new Date(`2000-01-01T${value}:00`));
    } else if (defaultPeriod === 'PM') {
      const date = new Date();
      date.setHours(12, 0, 0, 0);
      setTempTime(date);
    } else {
      setTempTime(new Date());
    }
    setShowTimePicker(true);
  };

  const handleTimeChange = (event, selectedTime) => {
    if (Platform.OS === 'ios') {
      // On iOS, just update the temp time without closing the picker
      if (selectedTime) {
        setTempTime(selectedTime);
      }
    } else {
      // On Android, close the picker and update the time
      setShowTimePicker(false);
      setIsFocused(false);

      if (event.type !== 'dismissed' && selectedTime) {
        const hours = selectedTime.getHours();
        const minutes = selectedTime.getMinutes();
        const formattedHours = hours < 10 ? `0${hours}` : hours;
        const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
        const timeString = `${formattedHours}:${formattedMinutes}`;
        onChangeTime(timeString);
      }
    }
  };

  const handleIOSConfirm = () => {
    const hours = tempTime.getHours();
    const minutes = tempTime.getMinutes();
    const formattedHours = hours < 10 ? `0${hours}` : hours;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    const timeString = `${formattedHours}:${formattedMinutes}`;
    onChangeTime(timeString);
    setShowTimePicker(false);
    setIsFocused(false);
  };

  const handleIOSCancel = () => {
    setShowTimePicker(false);
    setIsFocused(false);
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
    <Text style={{fontSize: scale.font(18), color: Colors.GrayBlue}}>🕒</Text>
  );

  // Render iOS time picker as a modal
  const renderIOSTimePicker = () => {
    if (!showTimePicker || Platform.OS !== 'ios') return null;

    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={showTimePicker}
        onRequestClose={handleIOSCancel}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                onPress={handleIOSCancel}
                style={styles.modalButton}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleIOSConfirm}
                style={styles.modalButton}>
                <Text style={styles.confirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={tempTime}
              mode="time"
              is24Hour={false}
              display="spinner"
              onChange={handleTimeChange}
              style={styles.iosPicker}
            />
          </View>
        </View>
      </Modal>
    );
  };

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
                // iOS-specific label padding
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

        <View style={styles.valueContainer}>
          <Text
            style={[
              styles.valueText,
              {
                color: value ? theme.text : Colors.GrayBlue,
                paddingLeft: isShowIconLeft ? scale(0) : scale(16),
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

      {/* Render iOS time picker as modal */}
      {renderIOSTimePicker()}

      {/* Render Android time picker inline */}
      {showTimePicker && Platform.OS === 'android' && (
        <DateTimePicker
          value={tempTime}
          mode="time"
          is24Hour={false}
          display="default"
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
    height: scale(46),
    justifyContent: 'center',
    borderRadius: scale(8),
    borderWidth: 1,
    ...Theme.flexRow,
    paddingRight: scale(16),
    paddingLeft: 0,
  },
  labelContainer: {
    position: 'absolute',
    left: scale(12),
    paddingHorizontal: scale(4),
    backgroundColor: 'transparent',
  },
  label: {
    fontFamily: 'Mulish-SemiBold',
  },
  valueContainer: {
    flex: 1,
    height: scale(46),
    justifyContent: 'center',
  },
  valueText: {
    fontSize: scale.font(15),
    fontFamily: 'Mulish-SemiBold',
    paddingTop: scale(6),
    paddingBottom: scale(6),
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
  errorText: {
    marginTop: scale(4),
    fontSize: scale.font(12),
    color: Colors.Red,
    fontFamily: 'Mulish-Regular',
  },
  // iOS Modal styles
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: scale(12),
    borderTopRightRadius: scale(12),
    paddingBottom: scale(20),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: scale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  modalButton: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(8),
  },
  cancelText: {
    color: Colors.GrayBlue,
    fontSize: scale.font(16),
    fontFamily: 'Mulish-SemiBold',
  },
  confirmText: {
    color: Colors.LogoColor || '#007AFF',
    fontSize: scale.font(16),
    fontFamily: 'Mulish-SemiBold',
  },
  iosPicker: {
    height: scale(200),
  },
});

export default FloatingTimePicker;
