import React, {useCallback, useState} from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
  Platform,
} from 'react-native';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import {AppointmentSlot} from '../../types';

interface AppointmentSlotPickerProps {
  slots: AppointmentSlot[];
  disabled?: boolean;
  onSelect: (slot: AppointmentSlot) => void;
}

export const AppointmentSlotPicker = ({
  slots,
  disabled = false,
  onSelect,
}: AppointmentSlotPickerProps) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const handlePress = useCallback(
    (slot: AppointmentSlot) => {
      if (disabled) {
        return;
      }
      setSelectedIndex(slot.index);
      onSelect(slot);
    },
    [disabled, onSelect],
  );

  return (
    <View style={styles.grid}>
      {slots.map(slot => {
        const isSelected = selectedIndex === slot.index;
        return (
          <View key={slot.index} style={styles.cell}>
            <TouchableOpacity
              style={[
                styles.slotButton,
                isSelected && styles.slotButtonSelected,
                disabled && styles.slotButtonDisabled,
              ]}
              onPress={() => handlePress(slot)}
              disabled={disabled}
              activeOpacity={0.7}>
              <Text
                style={[
                  styles.slotLabel,
                  isSelected && styles.slotLabelSelected,
                ]}
                numberOfLines={1}>
                {slot.label}
              </Text>
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: scale(12),
    marginHorizontal: scale(-4),
  },
  cell: {
    width: '33.33%',
    paddingHorizontal: scale(4),
    marginBottom: scale(8),
  },
  slotButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.Isabelline,
    borderRadius: scale(8),
    paddingVertical: scale(10),
    paddingHorizontal: scale(4),
    borderWidth: Platform.OS === 'ios' ? StyleSheet.hairlineWidth : scale(1),
    borderColor: Colors.Platinum,
  },
  slotButtonSelected: {
    backgroundColor: Colors.LogoColor,
    borderColor: Colors.LogoColor,
  },
  slotButtonDisabled: {
    opacity: 0.6,
  },
  slotLabel: {
    fontSize: scale.font(12),
    fontFamily: 'Mulish-Regular',
    color: Colors.Dark,
    textAlign: 'center',
  },
  slotLabelSelected: {
    color: Colors.White,
    fontFamily: 'Mulish-SemiBold',
  },
});
