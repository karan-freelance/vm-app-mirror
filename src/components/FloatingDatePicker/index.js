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

const FloatingDatePicker = ({
  value,
  onChangeDate,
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
  dateFormat = 'DD/MM/YYYY', // Default date format
  ...props
}) => {
  const {theme} = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [tempDate, setTempDate] = useState(
    value ? new Date(value) : new Date(),
  );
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
      setTempDate(new Date(value));
    } else {
      setTempDate(new Date());
    }
    setShowDatePicker(true);
  };

  const handleDateChange = (event, selectedDate) => {
    if (Platform.OS === 'ios') {
      // On iOS, just update the temp date without closing the picker
      if (selectedDate) {
        setTempDate(selectedDate);
      }
    } else {
      // On Android, close the picker and update the date
      setShowDatePicker(false);
      setIsFocused(false);

      if (event.type !== 'dismissed' && selectedDate) {
        // Format date as YYYY-MM-DD for consistent storage
        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate.getDate()).padStart(2, '0');
        const dateString = `${year}-${month}-${day}`;
        onChangeDate(dateString);
      }
    }
  };

  const handleIOSConfirm = () => {
    // Format date as YYYY-MM-DD for consistent storage
    const year = tempDate.getFullYear();
    const month = String(tempDate.getMonth() + 1).padStart(2, '0');
    const day = String(tempDate.getDate()).padStart(2, '0');
    const dateString = `${year}-${month}-${day}`;
    onChangeDate(dateString);
    setShowDatePicker(false);
    setIsFocused(false);
  };

  const handleIOSCancel = () => {
    setShowDatePicker(false);
    setIsFocused(false);
  };

  const formatDateForDisplay = dateString => {
    if (!dateString) return '';

    // Parse the YYYY-MM-DD format
    const [year, month, day] = dateString.split('-');

    // Format based on the specified format
    switch (dateFormat) {
      case 'MM/DD/YYYY':
        return `${month}/${day}/${year}`;
      case 'DD/MM/YYYY':
        return `${day}/${month}/${year}`;
      case 'YYYY/MM/DD':
        return `${year}/${month}/${day}`;
      case 'MMM DD, YYYY':
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
      default:
        return `${month}/${day}/${year}`;
    }
  };

  // Default calendar icon (simple text-based fallback)
  const defaultCalendarIcon = (
    <Text style={{fontSize: scale.font(18), color: Colors.GrayBlue}}>📅</Text>
  );

  // Render iOS date picker as a modal
  const renderIOSDatePicker = () => {
    if (!showDatePicker || Platform.OS !== 'ios') return null;

    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={showDatePicker}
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
              value={tempDate}
              mode="date"
              display="spinner"
              onChange={handleDateChange}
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
            {value ? formatDateForDisplay(value) : ''}
          </Text>
        </View>

        {isShowIcon && (
          <View style={[styles.iconView, iconStyle]}>
            {icon || defaultCalendarIcon}
          </View>
        )}
      </TouchableOpacity>

      {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

      {/* Render iOS date picker as modal */}
      {renderIOSDatePicker()}

      {/* Render Android date picker inline */}
      {showDatePicker && Platform.OS === 'android' && (
        <DateTimePicker
          value={value ? new Date(value) : new Date()}
          mode="date"
          display="default"
          onChange={handleDateChange}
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

export default FloatingDatePicker;
