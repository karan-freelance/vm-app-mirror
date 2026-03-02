'use client';

import {memo, useCallback, useState, useMemo} from 'react';
import {View, StyleSheet, ScrollView, TouchableOpacity} from 'react-native';
import {Colors} from '@configs';
import Container from '@components/Layout/Container';
import Text from '@components/Text';
import {useTheme} from '@configs/Theme';
import scale from '@utils/scale';
import Theme from '@style/Theme';
import ButtonIconHeader from '@components/ButtonIconHeader';
import Icon from '@components/Icon';

const CalendarView = memo(() => {
  const {theme} = useTheme();
  const [selectedFilter, setSelectedFilter] = useState('Rooms');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  const appointments = [
    {
      room: 'Room 1',
      time: '10:00 AM',
      duration: 30,
      patientName: 'Patient Name',
    },
    {
      room: 'Room 1',
      time: '10:30 AM',
      duration: 30,
      therapyName: 'Therapy Name',
    },
    {
      room: 'Room 1',
      time: '11:00 AM',
      duration: 30,
      therapist: 'Therapist',
    },
  ];

  const currentMonth = useMemo(() => {
    const months = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    return `${months[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
  }, [currentDate]);

  const weekDays = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const startOfWeek = new Date(currentDate);
    const currentDay = startOfWeek.getDay();
    startOfWeek.setDate(startOfWeek.getDate() - currentDay);
    return Array.from({length: 7}, (_, i) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      return {
        day: days[date.getDay()],
        date: date.getDate(),
        fullDate: date,
      };
    });
  }, [currentDate]);

  const timeSlots = [
    '9:00 AM',
    '9:30 AM',
    '10:00 AM',
    '10:30 AM',
    '11:00 AM',
    '11:30 AM',
    '12:00 PM',
    '12:30 PM',
    '01:00 PM',
    '01:30 PM',
    '02:00 PM',
    '02:30 PM',
    '03:00 PM',
    '03:30 PM',
    '04:00 PM',
    '04:30 PM',
    '05:00 PM',
  ];

  const rooms = ['Room 1', 'Room 2', 'Room 3', 'Room 4', 'Room 5'];

  const onPressFilter = useCallback(filter => {
    setSelectedFilter(filter);
  }, []);

  const onPressDate = useCallback(date => {
    setSelectedDate(date);
  }, []);

  const onPressAdd = useCallback(() => {
    // Handle add appointment
  }, []);

  const onPressInfo = useCallback(() => {
    // Handle info press
  }, []);

  const onPressMonth = useCallback(direction => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      return newDate;
    });
  }, []);

  const onPressWeek = useCallback(direction => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      if (direction === 'prev') {
        newDate.setDate(newDate.getDate() - 7);
      } else {
        newDate.setDate(newDate.getDate() + 7);
      }
      return newDate;
    });
    setSelectedDate(prevDate => {
      const newDate = new Date(prevDate);
      if (direction === 'prev') {
        newDate.setDate(newDate.getDate() - 7);
      } else {
        newDate.setDate(newDate.getDate() + 7);
      }
      return newDate;
    });
  }, []);

  const renderFilterButton = useCallback(
    title => {
      const isSelected = selectedFilter === title;
      return (
        <TouchableOpacity
          key={title}
          style={[
            styles.filterButton,
            {
              backgroundColor: isSelected
                ? Colors.LogoColor
                : theme.backgroundItem,
              borderColor: isSelected ? Colors.LogoColor : Colors.Platinum,
            },
          ]}
          onPress={() => onPressFilter(title)}>
          <Text
            size={13}
            lineHeight={16}
            style={{color: isSelected ? Colors.White : Colors.Black}}
            semiBold>
            {title}
          </Text>
        </TouchableOpacity>
      );
    },
    [selectedFilter, theme, onPressFilter],
  );

  const renderWeekDay = useCallback(
    item => {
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
            style={{color: isSelected ? Colors.White : Colors.DarkJungleGreen}}
            bold
            marginTop={4}>
            {item.date}
          </Text>
        </TouchableOpacity>
      );
    },
    [selectedDate, theme, onPressDate],
  );

  const renderAppointmentCell = useCallback(
    (room, time) => {
      const appointment = appointments.find(
        apt => apt.room === room && apt.time === time,
      );

      if (appointment) {
        return (
          <View
            style={[
              styles.appointmentCell,
              {backgroundColor: Colors.LogoColor + '20'},
            ]}>
            <Text
              size={11}
              lineHeight={14}
              color={Colors.DarkJungleGreen}
              medium>
              {appointment.patientName ||
                appointment.therapyName ||
                appointment.therapist}
            </Text>
          </View>
        );
      }

      return <View style={styles.emptyCell} />;
    },
    [appointments],
  );

  const onToggleViewMode = useCallback(() => {
    setViewMode(prev => (prev === 'grid' ? 'list' : 'grid'));
  }, []);

  const renderAppointmentCard = useCallback(
    (appointment, index) => {
      return (
        <View
          key={index}
          style={[
            styles.appointmentCard,
            {backgroundColor: theme.backgroundItem},
          ]}>
          <View style={styles.cardContent}>
            <Text
              size={14}
              lineHeight={18}
              color={theme.text}
              bold
              marginBottom={4}>
              {appointment.patientName}
            </Text>
            <Text
              size={13}
              lineHeight={16}
              color={Colors.GrayBlue}
              marginBottom={2}>
              {appointment.therapyName || appointment.deptName}
            </Text>
            <Text
              size={13}
              lineHeight={16}
              color={Colors.GrayBlue}
              marginBottom={2}>
              {appointment.therapist || appointment.doctorName}
            </Text>
            <View style={styles.cardFooter}>
              <View style={styles.cardFooterItem}>
                <Icon
                  name="home"
                  iconType="Feather"
                  size={12}
                  color={Colors.GrayBlue}
                />
                <Text
                  size={12}
                  lineHeight={15}
                  color={Colors.GrayBlue}
                  marginLeft={4}>
                  {appointment.room}
                </Text>
              </View>
              <View style={styles.cardFooterItem}>
                <Icon
                  name="clock"
                  iconType="Feather"
                  size={12}
                  color={Colors.GrayBlue}
                />
                <Text
                  size={12}
                  lineHeight={15}
                  color={Colors.GrayBlue}
                  marginLeft={4}>
                  {appointment.time}
                </Text>
              </View>
            </View>
          </View>
        </View>
      );
    },
    [theme],
  );

  const groupedAppointments = useMemo(() => {
    const mockAppointments = [
      {
        date: new Date(2025, 9, 12),
        patientName: 'Patient Name',
        therapyName: 'Therapy Name',
        therapist: 'Therapist Name',
        room: 'Room #',
        time: '10:30 to 11:30',
      },
      {
        date: new Date(2025, 9, 12),
        patientName: 'Patient Name',
        deptName: 'Dept Name',
        doctorName: 'Doctor Name',
        room: 'Room #',
        time: '11:15 to 11:30',
      },
      {
        date: new Date(2025, 9, 14),
        patientName: 'Patient Name 2',
        therapyName: 'Therapy Name 2',
        therapist: 'Therapist Name 2',
        room: 'Room 2',
        time: '09:00 to 10:00',
      },
      {
        date: new Date(2025, 9, 15),
        patientName: 'Patient Name 3',
        therapyName: 'Therapy Name 3',
        therapist: 'Therapist Name 3',
        room: 'Room 3',
        time: '14:00 to 15:00',
      },
    ];

    const grouped = {};
    mockAppointments.forEach(apt => {
      const dateKey = apt.date.toDateString();
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(apt);
    });
    return grouped;
  }, []);

  const renderListView = useCallback(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];

    return (
      <ScrollView
        style={styles.listContainer}
        showsVerticalScrollIndicator={true}>
        {Object.keys(groupedAppointments).map(dateKey => {
          const date = new Date(dateKey);
          const dayName = days[date.getDay()];
          const dayNum = date.getDate();
          const monthName = months[date.getMonth()];

          return (
            <View key={dateKey} style={styles.dateSection}>
              <View style={styles.dateSectionHeader}>
                <Text
                  size={13}
                  lineHeight={16}
                  color={Colors.GrayBlue}
                  marginRight={8}>
                  {dayName}
                </Text>
                <Text size={16} lineHeight={20} color={theme.text} bold>
                  {dayNum}
                </Text>
                <Text
                  size={13}
                  lineHeight={16}
                  color={Colors.GrayBlue}
                  marginLeft={4}>
                  {monthName}
                </Text>
              </View>
              {groupedAppointments[dateKey].map((appointment, index) =>
                renderAppointmentCard(appointment, `${dateKey}-${index}`),
              )}
            </View>
          );
        })}
      </ScrollView>
    );
  }, [groupedAppointments, theme, renderAppointmentCard]);

  return (
    <Container style={styles.container}>
      <View style={[styles.header, {backgroundColor: theme.backgroundItem}]}>
        <View style={styles.headerTop}>
          <Text type="H3" bold color={theme.text}>
            Calendar
          </Text>
          <View style={styles.headerRight}>
            <TouchableOpacity
              style={[styles.addButton, {backgroundColor: Colors.LogoColor}]}
              onPress={onPressAdd}>
              <Icon
                name="plus"
                iconType="Feather"
                size={16}
                color={Colors.White}
              />
              <Text size={13} lineHeight={16} white bold marginLeft={4}>
                Add
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.filterContainer}>
          <Text
            size={12}
            lineHeight={16}
            color={Colors.GrayBlue}
            marginRight={8}>
            Filter By:
          </Text>
          {renderFilterButton('Rooms')}
          {renderFilterButton('Therapist')}
          {renderFilterButton('Consultation')}
        </View>

        <View style={styles.monthContainer}>
          <View style={styles.monthNavigation}>
            <TouchableOpacity onPress={() => onPressMonth('prev')}>
              <Icon
                name="chevron-left"
                iconType="Feather"
                size={20}
                color={theme.text}
              />
            </TouchableOpacity>
            <Text
              size={16}
              lineHeight={20}
              color={theme.text}
              bold
              marginHorizontal={16}>
              {currentMonth}
            </Text>
            <TouchableOpacity onPress={() => onPressMonth('next')}>
              <Icon
                name="chevron-right"
                iconType="Feather"
                size={20}
                color={theme.text}
              />
            </TouchableOpacity>
          </View>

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
        </View>

        {viewMode === 'grid' && (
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
        )}
      </View>

      {viewMode === 'grid' ? (
        <ScrollView
          style={styles.calendarGrid}
          showsVerticalScrollIndicator={true}
          nestedScrollEnabled={true}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            nestedScrollEnabled={true}
            contentContainerStyle={styles.gridContent}>
            <View style={styles.timeColumn}>
              <View style={styles.timeHeader}>
                <Text size={13} lineHeight={16} color={Colors.GrayBlue} bold>
                  Time
                </Text>
              </View>
              {timeSlots.map(time => (
                <View key={time} style={styles.timeCell}>
                  <Text size={11} lineHeight={14} color={Colors.GrayBlue}>
                    {time}
                  </Text>
                </View>
              ))}
            </View>

            {rooms.map(room => (
              <View key={room} style={styles.roomColumn}>
                <View
                  style={[
                    styles.roomHeader,
                    {backgroundColor: theme.backgroundItem},
                  ]}>
                  <Text size={13} lineHeight={16} color={theme.text} bold>
                    {room}
                  </Text>
                </View>
                {timeSlots.map(time => (
                  <View key={`${room}-${time}`}>
                    {renderAppointmentCell(room, time)}
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>
        </ScrollView>
      ) : (
        renderListView()
      )}
    </Container>
  );
});

export default CalendarView;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: scale(24),
    paddingTop: scale(16),
    paddingBottom: scale(16),
    borderBottomWidth: 1,
    borderBottomColor: Colors.Platinum,
  },
  headerTop: {
    ...Theme.flexRowSpace,
    marginBottom: scale(16),
  },
  headerRight: {
    ...Theme.flexDirection,
  },
  addButton: {
    height: scale(36),
    paddingHorizontal: scale(12),
    borderRadius: scale(8),
    ...Theme.flexRowCenter,
  },
  addIcon: {
    width: scale(16),
    height: scale(16),
  },
  filterContainer: {
    ...Theme.flexDirection,
    marginBottom: scale(16),
  },
  filterButton: {
    height: scale(32),
    paddingHorizontal: scale(16),
    borderRadius: scale(16),
    borderWidth: 1,
    ...Theme.center,
    marginRight: scale(8),
  },
  monthContainer: {
    ...Theme.flexRowSpace,
    marginBottom: scale(16),
    alignItems: 'center',
  },
  monthNavigation: {
    ...Theme.flexRowCenter,
  },
  viewToggleButton: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(8),
    borderWidth: 1,
    ...Theme.center,
  },
  arrowIcon: {
    width: scale(20),
    height: scale(20),
  },
  weekScroll: {
    flex: 1,
  },
  weekContainer: {
    paddingHorizontal: scale(8),
  },
  weekNavigationContainer: {
    ...Theme.flexDirection,
    alignItems: 'center',
  },
  weekArrow: {
    width: scale(32),
    height: scale(32),
    ...Theme.center,
  },
  dayButton: {
    width: scale(60),
    height: scale(60),
    borderRadius: scale(12),
    borderWidth: 1,
    ...Theme.center,
    marginRight: scale(12),
  },
  calendarGrid: {
    flex: 1,
  },
  gridContent: {
    paddingBottom: scale(24),
  },
  timeColumn: {
    width: scale(80),
    borderRightWidth: 1,
    borderRightColor: Colors.Platinum,
  },
  timeHeader: {
    height: scale(50),
    ...Theme.center,
    borderBottomWidth: 1,
    borderBottomColor: Colors.Platinum,
  },
  timeCell: {
    height: scale(60),
    paddingLeft: scale(12),
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.Platinum,
  },
  roomColumn: {
    width: scale(120),
    borderRightWidth: 1,
    borderRightColor: Colors.Platinum,
  },
  roomHeader: {
    height: scale(50),
    ...Theme.center,
    borderBottomWidth: 1,
    borderBottomColor: Colors.Platinum,
  },
  emptyCell: {
    height: scale(60),
    borderBottomWidth: 1,
    borderBottomColor: Colors.Platinum,
  },
  appointmentCell: {
    height: scale(60),
    borderBottomWidth: 1,
    borderBottomColor: Colors.Platinum,
    padding: scale(8),
    justifyContent: 'center',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: scale(16),
  },
  dateSection: {
    marginTop: scale(16),
  },
  dateSectionHeader: {
    ...Theme.flexDirection,
    alignItems: 'center',
    marginBottom: scale(12),
    paddingBottom: scale(8),
    borderBottomWidth: 1,
    borderBottomColor: Colors.Platinum,
  },
  appointmentCard: {
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: scale(12),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  cardContent: {
    flex: 1,
  },
  cardFooter: {
    ...Theme.flexDirection,
    marginTop: scale(8),
  },
  cardFooterItem: {
    ...Theme.flexDirection,
    alignItems: 'center',
    marginRight: scale(16),
  },
});
