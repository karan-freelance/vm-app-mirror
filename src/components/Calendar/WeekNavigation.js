import React, {useRef, useEffect} from 'react';
import {View, StyleSheet, ScrollView, TouchableOpacity} from 'react-native';
import {Colors} from '@configs';
import Text from '@components/Text';
import Icon from '@components/Icon';
import scale from '@utils/scale';
import Theme from '@style/Theme';

const WeekNavigation = ({
  weekDays,
  selectedDate,
  onPressDate,
  onPressWeek,
  theme,
}) => {
  const scrollViewRef = useRef(null);

  useEffect(() => {
    const selectedIndex = weekDays.findIndex(
      item =>
        selectedDate.getDate() === item.date &&
        selectedDate.getMonth() === item.fullDate.getMonth() &&
        selectedDate.getFullYear() === item.fullDate.getFullYear(),
    );

    if (selectedIndex !== -1 && scrollViewRef.current) {
      const dayButtonWidth = scale(60);
      const dayButtonMargin = scale(12);
      const scrollPosition = selectedIndex * (dayButtonWidth + dayButtonMargin);

      setTimeout(() => {
        scrollViewRef.current?.scrollTo({
          x: scrollPosition,
          animated: true,
        });
      }, 100);
    }
  }, [selectedDate, weekDays]);

  const renderWeekDay = item => {
    const isSelected =
      selectedDate.getDate() === item.date &&
      selectedDate.getMonth() === item.fullDate.getMonth() &&
      selectedDate.getFullYear() === item.fullDate.getFullYear();

    return (
      <TouchableOpacity
        key={`${item.day}-${item.date}`}
        style={[
          styles.dayButton,
          {
            backgroundColor: isSelected
              ? Colors.LogoColor
              : theme.backgroundItem,
            borderColor: isSelected ? Colors.LogoColor : Colors.Platinum,
          },
        ]}
        onPress={() => onPressDate(item.fullDate)}>
        <Text
          size={11}
          lineHeight={14}
          style={{color: isSelected ? Colors.White : Colors.Black}}
          medium>
          {item.day}
        </Text>
        <Text
          size={16}
          lineHeight={20}
          style={{color: isSelected ? Colors.White : Colors.Black}}
          bold
          marginTop={4}>
          {item.date}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.weekNavigationContainer}>
      <TouchableOpacity
        onPress={() => onPressWeek('prev')}
        style={styles.weekArrow}>
        <Icon
          name="chevron-left"
          iconType="Feather"
          size={18}
          color={theme.text}
        />
      </TouchableOpacity>

      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.weekScroll}
        contentContainerStyle={styles.weekContainer}>
        {weekDays.map(renderWeekDay)}
      </ScrollView>

      <TouchableOpacity
        onPress={() => onPressWeek('next')}
        style={styles.weekArrow}>
        <Icon
          name="chevron-right"
          iconType="Feather"
          size={18}
          color={theme.text}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  weekNavigationContainer: {
    ...Theme.flexDirection,
    alignItems: 'center',
    marginBottom: scale(16),
  },
  weekArrow: {
    // width: scale(32),
    // height: scale(32),
    ...Theme.center,
  },
  weekScroll: {
    flex: 1,
  },
  weekContainer: {
    // paddingHorizontal: scale(8),
  },
  dayButton: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(12),
    borderWidth: 1,
    ...Theme.center,
    marginRight: scale(8),
  },
});

export default WeekNavigation;
