import {TouchableOpacity, Text, View, StyleSheet, Platform} from 'react-native';
import {Colors} from '@configs';
import {useTheme} from '@configs/Theme';
import scale from '@utils/scale';

export const ClassicRadioButton = ({
  item,
  isSelected,
  onPress,
  disabled = false,
  textStyle,
  testID,
}) => {
  const {theme} = useTheme();

  const handlePress = () => {
    if (!disabled && !item.disabled) {
      onPress(item.id);
    }
  };

  const isDisabled = disabled || item.disabled;

  return (
    <TouchableOpacity
      style={[styles.container, isDisabled && styles.disabledContainer]}
      onPress={handlePress}
      activeOpacity={isDisabled ? 1 : 0.7}
      disabled={isDisabled}
      testID={testID || `classic-radio-${item.id}`}
      accessibilityLabel={item.label}
      accessibilityRole="radio"
      accessibilityState={{selected: isSelected, disabled: isDisabled}}>
      <View style={styles.radioContainer}>
        <View
          style={[
            styles.radioOuter,
            {
              borderColor: isSelected
                ? theme.primary || Colors.primary
                : isDisabled
                ? Colors.border
                : theme.lineColor || Colors.border,
            },
            isSelected && {
              borderColor: theme.primary || Colors.primary,
              borderWidth: scale(2),
            },
          ]}>
          {isSelected && (
            <View
              style={[
                styles.radioInner,
                {backgroundColor: theme.primary || Colors.primary},
              ]}
            />
          )}
        </View>
      </View>
      <Text
        style={[
          styles.label,
          {
            color: isDisabled ? Colors.border : theme.text || Colors.text,
          },
          textStyle,
        ]}
        numberOfLines={2}>
        {item.label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scale(8),
    paddingHorizontal: scale(4),
    minHeight: scale(44),
  },
  disabledContainer: {
    opacity: 0.6,
  },
  radioContainer: {
    marginRight: scale(12),
  },
  radioOuter: {
    width: scale(20),
    height: scale(20),
    borderRadius: scale(10),
    borderWidth: scale(2),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  radioInner: {
    width: scale(10),
    height: scale(10),
    borderRadius: scale(5),
  },
  label: {
    fontSize: scale.font(16),
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
    fontWeight: Platform.OS === 'ios' ? '400' : 'normal',
    flex: 1,
  },
});
