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
} from 'react-native';
import {Colors} from '@configs';
import Theme from '@style/Theme';
import {useTheme} from '@configs/Theme';
import PropTypes from 'prop-types';

const FloatingDropdown = ({
  data,
  selectedValue,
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
}) => {
  const {theme} = useTheme();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const animatedValue = useRef(
    new Animated.Value(selectedValue ? 1 : 0),
  ).current;

  // Use the provided backgroundColor or fall back to theme background
  const bgColor =
    backgroundColor || theme.backgroundItem || theme.background || '#F8F9FA';

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: isFocused || selectedValue ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isFocused, selectedValue, animatedValue]);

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

  const handleSelect = value => {
    onValueChange(value);
    setIsModalVisible(false);
    setIsFocused(false);
  };

  const handlePress = () => {
    setIsModalVisible(true);
    setIsFocused(true);
  };

  const handleClose = () => {
    setIsModalVisible(false);
    setIsFocused(false);
  };

  const selectedItem = data.find(item => item.id === selectedValue);
  const displayText = selectedItem ? selectedItem.name : '';

  return (
    <View style={[styles.container, containerStyle]}>
      <View
        style={[
          styles.inputContainer,
          {
            borderColor: getBorderColor(),
            backgroundColor: bgColor,
          },
          style,
          // iOS-specific border adjustments
          Platform.OS === 'ios' && {
            borderWidth: StyleSheet.hairlineWidth * 2,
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

        <TouchableOpacity
          style={[
            styles.button,
            buttonStyle,
            {
              paddingLeft: isShowIconLeft ? 0 : 16,
            },
          ]}
          onPress={handlePress}
          activeOpacity={0.7}>
          <Text
            style={[
              styles.buttonText,
              {
                color: displayText ? theme.text : Colors.GrayBlue,
                paddingTop: 16,
              },
            ]}>
            {displayText}
          </Text>
        </TouchableOpacity>

        {isShowIcon && !!icon && (
          <TouchableOpacity
            style={[styles.iconView, iconStyle]}
            onPress={iconPress || handlePress}
            disabled={!iconPress && !handlePress}>
            {icon}
          </TouchableOpacity>
        )}
      </View>

      {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

      {/* Modal for Dropdown */}
      <Modal
        visible={isModalVisible}
        transparent
        animationType="slide"
        onRequestClose={handleClose}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={handleClose}>
          <View
            style={styles.modalContent}
            onStartShouldSetResponder={() => true}
            onTouchEnd={e => e.stopPropagation()}>
            <FlatList
              data={data}
              keyExtractor={item => item.id.toString()}
              renderItem={({item}) => (
                <TouchableOpacity
                  style={[styles.option, optionStyle]}
                  onPress={() => handleSelect(item.id)}>
                  <Text style={styles.optionText}>{item.name}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

FloatingDropdown.propTypes = {
  data: PropTypes.array.isRequired,
  selectedValue: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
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
};

FloatingDropdown.defaultProps = {
  data: [],
  selectedValue: '',
  placeholder: 'Select...',
  isShowIcon: false,
  isShowIconLeft: false,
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
  button: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 15,
    fontFamily: 'Mulish-SemiBold',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    maxHeight: '60%',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
  },
  option: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  optionText: {
    fontSize: 16,
    color: '#000',
  },
  errorText: {
    marginTop: 4,
    fontSize: 12,
    color: Colors.Red,
    fontFamily: 'Mulish-Regular',
  },
});

export default FloatingDropdown;
