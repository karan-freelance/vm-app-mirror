import React from 'react';
import {StyleSheet, View, TextInput, Platform} from 'react-native';
import Text from '@components/Text';
import scale from '@utils/scale';
import {Colors} from '@configs';
import {useTheme} from '@configs/Theme';

const DaysQtyField = ({daysValue, qtyValue, onDaysChange, inputRef}) => {
  const {theme} = useTheme();

  const bgColor = theme?.backgroundItem || theme?.background || '#F8F9FA';

  return (
    <View style={styles.daysQtyColumn}>
      <View style={styles.labelsRow}>
        <Text style={styles.daysLabelText}>Days</Text>
        <Text style={styles.qtyLabelText}>Qty</Text>
      </View>
      <View
        style={[
          styles.daysQtyWrap,
          {
            borderColor: Colors.GrayBlue,
            backgroundColor: bgColor,
          },
          Platform.OS === 'ios' && {
            borderWidth: StyleSheet.hairlineWidth * 2,
          },
        ]}>
        {/* Days Input */}
        <TextInput
          ref={inputRef}
          style={[
            styles.daysInput,
            {
              color: theme?.text || '#333',
            },
          ]}
          value={daysValue}
          onChangeText={onDaysChange}
          keyboardType="numeric"
          selectTextOnFocus
          placeholder=""
          placeholderTextColor="transparent"
        />

        <View style={styles.divider} />

        {/* Qty Input - Read Only */}
        <TextInput
          style={[
            styles.qtyInput,
            {
              color: theme?.text || '#999',
            },
          ]}
          value={qtyValue}
          editable={false}
          placeholder=""
          placeholderTextColor="transparent"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  daysQtyColumn: {
    flex: 1,
    marginRight: scale(8),
  },
  labelsRow: {
    flexDirection: 'row',
    marginBottom: scale(4),
    height: scale(20),
    alignItems: 'center',
  },
  daysLabelText: {
    flex: 0.5,
    fontSize: scale.font(12),
    color: Colors.GrayBlue,
    fontFamily: 'Mulish-SemiBold',
    textAlign: 'center',
  },
  qtyLabelText: {
    flex: 0.5,
    fontSize: scale.font(12),
    color: Colors.GrayBlue,
    fontFamily: 'Mulish-SemiBold',
    marginLeft: scale(1),
    textAlign: 'center',
  },
  daysQtyWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: scale(8),
    backgroundColor: '#fff',
    height: scale(48),
  },
  daysInput: {
    flex: 0.5,
    fontSize: scale.font(16),
    paddingHorizontal: scale(12),
    paddingVertical: scale(12),
    fontFamily: 'Mulish-SemiBold',
    color: '#333',
  },
  divider: {
    width: 1,
    height: scale(28),
    backgroundColor: '#e5e7eb',
  },
  qtyInput: {
    flex: 0.5,
    fontSize: scale.font(16),
    paddingHorizontal: scale(12),
    paddingVertical: scale(12),
    fontFamily: 'Mulish-SemiBold',
    color: '#999',
  },
});

export default DaysQtyField;
