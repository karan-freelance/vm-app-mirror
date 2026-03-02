'use client';

import {View, Text, StyleSheet, Platform} from 'react-native';
import {RadioButton} from '@components/RadioButton';
import {Colors} from '@configs';
import {useTheme} from '@configs/Theme';
import scale from '@utils/scale';

export const RadioButtonGroup = ({
  items,
  selectedValue,
  onSelectionChange,
  title,
  titleStyle,
  containerStyle,
  style,
  buttonStyle,
  selectedButtonStyle,
  textStyle,
  selectedTextStyle,
  horizontal = true,
  disabled = false,
  allowDeselect = false,
  showRadioIcon = true,
  testID,
  marginTop,
  customHeight,
}) => {
  const {theme} = useTheme();

  const handlePress = id => {
    if (disabled) return;

    // If allowDeselect is true and the same item is pressed, deselect it
    if (allowDeselect && selectedValue === id) {
      onSelectionChange(undefined);
    } else {
      onSelectionChange(id);
    }
  };

  return (
    <View style={[styles.container, containerStyle]} testID={testID}>
      {title && (
        <Text
          style={[
            styles.title,
            {color: theme.text || Colors.text},
            titleStyle,
            {marginTop: marginTop ? scale(marginTop) : 0},
          ]}>
          {title}
        </Text>
      )}
      <View
        style={[
          horizontal ? styles.horizontalContainer : styles.verticalContainer,
          style,
        ]}>
        {items.map(item => (
          <RadioButton
            key={item.id}
            item={item}
            isSelected={selectedValue === item.id}
            onPress={handlePress}
            disabled={disabled}
            buttonStyle={buttonStyle}
            selectedButtonStyle={selectedButtonStyle}
            textStyle={textStyle}
            selectedTextStyle={selectedTextStyle}
            showRadioIcon={showRadioIcon}
            customHeight={customHeight}
            testID={`${testID}-item-${item.id}`}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  title: {
    fontSize: scale.font(16),
    fontWeight: Platform.OS === 'ios' ? '600' : '500',
    marginBottom: scale(12),
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  horizontalContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  verticalContainer: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
});
