'use client';

import React from 'react';
import {View, TouchableOpacity, StyleSheet, Platform} from 'react-native';
import Text from '@components/Text';
import {Colors} from '@configs';
import {useTheme} from '@configs/Theme';
import scale from '@utils/scale';

/**
 * Pill-style option buttons. Same look as SymptomsSection RadioButtonGroup.
 * mode: 'single' (RADIO) or 'multi' (CHECKBOX).
 * value: for single = selected id (or null), for multi = array of ids.
 * options: [ { id, name } ] (from master options: id, label -> name)
 */
export function HistoryOptionPills({
  options = [],
  mode = 'single',
  value,
  onChange,
  horizontal = true,
}) {
  const {theme} = useTheme();
  const selectedSet = Array.isArray(value) ? new Set(value) : new Set(value ? [value] : []);

  const handlePress = id => {
    if (mode === 'single') {
      onChange(selectedSet.has(id) ? null : id);
    } else {
      const next = new Set(selectedSet);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      onChange(Array.from(next));
    }
  };

  const containerStyle = horizontal
    ? styles.horizontalContainer
    : styles.verticalContainer;

  return (
    <View style={containerStyle}>
      {options.map(opt => {
        const id = opt.id ?? opt.option_id;
        const name = opt.name ?? opt.label ?? '';
        const isSelected = selectedSet.has(id);
        return (
          <TouchableOpacity
            key={id}
            style={[
              styles.pill,
              isSelected && {
                backgroundColor: theme.primary || Colors.LogoColor,
                borderColor: theme.primary || Colors.LogoColor,
              },
            ]}
            onPress={() => handlePress(id)}
            activeOpacity={0.7}>
            <Text
              style={[styles.pillText, isSelected && styles.pillTextSelected]}
              numberOfLines={1}>
              {name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  horizontalContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: scale(6),
  },
  verticalContainer: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  pill: {
    paddingVertical: scale(6),
    paddingHorizontal: scale(12),
    borderRadius: scale(6),
    borderWidth: Platform.OS === 'ios' ? StyleSheet.hairlineWidth : scale(1),
    backgroundColor: Colors.background || '#f5f5f5',
    borderColor: Colors.border || '#e0e0e0',
    marginVertical: scale(2),
    marginRight: scale(4),
  },
  pillText: {
    fontSize: scale.font(12),
    color: Colors.Black,
  },
  pillTextSelected: {
    color: '#FFFFFF',
  },
});
