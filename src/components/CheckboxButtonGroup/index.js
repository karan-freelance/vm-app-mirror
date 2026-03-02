'use client';

import {StyleSheet, Platform, View} from 'react-native';
import {CheckboxButton} from '@components/CheckboxButton';
import {Colors} from '@configs';
import {useTheme} from '@configs/Theme';
import scale from '@utils/scale';
import Text from '@components/Text';

export const CheckboxButtonGroup = ({
  items,
  selectedValues,
  onSelectionChange,
  multiSelect = true,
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
  testID,
  marginTop,
}) => {
  const {theme} = useTheme();

  const handlePress = id => {
    if (disabled) return;

    let newSelectedValues = [];

    if (multiSelect) {
      // Multi-select mode
      if (selectedValues.includes(id)) {
        newSelectedValues = selectedValues.filter(value => value !== id);
      } else {
        newSelectedValues = [...selectedValues, id];
      }
    } else {
      // Single-select mode
      newSelectedValues = selectedValues.includes(id) ? [] : [id];
    }

    onSelectionChange(newSelectedValues);
  };

  return (
    <View style={[styles.container, containerStyle]} testID={testID}>
      {title && (
        <Text
          style={[
            styles.title,
            {color: theme.text || Colors.text},
            titleStyle,
            {marginTop: scale(marginTop) || 0},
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
          <CheckboxButton
            key={item.id}
            item={item}
            isSelected={selectedValues.includes(item.id)}
            onPress={handlePress}
            disabled={disabled}
            buttonStyle={buttonStyle}
            selectedButtonStyle={selectedButtonStyle}
            textStyle={textStyle}
            selectedTextStyle={selectedTextStyle}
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
    marginBottom: scale(8),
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
