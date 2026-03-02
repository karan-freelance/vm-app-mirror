import React, {useState, useRef} from 'react';
import {View, StyleSheet, ScrollView, TouchableOpacity} from 'react-native';
import {Colors} from '@configs';
import Text from '@components/Text';
import Icon from '@components/Icon';
import scale from '@utils/scale';
import Theme from '@style/Theme';

const CalendarListView = ({groupedAppointments, theme, onPressHandle}) => {
  const [openMenuId, setOpenMenuId] = useState(null);
  const [menuPosition, setMenuPosition] = useState('bottom');
  const menuButtonRefs = useRef({});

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

  const renderAppointmentCard = (appointment, index) => {
    const menuId = `${index}`;
    const isMenuOpen = openMenuId === menuId;

    const isCompleted = appointment.status === 1;
    const cardBg = isCompleted ? '#F3F4F6' : theme.backgroundItem;
    const borderColor = isCompleted ? '#9CA3AF' : Colors.Platinum;

    const now = new Date();
    const [endHour, endMin] = appointment.endTime24?.split(':').map(Number) || [
      0, 0,
    ];
    const appointmentEndTime = new Date(appointment.date);
    appointmentEndTime.setHours(endHour, endMin, 0);
    const isPastAppointment = appointmentEndTime < now;

    const handleMenuToggle = () => {
      if (!isMenuOpen) {
        const buttonRef = menuButtonRefs.current[menuId];
        if (buttonRef) {
          buttonRef.measure((x, y, width, height, pageX, pageY) => {
            const screenHeight = 800; // Approximate screen height
            const menuHeight = 150; // Approximate menu height
            const spaceBelow = screenHeight - pageY - height;

            if (spaceBelow < menuHeight) {
              setMenuPosition('top');
            } else {
              setMenuPosition('bottom');
            }
          });
        }
        setOpenMenuId(menuId);
      } else {
        setOpenMenuId(null);
      }
    };

    return (
      <View
        key={index}
        style={[
          styles.appointmentCard,
          {backgroundColor: cardBg, borderWidth: 1, borderColor},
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
          {isCompleted && (
            <View style={styles.completedBadgeInline}>
              <Text size={10} lineHeight={13} white bold>
                COMPLETED
              </Text>
            </View>
          )}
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

        <View style={styles.menuContainer}>
          <TouchableOpacity
            ref={ref => (menuButtonRefs.current[menuId] = ref)}
            style={styles.menuButton}
            onPress={handleMenuToggle}>
            <Icon
              name="more-vertical"
              iconType="Feather"
              size={20}
              color={theme.text}
            />
          </TouchableOpacity>

          {isMenuOpen && (
            <View
              style={[
                styles.menuDropdown,
                menuPosition === 'top' ? {bottom: scale(36)} : {top: scale(36)},
                {
                  backgroundColor: theme.backgroundItem,
                  shadowColor: theme.text,
                },
              ]}>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  setOpenMenuId(null);
                  onPressHandle('view', appointment);
                }}>
                <Icon
                  name="eye"
                  iconType="Feather"
                  size={16}
                  color={Colors.DarkJungleGreen}
                />
                <Text
                  size={14}
                  lineHeight={18}
                  color={theme.text}
                  marginLeft={8}>
                  View
                </Text>
              </TouchableOpacity>
              <View style={styles.menuDivider} />
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  setOpenMenuId(null);
                  onPressHandle('edit', appointment);
                }}>
                <Icon
                  name="edit-2"
                  iconType="Feather"
                  size={16}
                  color={Colors.LogoColor}
                />
                <Text
                  size={14}
                  lineHeight={18}
                  color={Colors.LogoColor}
                  marginLeft={8}>
                  Edit
                </Text>
              </TouchableOpacity>

              {!isCompleted && !isPastAppointment && (
                <>
                  <View style={styles.menuDivider} />
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => {
                      setOpenMenuId(null);
                      onPressHandle('complete', appointment);
                    }}>
                    <Icon
                      name="check-circle"
                      iconType="Feather"
                      size={16}
                      color={Colors.LogoColor}
                    />
                    <Text
                      size={14}
                      lineHeight={18}
                      color={Colors.LogoColor}
                      marginLeft={8}>
                      Mark as Complete
                    </Text>
                  </TouchableOpacity>
                </>
              )}

              <View style={styles.menuDivider} />

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  setOpenMenuId(null);
                  onPressHandle('cancel', appointment);
                }}>
                <Icon
                  name="x-circle"
                  iconType="Feather"
                  size={16}
                  color={Colors.LogoColor}
                />
                <Text
                  size={14}
                  lineHeight={18}
                  color={Colors.LogoColor}
                  marginLeft={8}>
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  };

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
};

const styles = StyleSheet.create({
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
    flexDirection: 'row',
    alignItems: 'center',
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
  menuContainer: {
    position: 'relative',
    marginLeft: scale(12),
  },
  menuButton: {
    padding: scale(8),
  },
  menuDropdown: {
    position: 'absolute',
    right: 0,
    minWidth: scale(140),
    borderRadius: scale(8),
    paddingVertical: scale(8),
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 1000,
  },
  menuItem: {
    ...Theme.flexDirection,
    alignItems: 'center',
    paddingHorizontal: scale(16),
    paddingVertical: scale(12),
  },
  menuDivider: {
    height: 1,
    backgroundColor: Colors.Platinum,
    marginVertical: scale(4),
  },
  completedBadge: {
    position: 'absolute',
    top: scale(8),
    left: scale(8),
    backgroundColor: '#6B7280',
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    borderRadius: scale(4),
    zIndex: 1,
  },
  completedBadgeInline: {
    alignSelf: 'flex-start',
    backgroundColor: '#6B7280',
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    borderRadius: scale(4),
    marginBottom: scale(4),
  },
});

export default CalendarListView;
