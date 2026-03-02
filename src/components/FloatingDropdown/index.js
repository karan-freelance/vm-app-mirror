'use client';

import {useState, useRef, useEffect} from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  Animated,
  Platform,
  Dimensions,
  TouchableWithoutFeedback,
} from 'react-native';
import {Colors} from '@configs';
import Theme from '@style/Theme';
import {useTheme} from '@configs/Theme';
import PropTypes from 'prop-types';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import scale from '@utils/scale';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const FloatingDropdown = ({
  data = [],
  selectedValue = '',
  onValueChange,
  placeholder = 'Select...',
  containerStyle,
  style,
  buttonStyle,
  optionStyle,
  errorMessage,
  isShowIcon = false,
  icon,
  iconStyle,
  iconPress,
  isShowIconLeft = false,
  iconLeft,
  iconPressLeft,
  borderColor,
  backgroundColor,
  hideDefaultIcon = false,
  disabled = false,
  maxHeight = 250,
  testID,
}) => {
  const {theme} = useTheme();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [dropdownLayout, setDropdownLayout] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });

  const animatedValue = useRef(
    new Animated.Value(selectedValue ? 1 : 0),
  ).current;
  const dropdownIconRotation = useRef(new Animated.Value(0)).current;
  const dropdownRef = useRef(null);

  // Use the provided backgroundColor or fall back to theme background
  const bgColor =
    backgroundColor || theme.backgroundItem || theme.background || '#F8F9FA';

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: isFocused || selectedValue ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();

    // Animate dropdown icon rotation
    Animated.timing(dropdownIconRotation, {
      toValue: isModalVisible ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [
    isFocused,
    selectedValue,
    animatedValue,
    isModalVisible,
    dropdownIconRotation,
  ]);

  useEffect(() => {
    // Update animation when selectedValue changes
    if (selectedValue) {
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
  }, [selectedValue]);

  // Platform-specific position adjustments
  const labelPosition = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange:
      Platform.OS === 'ios' ? [scale(12), scale(-9)] : [scale(12), scale(-9)],
  });

  const labelSize = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [scale.font(16), scale.font(12)],
  });

  // Rotate the dropdown icon based on modal visibility
  const iconRotation = dropdownIconRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  // Fixed color handling - no interpolation for colors
  const getLabelColor = () => {
    if (disabled) return Colors.GrayBlue;
    if (errorMessage) return Colors.Red;
    if (isFocused) return theme.primary;
    return Colors.GrayBlue;
  };

  const getBorderColor = () => {
    if (disabled) return Colors.GrayBlue;
    if (errorMessage) return Colors.Red;
    if (isFocused) return theme.primary;
    return borderColor || theme.lineColor;
  };

  const handleSelect = value => {
    onValueChange(value);
    setIsModalVisible(false);
    setIsFocused(false);
  };

  const handlePress = () => {
    if (disabled) return;

    // Measure dropdown position for better positioning
    dropdownRef.current?.measure((x, y, width, height, pageX, pageY) => {
      setDropdownLayout({
        x: pageX,
        y: pageY + height,
        width,
        height,
      });
    });

    setIsModalVisible(true);
    setIsFocused(true);
  };

  const handleClose = () => {
    setIsModalVisible(false);
    setIsFocused(false);
  };

  const selectedItem = data.find(item => item.id === selectedValue);
  const displayText = selectedItem ? selectedItem.name : '';

  // Smart dropdown positioning
  const getDropdownPosition = () => {
    const itemHeight = scale(50); // Approximate item height
    const dropdownHeight = Math.min(data.length * itemHeight, maxHeight);
    const spaceBelow = screenHeight - dropdownLayout.y;
    const spaceAbove = dropdownLayout.y - dropdownLayout.height;

    // Position dropdown above if not enough space below
    const shouldPositionAbove =
      spaceBelow < dropdownHeight && spaceAbove > dropdownHeight;

    return {
      top: shouldPositionAbove
        ? dropdownLayout.y - dropdownLayout.height - dropdownHeight - scale(8)
        : dropdownLayout.y + scale(4),
      left: Math.max(
        scale(16),
        Math.min(
          dropdownLayout.x,
          screenWidth - dropdownLayout.width - scale(16),
        ),
      ),
      width: dropdownLayout.width || screenWidth * 0.8,
      maxHeight: shouldPositionAbove
        ? spaceAbove - scale(20)
        : Math.min(dropdownHeight, spaceBelow - scale(20)),
    };
  };

  const renderDropdownItem = ({item, index}) => {
    const isSelected = item.id === selectedValue;

    const isLastItem = index === data.length - 1;
    const isDisabled = !!item.disabled;

    return (
      <TouchableOpacity
        style={[
          styles.option,
          optionStyle,
          isSelected && styles.selectedOption,
          isLastItem && {borderBottomWidth: 0},
          isDisabled && styles.disabledOption,
        ]}
        onPress={() => {
          if (isDisabled) return;
          handleSelect(item.id);
        }}
        activeOpacity={0.7}
        testID={`dropdown-item-${item.id}`}
        accessibilityLabel={item.name}
        accessibilityRole="button">
        <Text
          style={[
            styles.optionText,
            isSelected && !isDisabled && styles.selectedOptionText,
            {
              color: isDisabled
                ? Colors.Black
                : isSelected
                ? theme.primary
                : theme.text,
            },
          ]}
          numberOfLines={1}>
          {item.name}
        </Text>
        {isSelected && !isDisabled && (
          <MaterialIcons
            name="check"
            size={scale.font(20)}
            color={theme.primary}
            style={styles.checkIcon}
          />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, containerStyle]}>
      <View
        ref={dropdownRef}
        style={[
          styles.inputContainer,
          {
            borderColor: getBorderColor(),
            backgroundColor: bgColor,
            opacity: disabled ? 0.6 : 1,
          },
          style,
          // Enhanced cross-platform styling
          Platform.OS === 'ios' && {
            borderWidth: StyleSheet.hairlineWidth * 2,
            shadowColor: '#000',
            shadowOffset: {
              width: 0,
              height: scale(1),
            },
            shadowOpacity: 0.1,
            shadowRadius: scale(2),
          },
          Platform.OS === 'android' && {
            elevation: disabled ? 0 : 2,
          },
        ]}>
        {/* Floating Label */}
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
            disabled={!iconPressLeft || disabled}>
            {iconLeft}
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[
            styles.button,
            buttonStyle,
            {
              paddingLeft: isShowIconLeft ? scale(0) : scale(16),
            },
          ]}
          onPress={handlePress}
          activeOpacity={disabled ? 1 : 0.7}
          disabled={disabled}
          testID={testID}
          accessibilityLabel={displayText || placeholder}
          accessibilityHint="Tap to open dropdown menu"
          accessibilityRole="button">
          <Text
            style={[
              styles.buttonText,
              {
                color: displayText ? theme.text : Colors.GrayBlue,
                paddingTop: scale(6),
                paddingBottom: scale(6),
              },
            ]}
            numberOfLines={1}>
            {displayText}
          </Text>
        </TouchableOpacity>

        {isShowIcon && !!icon ? (
          <TouchableOpacity
            style={[styles.iconView, iconStyle]}
            onPress={iconPress || handlePress}
            disabled={(!iconPress && !handlePress) || disabled}>
            {icon}
          </TouchableOpacity>
        ) : !hideDefaultIcon ? (
          <TouchableOpacity
            style={[styles.iconView, iconStyle]}
            onPress={handlePress}
            disabled={disabled}>
            <Animated.View style={{transform: [{rotate: iconRotation}]}}>
              <MaterialIcons
                name="keyboard-arrow-down"
                size={scale.font(24)}
                color={
                  disabled
                    ? Colors.GrayBlue
                    : isFocused
                    ? theme.primary
                    : Colors.GrayBlue
                }
              />
            </Animated.View>
          </TouchableOpacity>
        ) : null}
      </View>

      {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

      {/* Enhanced Modal for Dropdown */}
      <Modal
        visible={isModalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleClose}
        statusBarTranslucent={Platform.OS === 'android'}>
        <TouchableWithoutFeedback onPress={handleClose}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <Animated.View
                style={[
                  styles.modalContent,
                  getDropdownPosition(),
                  // Enhanced cross-platform modal styling
                  Platform.OS === 'ios' && {
                    shadowColor: '#000',
                    shadowOffset: {
                      width: 0,
                      height: scale(4),
                    },
                    shadowOpacity: 0.15,
                    shadowRadius: scale(8),
                  },
                  Platform.OS === 'android' && {
                    elevation: 8,
                  },
                  {
                    opacity: dropdownIconRotation,
                    transform: [
                      {
                        scaleY: dropdownIconRotation.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.8, 1],
                        }),
                      },
                    ],
                  },
                ]}>
                <FlatList
                  data={data}
                  keyExtractor={item => item.id.toString()}
                  renderItem={renderDropdownItem}
                  style={styles.dropdownList}
                  showsVerticalScrollIndicator={false}
                  bounces={Platform.OS === 'ios'}
                  testID="dropdown-list"
                  keyboardShouldPersistTaps="handled"
                />
              </Animated.View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

