'use client';

import {memo, useCallback, useState, useMemo, useEffect} from 'react';
import {View, StyleSheet, ActivityIndicator} from 'react-native';
import {Colors} from '@configs';
import Container from '@components/Layout/Container';
import Text from '@components/Text';
import {useTheme} from '@configs/Theme';
import scale from '@utils/scale';
import {useNavigation} from '@react-navigation/native';
import Routes from '@configs/Routes';
import {
  CalendarConfigSetting,
  deleteAppointments,
} from '@services/appointmentServices';
import {
  convertTo24Hour,
  formatTo12Hour,
  generateTimeSlots,
} from '@utils/helpers/calender';
import api from '@configs/api';
import ModalDeleteConfirm from '@components/ModalDeleteConfirm';
import {AlertError, AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';

import AppointmentDetailsModal from '@components/Calendar/AppointmentDetailsModal';
import CalendarHeader from '@components/Calendar/CalendarHeader';
import FilterButtons from '@components/Calendar/FilterButtons';
import WeekNavigation from '@components/Calendar/WeekNavigation';
import CalendarGridView from '@components/Calendar/CalendarGridView';
import CalendarListView from '@components/Calendar/CalendarListView';
import ConfirmModal from '@components/ConfirmModal';

const CalendarView = memo(() => {
  const navigation = useNavigation();
  const {theme} = useTheme();
  useCustomBack(Routes.MainTab);

  // State variables
  const [selectedFilter, setSelectedFilter] = useState('Consultation');
  const [viewMode, setViewMode] = useState('grid');
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const [currentDate, setCurrentDate] = useState(today);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [timeSlots, setTimeSlots] = useState([]);
  const [calendarConfig, setCalendarConfig] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [groupedAppointments, setGroupedAppointments] = useState({});
  const [loading, setLoading] = useState(false);
  const [slotDuration, setSlotDuration] = useState(30);
  const [deleteItem, setDeleteItem] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completeItem, setCompleteItem] = useState(null);

  const openMenu = useCallback(id => setOpenMenuId(id), []);
  const closeMenu = useCallback(() => setOpenMenuId(null), []);

  const CELL_HEIGHT = scale(60);

  // Fetch appointments by date
  const fetchAppointmentsByDate = useCallback(
    async date => {
      if (!date) return;
      try {
        setLoading(true);
        const formattedDate = date.toISOString().split('T')[0];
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
          status: item.status,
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

  // Fetch appointments by month
  const fetchAppointmentsByMonth = useCallback(
    async currentDate => {
      if (!currentDate) return;
      try {
        setLoading(true);
        const year = currentDate.getFullYear();
        const month = (currentDate.getMonth() + 1).toString().padStart(2, '0');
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
          status: item.status,
        }));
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

  const timeToMinutes = useCallback(timeString => {
    if (!timeString) return 0;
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
    return hours * 60 + minutes;
  }, []);

  const calculateAppointmentStyle = useCallback(
    (startTime, endTime) => {
      const startMinutes = timeToMinutes(startTime);
      const endMinutes = timeToMinutes(endTime);
      const durationMinutes = endMinutes - startMinutes;
      const baseTimeString =
        calendarConfig?.setting?.start_time || timeSlots[0] || '08:00';
      const baseMinutes = timeToMinutes(baseTimeString);
      const minutesFromStart = startMinutes - baseMinutes;
      const top = (minutesFromStart / slotDuration) * CELL_HEIGHT;
      const height = (durationMinutes / slotDuration) * CELL_HEIGHT;
      return {top, height};
    },
    [timeToMinutes, calendarConfig, timeSlots, slotDuration],
  );

  const handleEmptySlotPress = useCallback(
    ({date, time, room, selectedFilter: filterFromCell}) => {
      const filter = filterFromCell || selectedFilter;

      // date string (API + DatePicker standard)
      const formattedDate = date.toISOString().split('T')[0];

      const startTimeDisplay = convertTo24Hour(time);
      // console.log(time, '->', startTimeDisplay);
      // Appointment type decide (0 = Consultation, 1 = Therapy)
      let type = 0;
      if (filter === 'Therapist' || filter === 'Rooms') {
        type = 1;
      }

      const calendarPrefill = {
        type,
        date: formattedDate,
        start_time: startTimeDisplay,
      };

      // header thi relevant id pass karo
      if (filter === 'Rooms') {
        calendarPrefill.roomId = room.id;
      } else if (filter === 'Consultation') {
        // console.log(room.sub_department_id[0]);
        calendarPrefill.consultation_department_id = room.sub_department_id;
        calendarPrefill.doctorId = room.id;
      } else if (filter === 'Therapist') {
        calendarPrefill.therapistId = room.id;
      }

      navigation.navigate(Routes.Appointment, {
        mode: 'add',
        calendarPrefill,
      });
    },
    [navigation, selectedFilter],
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
      return {day: days[date.getDay()], date: date.getDate(), fullDate: date};
    });
  }, [currentDate]);

  useEffect(() => {
    (async () => {
      try {
        const res = await CalendarConfigSetting(selectedFilter);
        // console.log('Calendar config response:', res.data);
        if (res.status !== 200)
          throw new Error('Failed to fetch calendar settings');
        const config = res.data.data;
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

  useEffect(() => {
    fetchAppointmentsByMonth(currentDate);
  }, [currentDate, fetchAppointmentsByMonth]);

  useEffect(() => {
    fetchAppointmentsByDate(today);
    fetchAppointmentsByMonth(today);
  }, []);

  const onPressFilter = useCallback(filter => {
    setSelectedFilter(filter);
  }, []);

  const onPressDate = useCallback(
    async date => {
      setSelectedDate(date);
      await fetchAppointmentsByDate(date);
    },
    [fetchAppointmentsByDate],
  );

  const onPressAdd = useCallback(() => {
    navigation.navigate(Routes.Appointment);
  }, []);

  const onPressHandle = (action, item) => {
    switch (action) {
      case 'view':
        setSelectedAppointment(item);
        setShowDetailsModal(true);
        closeMenu();
        break;
      case 'edit':
        handleEditAppointment(item);
        closeMenu();
        break;
      case 'cancel':
        confirmDelete(item);
        break;
      case 'complete':
        confirmComplete(item);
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

  const confirmComplete = item => {
    setCompleteItem(item);
    closeMenu();
    setShowCompleteModal(true);
  };

  const handleComplete = () => {
    if (!completeItem) return;
    setShowCompleteModal(false);
    const appointmentType = completeItem.type === 1 ? 'Therapy' : 'Consulting';
    navigation.navigate(Routes.BillingAddOrUpdate, {
      mode: 'completeAppointment',
      appointmentId: completeItem.id,
      appointment: completeItem,
      type: appointmentType,
    });
    setCompleteItem(null);
  };

  const cancelComplete = () => {
    setShowCompleteModal(false);
    setCompleteItem(null);
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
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

  const handleEditAppointment = appointment => {
    navigation.navigate(Routes.Appointment, {
      mode: 'edit',
      appointmentId: appointment.id,
    });
  };

  const handleCancelFromModal = () => {
    setShowDetailsModal(false);
    if (selectedAppointment) {
      confirmDelete(selectedAppointment);
    }
  };

  const handleCompleteFromModal = () => {
    setShowDetailsModal(false);
    if (selectedAppointment) {
      confirmComplete(selectedAppointment);
    }
  };

  const onPressMonth = useCallback(direction => {
    closeMenu();
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1, 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1, 1);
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

  const onToggleViewMode = useCallback(async () => {
    closeMenu();
    const newMode = viewMode === 'grid' ? 'list' : 'grid';
    setViewMode(newMode);
    if (newMode === 'grid') {
      await fetchAppointmentsByDate(selectedDate);
    } else {
      await fetchAppointmentsByMonth(currentDate);
    }
  }, [
    viewMode,
    selectedDate,
    currentDate,
    fetchAppointmentsByDate,
    fetchAppointmentsByMonth,
  ]);

  return (
    <>
      <Container style={styles.container}>
        <View style={[styles.header, {backgroundColor: theme.backgroundItem}]}>
          <CalendarHeader
            currentMonth={currentMonth}
            onPressMonth={onPressMonth}
            viewMode={viewMode}
            onToggleViewMode={onToggleViewMode}
            onPressAdd={onPressAdd}
            theme={theme}
          />

          {viewMode === 'grid' && (
            <WeekNavigation
              weekDays={weekDays}
              selectedDate={selectedDate}
              onPressDate={onPressDate}
              onPressWeek={onPressWeek}
              theme={theme}
            />
          )}
          <FilterButtons
            selectedFilter={selectedFilter}
            onPressFilter={onPressFilter}
            theme={theme}
          />
        </View>

        {loading ? (
          <View style={styles.overlay}>
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : viewMode === 'grid' ? (
          <CalendarGridView
            timeSlots={timeSlots}
            calendarConfig={calendarConfig}
            appointments={appointments}
            selectedDate={selectedDate}
            selectedFilter={selectedFilter}
            calculateAppointmentStyle={calculateAppointmentStyle}
            openMenuId={openMenuId}
            openMenu={openMenu}
            closeMenu={closeMenu}
            onPressHandle={onPressHandle}
            theme={theme}
            onEmptySlotPress={handleEmptySlotPress}
          />
        ) : (
          <CalendarListView
            groupedAppointments={groupedAppointments}
            theme={theme}
            onPressHandle={onPressHandle}
          />
        )}
      </Container>

      <AppointmentDetailsModal
        visible={showDetailsModal}
        appointment={selectedAppointment}
        onClose={() => setShowDetailsModal(false)}
        onCancel={handleCancelFromModal}
        onComplete={handleCompleteFromModal}
        onEdit={handleEditAppointment}
        theme={theme}
      />

      <ModalDeleteConfirm
        visible={showDeleteModal}
        onCancel={cancelDelete}
        onConfirm={handleDelete}
        message="Are you sure you want to delete this Appointment?"
      />

      <ConfirmModal
        visible={showCompleteModal}
        title="Mark as Complete?"
        message="Are you sure you want to mark this appointment as complete?"
        onConfirm={handleComplete}
        onCancel={cancelComplete}
        theme={theme}
      />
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
    // paddingBottom: scale(16),
    borderBottomWidth: 1,
    borderBottomColor: Colors.Platinum,
  },
  titleRow: {
    marginBottom: scale(16),
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(64, 197, 146, 0.27)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
});
