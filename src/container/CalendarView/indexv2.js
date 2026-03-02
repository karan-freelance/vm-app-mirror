'use client';

import {memo, useCallback, useState, useMemo, useEffect} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal, // Import Modal
} from 'react-native';
import {Colors} from '@configs';
import Container from '@components/Layout/Container';
import Text from '@components/Text';
import {useTheme} from '@configs/Theme';
import scale from '@utils/scale';
import Theme from '@style/Theme';
import ButtonIconHeader from '@components/ButtonIconHeader';
import Icon from '@components/Icon';
import {useNavigation} from '@react-navigation/native';
import Routes from '@configs/Routes';
import {
  CalendarConfigSetting,
  deleteAppointments,
} from '@services/appointmentServices';
import {formatTo12Hour, generateTimeSlots} from '@utils/helpers/calender';
import api from '@configs/api';
import ModalDeleteConfirm from '@components/ModalDeleteConfirm';
import {AlertError, AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';

const CalendarView = memo(() => {
  const navigation = useNavigation();
  const {theme} = useTheme();
  useCustomBack(Routes.MainTab);
  const [selectedFilter, setSelectedFilter] = useState('Consultation');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const [currentDate, setCurrentDate] = useState(today);
  const [openMenuId, setOpenMenuId] = useState(null);
  const openMenu = useCallback(id => setOpenMenuId(id), []);
  const closeMenu = useCallback(() => setOpenMenuId(null), []);
  const [timeSlots, setTimeSlots] = useState([]);
  const [calendarConfig, setCalendarConfig] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [groupedAppointments, setGroupedAppointments] = useState({});
  const [loading, setLoading] = useState(false);
  const [slotDuration, setSlotDuration] = useState(30);
  const [deleteItem, setDeleteItem] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  // ADDED: State for appointment details modal
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const fetchAppointmentsByDate = useCallback(
    async date => {
      if (!date) return;
      try {
        setLoading(true);
        const formattedDate = date.toISOString().split('T')[0]; // '2025-11-13'
        const appType = selectedFilter == 'Consultation' ? 0 : 1;
        const res = await api.get(
          `appointments/by-date?date=${formattedDate}&type=${selectedFilter}`,
        );

        const rawAppointments = res.data.appointments || [];
        const processedAppointments = rawAppointments.map(item => ({
          ...item,
          date: new Date(item.date || formattedDate),
          startTime: formatTo12Hour(item.start_time),
          endTime: formatTo12Hour(item.end_time),
          startTime24: item.start_time,
          endTime24: item.end_time,
          patientName: item.patient_name,
          therapyName: item.therapy_name,
          doctorName: item.doctor_name,
          therapist: item.therapist,
          room: item.room,
          type: item.type,
        }));

        setAppointments(processedAppointments);
      } catch (e) {
        console.log('Date appointments error:', e);
        setAppointments([]);
      } finally {
        setLoading(false);
      }
    },
    [selectedFilter],
  );

  // Fetch appointments for month (List View)
  const fetchAppointmentsByMonth = useCallback(
    async currentDate => {
      if (!currentDate) return;
      try {
        setLoading(true);
        const year = currentDate.getFullYear();
        const month = (currentDate.getMonth() + 1).toString().padStart(2, '0');
        const appType = selectedFilter == 'Consultation' ? 0 : 1;
        const res = await api.get(
          `appointments/by-month?year=${year}&month=${month}&type=${selectedFilter}`,
        );

        const rawAppointments = res.data.appointments || [];
        const processedAppointments = rawAppointments.map(item => ({
          ...item,
          date: new Date(item.date),
          startTime: formatTo12Hour(item.start_time),
          endTime: formatTo12Hour(item.end_time),
          startTime24: item.start_time,
          endTime24: item.end_time,
          patientName: item.patient_name,
          therapyName: item.therapy_name,
          doctorName: item.doctor_name,
          therapist: item.therapist,
          room: item.room,
          type: item.type,
        }));

        // Group by date for list view
        const grouped = {};
        processedAppointments.forEach(apt => {
          const dateKey = apt.date.toDateString();
          if (!grouped[dateKey]) grouped[dateKey] = [];
          grouped[dateKey].push(apt);
        });

        setGroupedAppointments(grouped);
      } catch (e) {
        console.log('Month appointments error:', e);
        setGroupedAppointments({});
      } finally {
        setLoading(false);
      }
    },
    [selectedFilter],
  );

  // console.log('appointments', appointments);

  const timeToMinutes = useCallback(timeString => {
    if (!timeString) return 0;

    // Replace non-breaking space (U+202F) with regular space
    const cleaned = timeString.replace(/\u202F/g, ' ').trim();

    let hours, minutes, period;

    if (cleaned.includes('AM') || cleaned.includes('PM')) {
      const [timePart, p] = cleaned.split(' ');
      period = p;
      [hours, minutes] = timePart.split(':').map(Number);
    } else {
      [hours, minutes] = cleaned.split(':').map(Number);
      period = hours >= 12 ? 'PM' : 'AM';
      if (hours > 12) hours -= 12;
      if (hours === 0) hours = 12;
    }

    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;

    const total = hours * 60 + minutes;
    // console.log('timeToMinutes:', timeString, '→', total);
    return total;
  }, []);

  const CELL_HEIGHT = scale(60);

  const calculateAppointmentStyle = useCallback(
    (startTime, endTime) => {
      const startMinutes = timeToMinutes(startTime); // "15:30:00"
      const endMinutes = timeToMinutes(endTime);
      const durationMinutes = endMinutes - startMinutes;

      // calendar start time (config based)
      const baseTimeString =
        calendarConfig?.setting?.start_time || timeSlots[0] || '08:00';
      const baseMinutes = timeToMinutes(baseTimeString);

      const minutesFromStart = startMinutes - baseMinutes;

      // minutes → rows → pixels
      const top = (minutesFromStart / slotDuration) * CELL_HEIGHT;
      const height = (durationMinutes / slotDuration) * CELL_HEIGHT;

      return {top, height};
    },
    [timeToMinutes, calendarConfig, timeSlots, slotDuration],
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

  useEffect(() => {
    (async () => {
      try {
        const res = await CalendarConfigSetting(selectedFilter);
        if (res.status !== 200)
          throw new Error('Failed to fetch calendar settings');
        const config = res.data.data;
        // console.log(config);
        setCalendarConfig(config);

        const slots = generateTimeSlots(
          config.setting.start_time,
          config.setting.end_time,
          config.setting.slot_duration || 30,
        );
        setTimeSlots(slots);
        setSlotDuration(config.setting.slot_duration || 30);
      } catch (e) {
        console.log('Failed to load calendar settings', e);
        setTimeSlots(generateTimeSlots('09:00', '19:00', 30));
      }
    })();
    fetchAppointmentsByDate(today);
    fetchAppointmentsByMonth(today);
  }, [selectedFilter]);

  const onPressFilter = useCallback(filter => {
    setSelectedFilter(filter);
  }, []);

  const onPressDate = useCallback(
    async date => {
      setSelectedDate(date);
      await fetchAppointmentsByDate(date); // API call
    },
    [fetchAppointmentsByDate],
  );
  useEffect(() => {
    fetchAppointmentsByMonth(currentDate);
  }, [currentDate, fetchAppointmentsByMonth]);
  useEffect(() => {
    fetchAppointmentsByDate(today);
    fetchAppointmentsByMonth(today);
  }, []);

  const onPressAdd = useCallback(() => {
    navigation.navigate(Routes.Appointment);
  }, []);

  const onPressHandle = (action, item) => {
    console.log(action, item);
    switch (action) {
      // ADDED: Add view case to show appointment details
      case 'view':
        setSelectedAppointment(item);
        closeMenu();
        setShowDetailsModal(true);
        break;
      case 'cancel':
        console.log('Cancel appointment', item);
        confirmDelete(item);
        break;
      default:
        closeMenu();
        break;
    }
  };

  const confirmDelete = item => {
    setDeleteItem(item);
    closeMenu();
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!deleteItem) {
      return;
    }
    try {
      const res = await deleteAppointments(deleteItem.id);
      if (res.status === 200) {
        AlertSuccess(
          'Deleted',
          res.data.message || 'Appointment deleted successfully',
        );
        fetchAppointmentsByDate(selectedDate);
      } else {
        AlertError('Error', 'Failed to delete appointment');
      }
    } catch (error) {
      console.error('Error deleting Appointment:', error);
      AlertError('Error', 'Failed to delete Appointment');
    } finally {
      setShowDeleteModal(false);
      setDeleteItem(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteItem(null);
  };

  // ADDED: Function to close details modal
  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedAppointment(null);
  };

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
            style={{color: isSelected ? Colors.White : Colors.Black}}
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
        let isSameRoom;
        if (selectedFilter == 'Rooms') {
          isSameRoom = apt.room === room;
        } else if (selectedFilter == 'Therapist') {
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
                    // CALLED: Call onPressHandle with 'view' action
                    onPressHandle('view', appointment);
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
                    console.log('cancel', appointment);
                    onPressHandle('cancel', appointment);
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
      selectedFilter,
    ],
  );

  const onToggleViewMode = useCallback(async () => {
    closeMenu();
    setViewMode(prev => (prev === 'grid' ? 'list' : 'grid'));
    if (newMode === 'grid') {
      await fetchAppointmentsByDate(selectedDate);
    } else {
      await fetchAppointmentsByMonth(currentDate);
    }
  }, [viewMode, selectedDate, currentDate]);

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
              {appointment.type === 1
                ? appointment.therapyName
                : appointment.doctorName || appointment.deptName}
            </Text>
            <Text
              size={13}
              lineHeight={16}
              color={Colors.GrayBlue}
              marginBottom={2}>
              {appointment.type === 1
                ? appointment.therapist
                : appointment.doctorName}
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
    <>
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
              size={scale.font(12)}
              lineHeight={scale(16)}
              color={Colors.GrayBlue}
              marginRight={scale(8)}>
              Filter By:
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterScrollContent}>
              {renderFilterButton('Rooms')}
              {renderFilterButton('Therapist')}
              {renderFilterButton('Consultation')}
            </ScrollView>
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

        {loading ? (
          <View style={styles.overlay}>
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : viewMode === 'grid' ? (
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

              {calendarConfig?.header.map(room => (
                <View key={room.id} style={styles.roomColumn}>
                  <View
                    style={[
                      styles.roomHeader,
                      {backgroundColor: theme.backgroundItem},
                    ]}>
                    <Text size={13} lineHeight={16} color={theme.text} bold>
                      {room.name}
                    </Text>
                  </View>
                  <View style={styles.roomCellsContainer}>
                    {timeSlots.map(time => (
                      <View
                        key={`${room.name}-${time}`}
                        style={styles.emptyCell}
                      />
                    ))}
                    {renderRoomAppointments(room.name)}
                  </View>
                </View>
              ))}
            </ScrollView>
          </ScrollView>
        ) : (
          renderListView()
        )}
        {/* {openMenuId !== null && (
          <TouchableOpacity
            activeOpacity={1}
            onPress={closeMenu}
            pointerEvents="none"
            style={styles.menuOverlay}
          />
        )} */}
      </Container>
      <ModalDeleteConfirm
        visible={showDeleteModal}
        onCancel={cancelDelete}
        onConfirm={handleDelete}
        message="Are you sure you want to delete this Appointment?"
      />
      {/* ADDED: Appointment details modal */}
      {selectedAppointment && (
        <Modal
          visible={showDetailsModal}
          transparent={true}
          animationType="fade"
          onRequestClose={closeDetailsModal}>
          <TouchableOpacity
            activeOpacity={1}
            style={styles.modalOverlay}
            onPress={closeDetailsModal}>
            <TouchableOpacity
              activeOpacity={1}
              style={[
                styles.modalContent,
                {backgroundColor: theme.backgroundItem},
              ]}
              onPress={e => e.stopPropagation()}>
              {/* Header */}
              <View style={styles.modalHeader}>
                <View>
                  <Text size={20} lineHeight={24} color={theme.text} bold>
                    Appointment Details
                  </Text>
                  <View style={styles.statusBadge}>
                    <View style={styles.statusDot} />
                    <Text
                      size={12}
                      lineHeight={15}
                      color={Colors.LogoColor}
                      semiBold
                      marginLeft={4}>
                      Scheduled
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={closeDetailsModal}
                  style={styles.closeButton}>
                  <Icon
                    name="x"
                    iconType="Feather"
                    size={24}
                    color={Colors.GrayBlue}
                  />
                </TouchableOpacity>
              </View>

              <ScrollView
                style={styles.modalBody}
                showsVerticalScrollIndicator={false}>
                {/* Patient Information */}
                <View style={styles.detailSection}>
                  <View style={styles.sectionHeader}>
                    <Icon
                      name="user"
                      iconType="Feather"
                      size={18}
                      color={Colors.LogoColor}
                    />
                    <Text
                      size={16}
                      lineHeight={20}
                      color={theme.text}
                      bold
                      marginLeft={8}>
                      Patient Information
                    </Text>
                  </View>
                  <View style={styles.infoCard}>
                    <View style={styles.infoRow}>
                      <Text
                        size={13}
                        lineHeight={16}
                        color={Colors.GrayBlue}
                        style={styles.infoLabel}>
                        Name
                      </Text>
                      <Text
                        size={14}
                        lineHeight={18}
                        color={theme.text}
                        semiBold
                        style={styles.infoValue}>
                        {selectedAppointment.patientName}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Appointment Details */}
                <View style={styles.detailSection}>
                  <View style={styles.sectionHeader}>
                    <Icon
                      name="calendar"
                      iconType="Feather"
                      size={18}
                      color={Colors.LogoColor}
                    />
                    <Text
                      size={16}
                      lineHeight={20}
                      color={theme.text}
                      bold
                      marginLeft={8}>
                      Appointment Details
                    </Text>
                  </View>
                  <View style={styles.infoCard}>
                    <View style={styles.infoRow}>
                      <Text
                        size={13}
                        lineHeight={16}
                        color={Colors.GrayBlue}
                        style={styles.infoLabel}>
                        Date
                      </Text>
                      <Text
                        size={14}
                        lineHeight={18}
                        color={theme.text}
                        semiBold
                        style={styles.infoValue}>
                        {selectedAppointment.date.toLocaleDateString('en-US', {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </Text>
                    </View>
                    <View style={styles.infoDivider} />
                    <View style={styles.infoRow}>
                      <Text
                        size={13}
                        lineHeight={16}
                        color={Colors.GrayBlue}
                        style={styles.infoLabel}>
                        Time
                      </Text>
                      <View style={styles.timeContainer}>
                        <Icon
                          name="clock"
                          iconType="Feather"
                          size={14}
                          color={Colors.LogoColor}
                        />
                        <Text
                          size={14}
                          lineHeight={18}
                          color={theme.text}
                          semiBold
                          marginLeft={6}>
                          {selectedAppointment.startTime} -{' '}
                          {selectedAppointment.endTime}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.infoDivider} />
                    <View style={styles.infoRow}>
                      <Text
                        size={13}
                        lineHeight={16}
                        color={Colors.GrayBlue}
                        style={styles.infoLabel}>
                        Room
                      </Text>
                      <View style={styles.roomContainer}>
                        <Icon
                          name="home"
                          iconType="Feather"
                          size={14}
                          color={Colors.LogoColor}
                        />
                        <Text
                          size={14}
                          lineHeight={18}
                          color={theme.text}
                          semiBold
                          marginLeft={6}>
                          {selectedAppointment.room}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                {/* Doctor/Therapy Information */}
                <View style={styles.detailSection}>
                  <View style={styles.sectionHeader}>
                    <Icon
                      name="activity"
                      iconType="Feather"
                      size={18}
                      color={Colors.LogoColor}
                    />
                    <Text
                      size={16}
                      lineHeight={20}
                      color={theme.text}
                      bold
                      marginLeft={8}>
                      {selectedAppointment.type === 1
                        ? 'Therapy Details'
                        : 'Consultation Details'}
                    </Text>
                  </View>
                  <View style={styles.infoCard}>
                    {selectedAppointment.type === 1 ? (
                      <>
                        <View style={styles.infoRow}>
                          <Text
                            size={13}
                            lineHeight={16}
                            color={Colors.GrayBlue}
                            style={styles.infoLabel}>
                            Therapy
                          </Text>
                          <Text
                            size={14}
                            lineHeight={18}
                            color={theme.text}
                            semiBold
                            style={styles.infoValue}>
                            {selectedAppointment.therapyName || 'N/A'}
                          </Text>
                        </View>
                        <View style={styles.infoDivider} />
                        <View style={styles.infoRow}>
                          <Text
                            size={13}
                            lineHeight={16}
                            color={Colors.GrayBlue}
                            style={styles.infoLabel}>
                            Therapist
                          </Text>
                          <Text
                            size={14}
                            lineHeight={18}
                            color={theme.text}
                            semiBold
                            style={styles.infoValue}>
                            {selectedAppointment.therapist || 'N/A'}
                          </Text>
                        </View>
                      </>
                    ) : (
                      <View style={styles.infoRow}>
                        <Text
                          size={13}
                          lineHeight={16}
                          color={Colors.GrayBlue}
                          style={styles.infoLabel}>
                          Doctor
                        </Text>
                        <Text
                          size={14}
                          lineHeight={18}
                          color={theme.text}
                          semiBold
                          style={styles.infoValue}>
                          {selectedAppointment.doctorName || 'N/A'}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </ScrollView>

              {/* Footer Actions */}
              <View style={styles.modalFooter}>
                <TouchableOpacity
                  style={[
                    styles.footerButton,
                    styles.cancelButton,
                    {borderColor: Colors.Platinum},
                  ]}
                  onPress={() => {
                    closeDetailsModal();
                    onPressHandle('cancel', selectedAppointment);
                  }}>
                  <Icon
                    name="x-circle"
                    iconType="Feather"
                    size={18}
                    color={Colors.LogoColor}
                  />
                  <Text
                    size={14}
                    lineHeight={18}
                    color={Colors.LogoColor}
                    semiBold
                    marginLeft={8}>
                    Cancel Appointment
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.footerButton,
                    styles.closeModalButton,
                    {backgroundColor: Colors.LogoColor},
                  ]}
                  onPress={closeDetailsModal}>
                  <Text size={14} lineHeight={18} white semiBold>
                    Close
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      )}
    </>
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
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(16),
  },

  filterScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  filterButton: {
    height: scale(32),
    paddingHorizontal: scale(16),
    borderRadius: scale(16),
    borderWidth: 1,
    ...Theme.center,
    marginRight: scale(8),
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
    zIndex: 9999,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(64, 197, 146, 0.27)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  // ADDED: Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: scale(20),
  },
  modalContent: {
    width: '100%',
    maxWidth: scale(500),
    maxHeight: '85%',
    borderRadius: scale(16),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: scale(20),
    paddingBottom: scale(16),
    borderBottomWidth: 1,
    borderBottomColor: Colors.Platinum,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: scale(6),
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    backgroundColor: Colors.LogoColor + '15',
    borderRadius: scale(12),
    alignSelf: 'flex-start',
  },
  statusDot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(3),
    backgroundColor: Colors.LogoColor,
  },
  closeButton: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.Platinum + '40',
  },
  modalBody: {
    padding: scale(20),
  },
  detailSection: {
    marginBottom: scale(20),
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(12),
  },
  infoCard: {
    backgroundColor: Colors.Platinum + '20',
    borderRadius: scale(12),
    padding: scale(16),
    borderWidth: 1,
    borderColor: Colors.Platinum,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: scale(8),
  },
  infoLabel: {
    flex: 0.4,
  },
  infoValue: {
    flex: 0.6,
    textAlign: 'right',
  },
  infoDivider: {
    height: 1,
    backgroundColor: Colors.Platinum,
    marginVertical: scale(4),
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 0.6,
    justifyContent: 'flex-end',
  },
  roomContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 0.6,
    justifyContent: 'flex-end',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: scale(20),
    paddingTop: scale(16),
    borderTopWidth: 1,
    borderTopColor: Colors.Platinum,
    gap: scale(12),
  },
  footerButton: {
    flex: 1,
    height: scale(48),
    borderRadius: scale(12),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  closeModalButton: {
    borderWidth: 0,
  },
});
