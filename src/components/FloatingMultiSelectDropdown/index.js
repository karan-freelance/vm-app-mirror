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
  ScrollView,
} from 'react-native';
import {Colors} from '@configs';
import Theme from '@style/Theme';
import {useTheme} from '@configs/Theme';
import PropTypes from 'prop-types';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import scale from '@utils/scale';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const FloatingMultiSelectDropdown = ({
  data,
  selectedValues = [],
  onValueChange,
  placeholder,
  containerStyle,
  style,
  buttonStyle,
  optionStyle,
  errorMessage,
  isShowIcon,
  icon,
  iconStyle,
  iconPress,
  isShowIconLeft,
  iconLeft,
  iconPressLeft,
  borderColor,
  backgroundColor,
  hideDefaultIcon = false,
  disabled = false,
  maxHeight = 250,
  testID,
  chipStyle,
  chipTextStyle,
  maxChipsToShow = 3,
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
    new Animated.Value(selectedValues.length > 0 ? 1 : 0),
  ).current;
  const dropdownIconRotation = useRef(new Animated.Value(0)).current;
  const dropdownRef = useRef(null);

  // Use the provided backgroundColor or fall back to theme background
  const bgColor =
    backgroundColor || theme.backgroundItem || theme.background || '#F8F9FA';

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: isFocused || selectedValues.length > 0 ? 1 : 0,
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
    selectedValues.length,
    animatedValue,
    isModalVisible,
    dropdownIconRotation,
  ]);

  useEffect(() => {
    // Update animation when selectedValues changes
    if (selectedValues.length > 0) {
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
  }, [selectedValues.length]);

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
    const newSelectedValues = selectedValues.includes(value)
      ? selectedValues.filter(item => item !== value)
      : [...selectedValues, value];

    onValueChange(newSelectedValues);
  };

  const handleRemoveChip = valueToRemove => {
    const newSelectedValues = selectedValues.filter(
      item => item !== valueToRemove,
    );
    onValueChange(newSelectedValues);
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

  const getSelectedItems = () => {
    return data.filter(item => selectedValues.includes(item.id));
  };

  const renderChip = (item, index) => {
    return (
      <View key={item.id} style={[styles.chip, chipStyle]}>
        <Text
          style={[styles.chipText, chipTextStyle, {color: Colors.White}]}
          numberOfLines={1}>
          {item.name}
        </Text>
        <TouchableOpacity
          onPress={() => handleRemoveChip(item.id)}
          style={styles.chipRemove}
          hitSlop={{top: 5, bottom: 5, left: 5, right: 5}}>
          <MaterialIcons
            name="close"
            size={scale.font(14)}
            color={theme.text}
          />
        </TouchableOpacity>
      </View>
    );
  };

  const renderSelectedContent = () => {
    const selectedItems = getSelectedItems();

    if (selectedItems.length === 0) {
      return null;
    }

    const visibleItems = selectedItems.slice(0, maxChipsToShow);
    const remainingCount = selectedItems.length - maxChipsToShow;

    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsContainer}
        contentContainerStyle={styles.chipsContent}>
        {visibleItems.map((item, index) => renderChip(item, index))}
        {remainingCount > 0 && (
          <View style={[styles.chip, styles.remainingChip, chipStyle]}>
            <Text style={[styles.chipText, chipTextStyle, {color: theme.text}]}>
              +{remainingCount}
            </Text>
          </View>
        )}
      </ScrollView>
    );
  };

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
    const isSelected = selectedValues.includes(item.id);
    const isLastItem = index === data.length - 1;

    return (
      <TouchableOpacity
        style={[
          styles.option,
          optionStyle,
          isSelected && styles.selectedOption,
          isLastItem && {borderBottomWidth: 0},
        ]}
        onPress={() => handleSelect(item.id)}
        activeOpacity={0.7}
        testID={`dropdown-item-${item.id}`}
        accessibilityLabel={item.name}
        accessibilityRole="button">
        <Text
          style={[
            styles.optionText,
            isSelected && styles.selectedOptionText,
            {color: isSelected ? theme.primary : theme.text},
          ]}
          numberOfLines={1}>
          {item.name}
        </Text>
        {isSelected && (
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
            minHeight: selectedValues.length > 0 ? scale(60) : scale(46),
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
              paddingTop: selectedValues.length > 0 ? scale(12) : scale(6),
              paddingBottom: scale(6),
            },
          ]}
          onPress={handlePress}
          activeOpacity={disabled ? 1 : 0.7}
          disabled={disabled}
          testID={testID}
          accessibilityLabel={`${selectedValues.length} items selected`}
          accessibilityHint="Tap to open dropdown menu"
          accessibilityRole="button">
          {renderSelectedContent()}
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

FloatingMultiSelectDropdown.propTypes = {
  data: PropTypes.array.isRequired,
  selectedValues: PropTypes.array,
  onValueChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  containerStyle: PropTypes.object,
  style: PropTypes.object,
  buttonStyle: PropTypes.object,
  optionStyle: PropTypes.object,
  errorMessage: PropTypes.string,
  isShowIcon: PropTypes.bool,
  icon: PropTypes.node,
  iconStyle: PropTypes.object,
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
  chipStyle: PropTypes.object,
  chipTextStyle: PropTypes.object,
  maxChipsToShow: PropTypes.number,
};

FloatingMultiSelectDropdown.defaultProps = {
  data: [],
  selectedValues: [],
  placeholder: 'Select...',
  isShowIcon: false,
  isShowIconLeft: false,
  hideDefaultIcon: false,
  disabled: false,
  maxHeight: 250,
  maxChipsToShow: 3,
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  inputContainer: {
    minHeight: scale(46),
    justifyContent: 'center',
    borderRadius: Platform.OS === 'ios' ? scale(10) : scale(8),
    borderWidth: Platform.OS === 'ios' ? StyleSheet.hairlineWidth : scale(1),
    ...Theme.flexRow,
    paddingRight: scale(16),
    paddingLeft: 0,
    alignItems: 'flex-start',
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
    minHeight: scale(44),
    justifyContent: 'flex-start',
  },
  chipsContainer: {
    flexGrow: 0,
    maxHeight: scale(80),
  },
  chipsContent: {
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    flexDirection: 'row',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.LogoColor,
    borderRadius: scale(16),
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    marginRight: scale(6),
    marginBottom: scale(4),
    maxWidth: scale(120),
  },
  remainingChip: {
    backgroundColor: '#e0e0e0',
  },
  chipText: {
    fontSize: scale.font(12),
    color: Colors.White,
    fontFamily: 'Mulish-Medium',
    flex: 1,
  },
  chipRemove: {
    marginLeft: scale(4),
    padding: scale(2),
  },
  iconView: {
    width: scale(24),
    height: scale(24),
    ...Theme.center,
    alignSelf: 'flex-start',
    marginTop: scale(11),
  },
  iconLeftView: {
    width: scale(24),
    height: scale(24),
    ...Theme.center,
    marginLeft: scale(16),
    marginRight: scale(8),
    alignSelf: 'flex-start',
    marginTop: scale(11),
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
    minHeight: scale(44),
  },
  selectedOption: {
    backgroundColor: Platform.OS === 'ios' ? '#f0f8ff' : '#e3f2fd',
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

export default FloatingMultiSelectDropdown;
