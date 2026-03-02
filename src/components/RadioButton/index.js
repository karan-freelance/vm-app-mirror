'use client';

import {TouchableOpacity, Text, View, StyleSheet, Platform} from 'react-native';
import {Colors} from '@configs';
import {useTheme} from '@configs/Theme';
import scale from '@utils/scale';

export const RadioButton = ({
  item,
  isSelected,
  onPress,
  disabled = false,
  buttonStyle,
  selectedButtonStyle,
  textStyle,
  selectedTextStyle,
  testID,
  showRadioIcon = true,
  customHeight,
}) => {
  const {theme} = useTheme();

  const handlePress = () => {
    if (!disabled && !item.disabled) {
      onPress(item.id);
    }
  };

  const isDisabled = disabled || item.disabled;

  const getButtonStyle = () => {
    const baseStyle = [styles.button];

    // Apply custom height if provided
    if (customHeight) {
      baseStyle.push({minHeight: customHeight, height: customHeight});
    }

    if (isSelected) {
      baseStyle.push(styles.selectedButton);
      baseStyle.push({
        backgroundColor: theme.primary || Colors.primary,
        borderColor: theme.primary || Colors.primary,
      });
      if (selectedButtonStyle) baseStyle.push(selectedButtonStyle);
    } else {
      baseStyle.push(styles.unselectedButton);
      baseStyle.push({
        backgroundColor: theme.backgroundItem || Colors.background,
        borderColor: theme.lineColor || Colors.border,
      });
      if (buttonStyle) baseStyle.push(buttonStyle);
    }

    if (isDisabled) {
      baseStyle.push(styles.disabledButton);
    }

    return baseStyle;
  };

  const getTextStyle = () => {
    const baseStyle = [styles.buttonText];

    if (isSelected) {
      baseStyle.push(styles.selectedText);
      baseStyle.push({color: '#FFFFFF'});
      if (selectedTextStyle) baseStyle.push(selectedTextStyle);
    } else {
      baseStyle.push({color: theme.text || Colors.text});
      if (textStyle) baseStyle.push(textStyle);
    }

    if (isDisabled) {
      baseStyle.push(styles.disabledText);
    }

    return baseStyle;
  };

  const getRadioIconStyle = () => {
    return [
      styles.radioIcon,
      {
        borderColor: isSelected
          ? '#FFFFFF'
          : isDisabled
          ? Colors.border
          : theme.lineColor || Colors.border,
        backgroundColor: isSelected ? '#FFFFFF' : 'transparent',
      },
    ];
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={handlePress}
      activeOpacity={isDisabled ? 1 : 0.7}
      disabled={isDisabled}
      testID={testID || `radio-button-${item.id}`}
      accessibilityLabel={item.name}
      accessibilityRole="radio"
      accessibilityState={{selected: isSelected, disabled: isDisabled}}>
      <View style={styles.buttonContent}>
        {showRadioIcon && (
          <View style={getRadioIconStyle()}>
            {isSelected && <View style={styles.radioIconInner} />}
          </View>
        )}
        <Text style={getTextStyle()} numberOfLines={1}>
          {item.name}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: scale(16),
    paddingVertical: scale(12),
    borderRadius: scale(8),
    marginHorizontal: scale(4),
    marginVertical: scale(4),
    minHeight: scale(44),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: Platform.OS === 'ios' ? StyleSheet.hairlineWidth : scale(1),
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: scale(1),
        },
        shadowOpacity: 0.1,
        shadowRadius: scale(2),
      },
      android: {
        elevation: 2,
      },
    }),
  },
  selectedButton: {
    borderWidth: scale(2),
    ...Platform.select({
      ios: {
        shadowOpacity: 0.15,
        shadowRadius: scale(3),
      },
      android: {
        elevation: 3,
      },
    }),
  },
  unselectedButton: {
    // Base styling already applied
  },
  disabledButton: {
    opacity: 0.5,
    ...Platform.select({
      ios: {
        shadowOpacity: 0,
      },
      android: {
        elevation: 0,
      },
    }),
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: scale.font(14),
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
    fontWeight: Platform.OS === 'ios' ? '500' : '400',
    textAlign: 'center',
  },
  selectedText: {
    fontWeight: Platform.OS === 'ios' ? '600' : '500',
  },
  disabledText: {
    opacity: 0.6,
  },
  radioIcon: {
    width: scale(16),
    height: scale(16),
    borderRadius: scale(8),
    borderWidth: scale(2),
    marginRight: scale(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioIconInner: {
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
    backgroundColor: 'transparent',
    borderWidth: scale(2),
    borderColor: 'transparent',
  },
});