FloatingDropdown.propTypes = {
  data: PropTypes.array.isRequired,
  selectedValue: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onValueChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  containerStyle: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  style: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  buttonStyle: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  optionStyle: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  errorMessage: PropTypes.string,
  isShowIcon: PropTypes.bool,
  icon: PropTypes.node,
  iconStyle: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  iconPress: PropTypes.func,
  isShowIconLeft: PropTypes.bool,
  iconLeft: PropTypes.node,
  iconPressLeft: PropTypes.func,
  borderColor: PropTypes.string,
  backgroundColor: PropTypes.string,
  hideDefaultIcon: PropTypes.bool,
  disabled: PropTypes.bool,
  maxHeight: PropTypes.number,
  testID: PropTypes.string,
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  inputContainer: {
    height: scale(46),
    justifyContent: 'center',
    borderRadius: Platform.OS === 'ios' ? scale(10) : scale(8),
    borderWidth: Platform.OS === 'ios' ? StyleSheet.hairlineWidth : scale(1),
    ...Theme.flexRow,
    paddingRight: scale(16),
    paddingLeft: 0,
    minHeight: scale(44), // Accessibility touch target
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
  button: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: scale.font(15),
    fontFamily: 'Mulish-SemiBold',
  },
  iconView: {
    width: scale(24),
    height: scale(24),
    marginRight: scale(-10),
    ...Theme.center,
  },
  iconLeftView: {
    width: scale(24),
    height: scale(24),
    ...Theme.center,
    marginLeft: scale(16),
    marginRight: scale(8),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  modalContent: {
    position: 'absolute',
    backgroundColor: '#fff',
    borderRadius: Platform.OS === 'ios' ? scale(10) : scale(8),
    overflow: 'hidden',
  },
  dropdownList: {
    flexGrow: 0,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: scale(15),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#f0f0f0',
    minHeight: scale(44), // Accessibility touch target
  },
  selectedOption: {
    backgroundColor: Platform.OS === 'ios' ? '#f0f8ff' : '#e3f2fd',
  },
  disabledOption: {
    backgroundColor: '#c4c7caff',
    opacity: 0.5,
  },
  optionText: {
    fontSize: scale.font(16),
    color: '#000',
    flex: 1,
    fontFamily: Platform.OS === 'ios' ? 'Mulish-Regular' : 'Mulish-Regular',
  },
  selectedOptionText: {
    fontFamily: Platform.OS === 'ios' ? 'Mulish-SemiBold' : 'Mulish-Medium',
  },
  checkIcon: {
    marginLeft: scale(8),
  },
  errorText: {
    marginTop: scale(4),
    fontSize: scale.font(12),
    color: Colors.Red,
    fontFamily: 'Mulish-Regular',
  },
});

export default FloatingDropdown;
