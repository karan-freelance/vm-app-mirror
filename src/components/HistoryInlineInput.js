'use client';

import React from 'react';
import {View, TextInput, StyleSheet} from 'react-native';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';

/**
 * Inline "fill in the blank" UI: label on left, underlined TextInput on right.
 * e.g. "X-Ray: _________"
 */
export default function HistoryInlineInput({
  label,
  value,
  onChangeText,
  placeholder = '',
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value || ''}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.GrayBlue}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(8),
  },
  label: {
    fontSize: scale.font(14),
    color: Colors.Black,
    marginRight: scale(8),
    minWidth: scale(80),
  },
  input: {
    flex: 1,
    fontSize: scale.font(14),
    color: Colors.Black,
    paddingVertical: scale(6),
    borderBottomWidth: 1,
    borderBottomColor: Colors.GrayBlue,
    minWidth: 0,
  },
});
