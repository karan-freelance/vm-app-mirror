'use client';

import {TouchableOpacity, Text, StyleSheet, Platform} from 'react-native';
import {Colors} from '@configs';
import {useTheme} from '@configs/Theme';
import scale from '@utils/scale';

export const CheckboxButton = ({
  item,
  isSelected,
  onPress,
  disabled = false,
  buttonStyle,
  selectedButtonStyle,
  textStyle,
  selectedTextStyle,
  testID,
}) => {
  const {theme} = useTheme();

  const handlePress = () => {
    if (!disabled) {
      onPress(item.id);
    }
  };

  const getButtonStyle = () => {
    const baseStyle = [styles.button];

    if (isSelected) {
      baseStyle.push(styles.selectedButton);
      baseStyle.push({backgroundColor: theme.primary || Colors.primary});
      if (selectedButtonStyle) baseStyle.push(selectedButtonStyle);
    } else {
      baseStyle.push(styles.unselectedButton);
      baseStyle.push({
        backgroundColor: theme.backgroundItem || Colors.background,
        borderColor: theme.lineColor || Colors.border,
      });
      if (buttonStyle) baseStyle.push(buttonStyle);
    }

    if (disabled) {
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

    if (disabled) {
      baseStyle.push(styles.disabledText);
    }

    return baseStyle;
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={handlePress}
      activeOpacity={disabled ? 1 : 0.7}
      disabled={disabled}
      testID={testID || `checkbox-button-${item.id}`}
      accessibilityLabel={item.name}
      accessibilityRole="button"
      accessibilityState={{selected: isSelected, disabled}}>
      <Text style={getTextStyle()} numberOfLines={1}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: scale(16),
    paddingVertical: scale(8),
    borderRadius: scale(20),
    marginHorizontal: scale(4),
    marginVertical: scale(4),
    minHeight: scale(36),
    justifyContent: 'center',
    alignItems: 'center',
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
    borderWidth: Platform.OS === 'ios' ? StyleSheet.hairlineWidth : scale(1),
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
});
