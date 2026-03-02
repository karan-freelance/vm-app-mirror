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
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const [currentDate, setCurrentDate] = useState(today);
  const [openMenuId, setOpenMenuId] = useState(null);
  const openMenu = useCallback(id => setOpenMenuId(id), []);
  const closeMenu = useCallback(() => setOpenMenuId(null), []);
  const appointmentsData = useMemo(
    () => [
      {
        id: 1,
        room: 'Room 1',
        startTime: '10:00',
        endTime: '10:30',
        patientName: 'Patient Name',
        therapyName: 'Therapy Name',
        date: '2025-11-10',
      },
      {
        id: 2,
        room: 'Room 1',
        startTime: '10:30',
        endTime: '11:30',
        patientName: 'Therapy Name',
        therapist: 'Therapist Name',
        date: '2025-11-11',
      },
      {
        id: 3,
        room: 'Room 5',
        startTime: '10:15',
        endTime: '10:45',
        patientName: 'John Doe',
        therapyName: 'Physical Therapy',
        therapist: 'Dr. Smith',
        date: '2025-11-09',
      },
      {
        id: 4,
        room: 'Room 3',
        startTime: '11:00',
        endTime: '12:00',
        patientName: 'Jane Smith',
        therapyName: 'Physical Therapy',
        therapist: 'Dr. Wilson',
        date: '2025-11-11',
      },
      {
        id: 5,
        room: 'Room 1',
        startTime: '14:30',
        endTime: '15:30',
        patientName: 'Mike Johnson',
        therapyName: 'Consultation',
        therapist: 'Dr. Brown',
        date: '2025-11-11',
      },
      {
        id: 6,
        room: 'Room 4',
        startTime: '09:15',
        endTime: '09:45',
        patientName: 'Sarah Williams',
        therapyName: 'Therapy Session',
        therapist: 'Dr. Davis',
        date: '2025-11-11',
      },
      {
        id: 7,
        room: 'Room 5',
        startTime: '13:20',
        endTime: '14:10',
        patientName: 'Robert Taylor',
        therapyName: 'Consultation',
        therapist: 'Dr. Anderson',
        date: '2025-11-11',
      },
    ],
    [],
  );

  const appointments = appointmentsData.map(item => ({
    ...item,
    date: new Date(
      item.date.split('-')[0],
      item.date.split('-')[1] - 1,
      item.date.split('-')[2],
    ),
  }));

  console.log('appointments', appointments);

  const timeToMinutes = useCallback(timeString => {
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours * 60 + minutes;
  }, []);

  const calculateAppointmentStyle = useCallback(
    (startTime, endTime) => {
      const startMinutes = timeToMinutes(startTime);
      const endMinutes = timeToMinutes(endTime);
      const duration = endMinutes - startMinutes;

      // Calendar starts at 9:00 AM (540 minutes from midnight)
      const calendarStartMinutes = 9 * 60;
      const offsetMinutes = startMinutes - calendarStartMinutes;

      // Each 30-minute slot is 60 pixels high
      const pixelsPerMinute = 60 / 30;
      const top = offsetMinutes * pixelsPerMinute;
      const height = duration * pixelsPerMinute;

      return {top, height};
    },
    [timeToMinutes],
  );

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
    closeMenu();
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
    closeMenu();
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
            color={isSelected ? Colors.White : Colors.GrayBlue}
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
            color={isSelected ? Colors.White : Colors.GrayBlue}
            medium>
            {item.day}
          </Text>
          <Text
            size={16}
            lineHeight={20}
            color={isSelected ? Colors.White : Colors.DarkJungleGreen}
            bold
            marginTop={4}>
            {item.date}
          </Text>
        </TouchableOpacity>
      );
    },
    [selectedDate, theme, onPressDate],
  );

  const renderRoomAppointments = useCallback(
    room => {
      const roomAppointments = appointments.filter(apt => {
        const isSameRoom = apt.room === room;
        const isSameDate =
          apt.date.getDate() === selectedDate.getDate() &&
          apt.date.getMonth() === selectedDate.getMonth() &&
          apt.date.getFullYear() === selectedDate.getFullYear();
        return isSameRoom && isSameDate;
      });

      return roomAppointments.map(appointment => {
        const {top, height} = calculateAppointmentStyle(
          appointment.startTime,
          appointment.endTime,
        );

        const isCompact = height < scale(28); // only Patient
        const isMedium = height < scale(44); // Patient + Therapy
        const isOpen = openMenuId === appointment.id;

        return (
          <TouchableOpacity
            key={appointment.id}
            activeOpacity={0.9}
            onPress={() => openMenu(appointment.id)}
            style={[
              styles.appointmentBlock,
              {
                top,
                height,
                // soft tinted card
                backgroundColor: Colors.LogoColor,
                borderLeftColor: Colors.LogoColor,
                borderLeftWidth: scale(3),
                borderWidth: 1,
                borderColor: isOpen ? Colors.LogoColor : Colors.Platinum,
                paddingVertical: isCompact ? scale(4) : scale(6),
                paddingHorizontal: scale(8),
                zIndex: isOpen ? 100 : 1,
                // elevation: isOpen ? 8 : 3,
              },
            ]}>
            {/* header: patient + 3-dot */}
            <View style={styles.cardHeaderRow}>
              <Text
                size={isCompact ? 10 : 12}
                lineHeight={isCompact ? 12 : 16}
                color={Colors.DarkJungleGreen}
                bold
                white
                numberOfLines={1}
                style={{flex: 1, paddingRight: scale(8)}}>
                {appointment.patientName}
              </Text>

              <TouchableOpacity
                onPress={() => openMenu(appointment.id)}
                hitSlop={{top: 8, right: 8, bottom: 8, left: 8}}
                style={styles.menuBtn}>
                <Icon
                  name="more-vertical"
                  iconType="Feather"
                  size={12}
                  color={Colors.White}
                />
              </TouchableOpacity>
            </View>

            {/* body: therapy / therapist per height */}
            {!isCompact && appointment.therapyName && (
              <Text size={10} lineHeight={13} white numberOfLines={1}>
                {appointment.therapyName}
              </Text>
            )}
            {!isCompact && !isMedium && appointment.therapist && (
              <Text size={10} lineHeight={13} white numberOfLines={1}>
                {appointment.therapist}
              </Text>
            )}

            {/* footer: time chip only when space */}
            {/* {!isCompact && (
              <View style={styles.cardFooterRow}>
                <View style={styles.timeChip}>
                  <Icon
                    name="clock"
                    iconType="Feather"
                    size={10}
                    color={Colors.White}
                  />
                  <Text size={10} lineHeight={12} white bold marginLeft={4}>
                    {appointment.startTime} – {appointment.endTime}
                  </Text>
                </View>
              </View>
            )} */}

            {/* contextual menu */}
            {isOpen && (
              <View style={styles.menuContainer}>
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    closeMenu(); /* onView(appointment) */
                  }}>
                  <Text
                    size={12}
                    lineHeight={15}
                    color={Colors.DarkJungleGreen}>
                    View
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    closeMenu(); /* onEdit(appointment) */
                  }}>
                  <Text
                    size={12}
                    lineHeight={15}
                    color={Colors.DarkJungleGreen}>
                    Edit
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    closeMenu(); /* onReschedule(appointment) */
                  }}>
                  <Text
                    size={12}
                    lineHeight={15}
                    color={Colors.DarkJungleGreen}>
                    Reschedule
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    closeMenu(); /* onCancel(appointment) */
                  }}>
                  <Text size={12} lineHeight={15} color={Colors.LogoColor} bold>
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </TouchableOpacity>
        );
      });
    },
    [
      appointments,
      selectedDate,
      calculateAppointmentStyle,
      openMenuId,
      openMenu,
    ],
  );

  const onToggleViewMode = useCallback(() => {
    closeMenu();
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
                  {appointment.startTime} - {appointment.endTime}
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
    const grouped = {};
    appointments.forEach(apt => {
      const dateKey = apt.date.toDateString();
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(apt);
    });
    return grouped;
  }, [appointments]);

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
              <Text
                size={13}
                lineHeight={16}
                color={Colors.White}
                bold
                marginLeft={4}>
                Add
              </Text>
            </TouchableOpacity>
            <ButtonIconHeader
              iconName="info"
              iconType="Feather"
              iconSize={20}
              iconColor={Colors.LogoColor}
              onPress={onPressInfo}
            />
          </View>
        </View>

        <View style={styles.filterContainer}>
          <Text
            size={13}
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
          nestedScrollEnabled={true}
          onScrollBeginDrag={closeMenu}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            nestedScrollEnabled={true}
            contentContainerStyle={styles.gridContent}
            onScrollBeginDrag={closeMenu}>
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
                <View style={styles.roomCellsContainer}>
                  {timeSlots.map(time => (
                    <View key={`${room}-${time}`} style={styles.emptyCell} />
                  ))}
                  {renderRoomAppointments(room)}
                </View>
              </View>
            ))}
          </ScrollView>
        </ScrollView>
      ) : (
        renderListView()
      )}
      {openMenuId !== null && (
        <TouchableOpacity
          activeOpacity={1}
          onPress={closeMenu}
          pointerEvents="auto"
          style={styles.menuOverlay}
        />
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
  roomCellsContainer: {
    position: 'relative',
  },
  emptyCell: {
    height: scale(60),
    borderBottomWidth: 1,
    borderBottomColor: Colors.Platinum,
  },
  appointmentBlock: {
    position: 'absolute',
    left: scale(4),
    right: scale(4),
    borderRadius: scale(6),
    padding: scale(6),
    borderLeftWidth: 3,

    zIndex: 10,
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
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(2),
  },
  cardFooterRow: {
    marginTop: scale(4),
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(6),
    paddingVertical: scale(3),
    borderRadius: scale(999),
    backgroundColor: Colors.LogoColor + '15',
    borderWidth: 1,
    borderColor: Colors.LogoColor + '40',
  },
  menuBtn: {position: 'absolute', top: 0, right: 0, zIndex: 105},
  menuContainer: {
    position: 'absolute',
    top: scale(18),
    right: 0,
    minWidth: scale(130),
    backgroundColor: '#fff',
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: Colors.Platinum,

    zIndex: 110,
    overflow: 'hidden',
  },
  menuItem: {
    paddingVertical: scale(9),
    paddingHorizontal: scale(12),
    borderBottomWidth: 1,
    borderBottomColor: Colors.Platinum,
  },
  menuOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    zIndex: 99, // ⬅️ above everything except the opened block + menu
  },
});
