'use client';

import {View, Text, StyleSheet, Platform} from 'react-native';
import {ClassicRadioButton} from '@components/ClassicRadioButton';
import {Colors} from '@configs';
import {useTheme} from '@configs/Theme';
import scale from '@utils/scale';

export const ClassicRadioGroup = ({
  items,
  selectedValue,
  onSelectionChange,
  title,
  titleStyle,
  containerStyle,
  textStyle,
  disabled = false,
  allowDeselect = false,
  testID,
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
          ]}>
          {title}
        </Text>
      )}
      <View style={styles.radioList}>
        {items.map(item => (
          <ClassicRadioButton
            key={item.id}
            item={item}
            isSelected={selectedValue === item.id}
            onPress={handlePress}
            disabled={disabled}
            textStyle={textStyle}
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
  radioList: {
    flexDirection: 'column',
  },
});
