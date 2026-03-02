import React, {useEffect, useRef, useMemo} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {Colors} from '@configs';
import Text from '@components/Text';
import Icon from '@components/Icon';
import scale from '@utils/scale';
import Theme from '@style/Theme';
import {timeToMinutes} from '@utils/helpers/calender';

const CalendarGridView = ({
  timeSlots,
  calendarConfig,
  appointments,
  selectedDate,
  selectedFilter,
  calculateAppointmentStyle,
  openMenuId,
  openMenu,
  closeMenu,
  onPressHandle,
  theme,
  onEmptySlotPress,
}) => {
  const [menuLayouts, setMenuLayouts] = React.useState({});
  const headerScrollRef = useRef(null);
  const contentScrollRef = useRef(null);
  const hasInitialScroll = useRef(false);

  // Calculate dynamic column width based on number of columns
  const columnWidth = useMemo(() => {
    const numberOfColumns = calendarConfig?.header?.length || 0;

    if (numberOfColumns === 0) return scale(100);

    // If 2 or less columns, make them wider
    if (numberOfColumns <= 2) {
      const screenWidth = Dimensions.get('window').width;
      const timeColumnWidth = scale(80);
      const availableWidth = screenWidth - timeColumnWidth - scale(40); // subtract padding/margins
      return Math.max(scale(150), availableWidth / numberOfColumns);
    }

    // If more than 2 columns, use default width
    return scale(100);
  }, [calendarConfig?.header?.length]);

  const handleMenuLayout = (uniqueMenuId, event, appointmentTop) => {
    const {height} = event.nativeEvent.layout;
    const screenHeight = 800;
    const shouldOpenUpward = appointmentTop + height > screenHeight * 0.7;

    setMenuLayouts(prev => ({
      ...prev,
      [uniqueMenuId]: {shouldOpenUpward},
    }));
  };

  const scrollToMorningStart = () => {
    if (hasInitialScroll.current) return;
    // console.log(timeSlots);
    const setting = calendarConfig?.setting;
    if (!setting || !timeSlots || !timeSlots.length) return;

    const morningStart = setting.morning_start_time;
    if (!morningStart) return;

    const normalize = t => {
      if (!t) return '';

      t = String(t)
        .replace(/\u202F/g, ' ') // narrow no-break space
        .replace(/\u00A0/g, ' ') // no-break space
        .replace(/\u2007/g, ' ') // figure space
        .replace(/\u2009/g, ' ') // thin space
        .trim();

      if (/(am|pm)$/i.test(t)) {
        const [time, ampmRaw] = t.split(/\s+/);
        const ampm = ampmRaw.toLowerCase();

        let [h, m] = time.split(':').map(Number);

        if (ampm === 'pm' && h < 12) h += 12;
        if (ampm === 'am' && h === 12) h = 0;

        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      }

      if (/^\d{2}:\d{2}:\d{2}$/.test(t)) {
        const [h, m] = t.split(':');
        return `${h}:${m}`;
      }

      if (/^\d{1,2}:\d{2}$/.test(t)) {
        let [h, m] = t.split(':').map(Number);
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      }

      return t;
    };

    const target = normalize(morningStart);
    const targetIndex = timeSlots.findIndex(slot => normalize(slot) === target);

    if (targetIndex <= 0) {
      hasInitialScroll.current = true;
      return;
    }

    const CELL_HEIGHT = scale(60);
    const y = targetIndex * CELL_HEIGHT;

    if (contentScrollRef.current) {
      contentScrollRef.current.scrollTo({y, x: 0, animated: false});
      hasInitialScroll.current = true;
    }
  };

  useEffect(() => {
    // config / timeslots ready hoy to flag reset kari do
    hasInitialScroll.current = false;
  }, [calendarConfig, timeSlots]);

  const isActiveTimeSlot = time => {
    const setting = calendarConfig?.setting;

    if (!setting) return true; // config na hoy to badha white

    const ranges = [];

    const addRange = (startKey, endKey) => {
      const s = setting[startKey];
      const e = setting[endKey];
      if (!s || !e) return;
      ranges.push({
        start: timeToMinutes(s),
        end: timeToMinutes(e),
      });
    };

    addRange('morning_start_time', 'morning_end_time');
    addRange('afternoon_start_time', 'afternoon_end_time');
    addRange('evening_start_time', 'evening_end_time');
    if (!ranges.length) return true;

    const t = timeToMinutes(time);
    // slot time koi 1 pan segment ma aave to active
    return ranges.some(r => t >= r.start && t < r.end);
  };

  const renderRoomAppointments = room => {
    const roomAppointments = appointments.filter(apt => {
      let isSameRoom;
      if (selectedFilter === 'Rooms') {
        isSameRoom = apt.room === room;
      } else if (selectedFilter === 'Therapist') {
        isSameRoom = apt.therapist === room;
      } else {
        isSameRoom = apt.doctorName === room;
      }
      const isSameDate =
        apt.date.getDate() === selectedDate.getDate() &&
        apt.date.getMonth() === selectedDate.getMonth() &&
        apt.date.getFullYear() === selectedDate.getFullYear();
      return isSameRoom && isSameDate;
    });

    return roomAppointments.map(appointment => {
      const {top, height} = calculateAppointmentStyle(
        appointment.startTime24,
        appointment.endTime24,
      );
      const isCompact = height < scale(28);
      const isMedium = height < scale(44);
      const uniqueMenuId = `${appointment.id}-${room}`;
      const isOpen = openMenuId === uniqueMenuId;

      const isCompleted = appointment.status === 1;
      const bgColor = isCompleted ? '#9CA3AF' : Colors.LogoColor;
      const borderColor = isCompleted ? '#6B7280' : Colors.LogoColor;

      // Check if appointment time is in the past
      const now = new Date();
      const [endHour, endMin] = appointment.endTime24
        ?.split(':')
        .map(Number) || [0, 0];
      const appointmentEndTime = new Date(appointment.date);
      appointmentEndTime.setHours(endHour, endMin, 0);
      const isPastAppointment = appointmentEndTime < now;

      const menuPosition = menuLayouts[uniqueMenuId] || {
        shouldOpenUpward: false,
      };

      return (
        <TouchableOpacity
          key={appointment.id}
          activeOpacity={0.9}
          onPress={() => onPressHandle('view', appointment)}
          style={[
            styles.appointmentBlock,
            {
              top,
              height,
              backgroundColor: bgColor,
              borderLeftColor: borderColor,
              borderLeftWidth: scale(3),
              borderWidth: 1,
              borderColor: isOpen ? borderColor : Colors.Platinum,
              paddingVertical: isCompact ? scale(4) : scale(6),
              paddingHorizontal: scale(8),
              zIndex: isOpen ? 100 : 1,
            },
          ]}>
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

            {isCompleted && !isCompact && (
              <View style={styles.completedBadgeInline}>
                <Text size={8} lineHeight={10} white bold>
                  COMPLETED
                </Text>
              </View>
            )}

            {/* <TouchableOpacity
              onPress={() => openMenu(uniqueMenuId)}
              hitSlop={{top: 8, right: 8, bottom: 8, left: 8}}
              style={styles.menuBtn}>
              <Icon
                name="more-vertical"
                iconType="Feather"
                size={12}
                color={Colors.White}
              />
            </TouchableOpacity> */}
          </View>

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

          {isOpen && (
            <View
              style={[
                styles.menuContainer,
                menuPosition.shouldOpenUpward
                  ? {bottom: scale(18), top: undefined}
                  : {top: scale(18)},
              ]}
              onLayout={event => handleMenuLayout(uniqueMenuId, event, top)}>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  closeMenu();
                  onPressHandle('view', appointment);
                }}>
                <Icon
                  name="eye"
                  iconType="Feather"
                  size={14}
                  color={Colors.LogoColor}
                />
                <Text
                  size={12}
                  lineHeight={15}
                  color={Colors.LogoColor}
                  marginLeft={6}
                  bold>
                  View
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  closeMenu();
                  onPressHandle('edit', appointment);
                }}>
                <Icon
                  name="edit-2"
                  iconType="Feather"
                  size={14}
                  color={Colors.LogoColor}
                />
                <Text
                  size={12}
                  lineHeight={15}
                  color={Colors.LogoColor}
                  marginLeft={6}
                  bold>
                  Edit
                </Text>
              </TouchableOpacity>
              {!isCompleted && !isPastAppointment && (
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => {
                    closeMenu();
                    onPressHandle('complete', appointment);
                  }}>
                  <Icon
                    name="check-circle"
                    iconType="Feather"
                    size={14}
                    color={Colors.LogoColor}
                  />
                  <Text
                    size={12}
                    lineHeight={15}
                    color={Colors.LogoColor}
                    bold
                    marginLeft={6}>
                    Mark as Complete
                  </Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  onPressHandle('cancel', appointment);
                }}>
                <Icon
                  name="x-circle"
                  iconType="Feather"
                  size={14}
                  color={Colors.LogoColor}
                />
                <Text
                  size={12}
                  lineHeight={15}
                  color={Colors.LogoColor}
                  bold
                  marginLeft={6}>
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </TouchableOpacity>
      );
    });
  };

  return (
    <View style={styles.calendarGrid}>
      {/* Sticky Header Row */}
      <View style={styles.stickyHeaderWrapper}>
        <View style={styles.headerRow}>
          <View style={styles.timeColumn}>
            <View style={styles.timeHeader}>
              <Text size={13} lineHeight={16} color={Colors.GrayBlue} bold>
                Time
              </Text>
            </View>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            ref={headerScrollRef}
            scrollEnabled={false}
            contentContainerStyle={styles.headerContent}
            onContentSizeChange={() => {
              // content layout complete → have safely scroll kari sakay
              scrollToMorningStart();
            }}>
            {calendarConfig?.header.map(room => (
              <View
                key={room.id}
                style={[styles.roomColumn, {width: columnWidth}]}>
                <View
                  style={[
                    styles.roomHeader,
                    {backgroundColor: theme.backgroundItem},
                  ]}>
                  <Text size={13} lineHeight={16} color={theme.text} bold>
                    {room.name}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* Main Scrollable Content */}
      <ScrollView
        style={styles.contentScroll}
        showsVerticalScrollIndicator={true}
        nestedScrollEnabled={true}
        onScrollBeginDrag={closeMenu}
        ref={contentScrollRef}>
        <View style={styles.contentRow}>
          {/* Sticky Time Column */}
          <View style={styles.timeColumn}>
            {timeSlots.map(time => {
              const active = isActiveTimeSlot(time);
              return (
                <View
                  key={time}
                  style={[
                    styles.timeCell,
                    active ? styles.activeSlot : styles.inactiveSlot,
                  ]}>
                  <Text
                    size={11}
                    lineHeight={14}
                    color={active ? Colors.GrayBlue : '#9CA3AF'}>
                    {time}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Horizontal Scroll for Rooms */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            nestedScrollEnabled={true}
            contentContainerStyle={styles.gridContent}
            onScrollBeginDrag={closeMenu}
            onScroll={e => {
              const x = e.nativeEvent.contentOffset.x;
              headerScrollRef.current?.scrollTo({x, animated: false});
            }}
            scrollEventThrottle={16}>
            {calendarConfig?.header.map(room => (
              <View
                key={room.id}
                style={[styles.roomColumn, {width: columnWidth}]}>
                <View style={styles.roomCellsContainer}>
                  {timeSlots.map(time => {
                    const active = isActiveTimeSlot(time);
                    return (
                      <TouchableOpacity
                        key={`${room.name}-${time}`}
                        style={[
                          styles.emptyCell,
                          active ? styles.activeSlot : styles.inactiveSlot,
                        ]}
                        activeOpacity={0.7}
                        onPress={() => {
                          if (onEmptySlotPress) {
                            onEmptySlotPress({
                              date: selectedDate,
                              time,
                              room,
                              selectedFilter,
                            });
                          }
                        }}
                      />
                    );
                  })}
                  {renderRoomAppointments(room.name)}
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  calendarGrid: {
    flex: 1,
    backgroundColor: '#fff',
  },
  stickyHeaderWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: Colors.Platinum,
  },
  headerRow: {
    flexDirection: 'row',
  },
  headerContent: {
    flexDirection: 'row',
  },
  contentScroll: {
    flex: 1,
    marginTop: scale(50), // Height of sticky header
  },
  contentRow: {
    flexDirection: 'row',
  },
  gridContent: {
    paddingBottom: scale(24),
    flexDirection: 'row',
  },
  timeColumn: {
    width: scale(80),
    borderRightWidth: 1,
    borderRightColor: Colors.Platinum,
  },
  timeHeader: {
    height: scale(50),
    ...Theme.center,
  },
  activeSlot: {
    backgroundColor: Colors.White, // j time range ma che = white
  },
  inactiveSlot: {
    backgroundColor: Colors.Platinum + '40', // bahar no time = light gray
  },
  timeCell: {
    height: scale(60),
    paddingLeft: scale(12),
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.Platinum,
  },
  roomColumn: {
    borderRightWidth: 1,
    borderRightColor: Colors.Platinum,
  },
  roomHeader: {
    height: scale(50),
    ...Theme.center,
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
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(2),
  },
  menuBtn: {
    position: 'absolute',
    top: 0,
    right: 0,
    zIndex: 105,
  },
  menuContainer: {
    position: 'absolute',
    right: 0,
    left: 0,
    minWidth: scale(130),
    backgroundColor: '#fff',
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: Colors.Platinum,
    zIndex: 110,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scale(9),
    paddingHorizontal: scale(12),
    borderBottomWidth: 1,
    borderBottomColor: Colors.Platinum,
  },
  completedBadgeInline: {
    alignSelf: 'flex-start',
    backgroundColor: '#374151',
    paddingHorizontal: scale(6),
    paddingVertical: scale(2),
    borderRadius: scale(4),
    marginTop: scale(2),
    marginBottom: scale(2),
  },
});

export default CalendarGridView;
