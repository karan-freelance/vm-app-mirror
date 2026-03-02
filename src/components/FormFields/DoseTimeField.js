import React, {useState, useRef, useEffect} from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  Platform,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import Text from '@components/Text';
import scale from '@utils/scale';
import {Colors} from '@configs';
import {useTheme} from '@configs/Theme';

// Helper function to generate time options based on dose type
const getTimeOptions = doseType => {
  let startHour, endHour;

  switch (doseType) {
    case 'morning':
      startHour = 4;
      endHour = 10;
      break;
    case 'noon':
      startHour = 10;
      endHour = 16;
      break;
    case 'evening':
      startHour = 16;
      endHour = 21;
      break;
    case 'night':
      return [
        {id: '21', name: '09 PM'},
        {id: '22', name: '10 PM'},
        {id: '23', name: '11 PM'},
        {id: '00', name: '12 AM'},
        {id: '01', name: '01 AM'},
        {id: '02', name: '02 AM'},
        {id: '03', name: '03 AM'},
        {id: '04', name: '04 AM'},
      ];
    default:
      return [];
  }

  const options = [];
  for (let hour = startHour; hour <= endHour; hour++) {
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    const displayHourPadded =
      displayHour < 10 ? `0${displayHour}` : displayHour;
    const timeId = hour.toString();
    options.push({
      id: timeId,
      name: `${displayHourPadded} ${period}`,
    });
  }
  return options;
};

const getDoseLabel = doseType => {
  if (doseType === 'morning') return 'M';
  if (doseType === 'noon') return 'A';
  if (doseType === 'evening') return 'E';
  return 'N';
};

const getTimeDisplay = (doseType, raw) => {
  const v = raw || '';
  const opt = getTimeOptions(doseType).find(x => String(x.id) === String(v));
  return opt?.name || v || 'Time';
};

const DoseTimeField = ({
  doseType,
  doseValue,
  timeValue,
  onDoseChange,
  onTimeChange,
  onTimePress,
  inputRef,
  maxLength,
}) => {
  const {theme} = useTheme();

  const bgColor = theme?.backgroundItem || theme?.background || '#F8F9FA';

  const getBorderColor = () => {
    return Colors.GrayBlue;
  };

  return (
    <View style={styles.doseTimeColumn}>
      <View style={[styles.labelsRow, {backgroundColor: bgColor}]}>
        <Text style={styles.doseLabelText}>{getDoseLabel(doseType)}</Text>
        <Text style={styles.timeLabelText}>Time</Text>
      </View>
      <View
        style={[
          styles.doseTimeWrap,
          {
            borderColor: getBorderColor(),
            backgroundColor: bgColor,
          },
          Platform.OS === 'ios' && {
            borderWidth: StyleSheet.hairlineWidth * 2,
          },
        ]}>
        {/* Dose Input */}
        <TextInput
          ref={inputRef}
          style={[
            styles.doseTimeLeftInput,
            {
              color: theme?.text || '#333',
            },
          ]}
          value={doseValue}
          onChangeText={onDoseChange}
          keyboardType="numeric"
          selectTextOnFocus
          placeholder=""
          placeholderTextColor="transparent"
          maxLength={maxLength || 3}
        />

        <View style={styles.doseTimeDivider} />

        <TouchableOpacity
          style={styles.doseTimeRightPress}
          activeOpacity={0.8}
          onPress={() => {
            onTimePress?.({
              doseType,
              options: getTimeOptions(doseType),
              selected: timeValue || '',
            });
          }}>
          <Text
            style={[
              styles.doseTimeRightText,
              {
                color: theme?.text || '#333',
              },
            ]}>
            {getTimeDisplay(doseType, timeValue)}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  doseTimeColumn: {
    flex: 1,
    marginRight: scale(8),
  },
  labelsRow: {
    // position: 'absolute',
    // top: -scale(9),
    // left: scale(2),
    flexDirection: 'row',
    zIndex: 5,
    paddingHorizontal: scale(4),
    borderRadius: scale(6),
  },
  doseLabelText: {
    flex: 0.6,
    fontSize: scale.font(11),
    color: Colors.GrayBlue,
    fontFamily: 'Mulish-SemiBold',
    textAlign: 'center',
    marginRight: scale(12),
  },
  timeLabelText: {
    flex: 1,
    fontSize: scale.font(11),
    color: Colors.GrayBlue,
    fontFamily: 'Mulish-SemiBold',
    marginLeft: scale(1),
    textAlign: 'center',
  },
  doseTimeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: scale(8),
    backgroundColor: '#fff',
    height: scale(48),
    paddingTop: scale(4),
    overflow: 'hidden',
  },
  doseTimeLeftInput: {
    flex: 0.6,
    fontSize: scale.font(14),
    paddingHorizontal: scale(12),
    paddingVertical: scale(12),
    fontFamily: 'Mulish-SemiBold',
    color: '#333',
  },
  doseTimeDivider: {
    width: 1,
    height: scale(28),
    alignSelf: 'center',
    backgroundColor: '#e5e7eb',
  },
  doseTimeRightPress: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: scale(12),
    paddingVertical: scale(12),
  },
  doseTimeRightText: {
    fontSize: scale.font(14),
    fontFamily: 'Mulish-SemiBold',
    color: '#333',
  },
});

export default DoseTimeField;
