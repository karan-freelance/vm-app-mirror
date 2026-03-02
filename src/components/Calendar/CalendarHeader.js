import React from 'react';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import {Colors} from '@configs';
import Text from '@components/Text';
import Icon from '@components/Icon';
import scale from '@utils/scale';
import Theme from '@style/Theme';

const CalendarHeader = ({
  currentMonth,
  onPressMonth,
  viewMode,
  onToggleViewMode,
  onPressAdd,
  theme,
}) => {
  return (
    <View style={styles.headerTop}>
      <View style={styles.monthNavigation}>
        <TouchableOpacity onPress={() => onPressMonth('prev')}>
          <Icon
            name="chevron-left"
            iconType="Feather"
            size={scale(20)}
            color={theme.text}
          />
        </TouchableOpacity>
        <Text
          size={scale(16)}
          lineHeight={scale(20)}
          color={theme.text}
          bold
          marginHorizontal={scale(16)}>
          {currentMonth}
        </Text>
        <TouchableOpacity onPress={() => onPressMonth('next')}>
          <Icon
            name="chevron-right"
            iconType="Feather"
            size={scale(20)}
            color={theme.text}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.headerRight}>
        <TouchableOpacity
          style={[
            styles.viewToggleButton,
            {
              backgroundColor: theme.backgroundItem,
              borderColor: Colors.Platinum,
            },
          ]}
          onPress={onToggleViewMode}>
          <Icon
            name={viewMode === 'grid' ? 'list' : 'grid'}
            iconType="Feather"
            size={18}
            color={Colors.LogoColor}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.addButton, {backgroundColor: Colors.LogoColor}]}
          onPress={onPressAdd}>
          <Icon name="plus" iconType="Feather" size={16} color={Colors.White} />
          <Text size={13} lineHeight={16} white bold marginLeft={4}>
            Add
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerTop: {
    ...Theme.flexRowSpace,
    marginBottom: scale(16),
  },
  monthNavigation: {
    ...Theme.flexRowCenter,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewToggleButton: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(8),
    borderWidth: 1,
    ...Theme.center,
    marginRight: scale(8),
  },
  addButton: {
    height: scale(40),
    paddingHorizontal: scale(12),
    borderRadius: scale(8),
    ...Theme.flexRowCenter,
  },
});

export default CalendarHeader;
