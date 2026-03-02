import React from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Pressable,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Colors} from '@configs';
import Text from '@components/Text';
import Icon from '@components/Icon';
import scale from '@utils/scale';
import Theme from '@style/Theme';

const AppointmentDetailsModal = ({
  visible,
  appointment,
  onClose,
  onCancel,
  onComplete,
  onEdit,
  theme,
}) => {
  const insets = useSafeAreaInsets();

  if (!appointment) return null;

  const isCompleted = appointment.status === 1;

  // Calculate if appointment is in the past
  const isPastAppointment = (() => {
    try {
      const now = new Date();
      const appointmentEndTime = new Date(appointment.date);

      if (appointment.endTime24) {
        const [endHour, endMin] = appointment.endTime24
          ?.split(':')
          .map(Number) || [0, 0];
        appointmentEndTime.setHours(endHour, endMin, 0);
      }
      // console.log(appointment);

      return appointmentEndTime < now;
    } catch (error) {
      return false;
    }
  })();

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View
          style={[
            styles.modalContent,
            {
              backgroundColor: theme?.backgroundItem || Colors.White,
              maxHeight: '90%',
            },
          ]}>
          <View style={styles.modalHeader}>
            <View>
              <Text
                size={20}
                lineHeight={24}
                color={theme?.text || Colors.DarkJungleGreen}
                bold>
                Appointment Details
              </Text>
              <View
                style={[
                  styles.statusBadge,
                  isCompleted && {backgroundColor: '#6B7280' + '15'},
                ]}>
                <View
                  style={[
                    styles.statusDot,
                    isCompleted && {backgroundColor: '#6B7280'},
                  ]}
                />
                <Text
                  size={12}
                  lineHeight={15}
                  color={isCompleted ? '#6B7280' : Colors.LogoColor}
                  semiBold
                  marginLeft={4}>
                  {isCompleted ? 'Completed' : 'Scheduled'}
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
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
            contentContainerStyle={styles.modalBodyContent}
            showsVerticalScrollIndicator={true}
            nestedScrollEnabled={true}
            bounces={true}
            keyboardShouldPersistTaps="handled">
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
                  color={theme?.text || Colors.DarkJungleGreen}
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
                    color={theme?.text || Colors.DarkJungleGreen}
                    semiBold
                    style={styles.infoValue}>
                    {appointment.patientName}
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
                  color={theme?.text || Colors.DarkJungleGreen}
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
                    color={theme?.text || Colors.DarkJungleGreen}
                    semiBold
                    style={styles.infoValue}>
                    {appointment.date?.toLocaleDateString('en-US', {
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
                      color={theme?.text || Colors.DarkJungleGreen}
                      semiBold
                      marginLeft={6}>
                      {appointment.startTime} - {appointment.endTime}
                    </Text>
                  </View>
                </View>
                {appointment.type === 1 && (
                  <>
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
                          color={theme?.text || Colors.DarkJungleGreen}
                          semiBold
                          marginLeft={6}>
                          {appointment.room}
                        </Text>
                      </View>
                    </View>
                  </>
                )}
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
                  color={theme?.text || Colors.DarkJungleGreen}
                  bold
                  marginLeft={8}>
                  {appointment.type === 1
                    ? 'Therapy Details'
                    : 'Consultation Details'}
                </Text>
              </View>
              <View style={styles.infoCard}>
                {appointment.type === 1 ? (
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
                        color={theme?.text || Colors.DarkJungleGreen}
                        semiBold
                        style={styles.infoValue}>
                        {appointment.therapyName || 'N/A'}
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
                        color={theme?.text || Colors.DarkJungleGreen}
                        semiBold
                        style={styles.infoValue}>
                        {appointment.therapist || 'N/A'}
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
                      color={theme?.text || Colors.DarkJungleGreen}
                      semiBold
                      style={styles.infoValue}>
                      {appointment.doctorName || 'N/A'}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </ScrollView>

          <View
            style={[
              styles.modalFooter,
              {paddingBottom: Math.max(insets.bottom, scale(20))},
            ]}>
            {!isCompleted && (
              <>
                {!isPastAppointment && (
                  <TouchableOpacity
                    style={[
                      styles.footerButton,
                      styles.completeButton,
                      {backgroundColor: Colors.LogoColor},
                    ]}
                    onPress={() => {
                      onClose();
                      onComplete && onComplete(appointment);
                    }}>
                    <Icon
                      name="check-circle"
                      iconType="Feather"
                      size={18}
                      color={Colors.White}
                    />
                    <Text
                      size={14}
                      lineHeight={18}
                      white
                      semiBold
                      marginLeft={8}>
                      Mark as Complete
                    </Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={[styles.footerButton, styles.cancelButton]}
                  onPress={() => {
                    onClose();
                    onCancel && onCancel(appointment);
                  }}>
                  <Icon
                    name="x-circle"
                    iconType="Feather"
                    size={18}
                    color="#DC2626"
                  />
                  <Text
                    size={14}
                    lineHeight={18}
                    color="#DC2626"
                    semiBold
                    marginLeft={8}>
                    Cancel Appointment
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.footerButton,
                    styles.editButton,
                    {backgroundColor: Colors.White},
                  ]}
                  onPress={() => {
                    onClose();
                    onEdit && onEdit(appointment);
                  }}>
                  <Icon
                    name="edit-2"
                    iconType="Feather"
                    size={18}
                    color={Colors.LogoColor}
                  />
                  <Text
                    size={14}
                    lineHeight={18}
                    white
                    semiBold
                    style={{color: Colors.LogoColor}}
                    marginLeft={8}>
                    Edit
                  </Text>
                </TouchableOpacity>
              </>
            )}
            <TouchableOpacity
              style={[
                styles.footerButton,
                styles.closeModalButton,
                {backgroundColor: Colors.LogoColor},
              ]}
              onPress={onClose}>
              <Text size={14} lineHeight={18} white semiBold>
                Close
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: scale(16),
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '100%',
    maxWidth: scale(500),
    borderRadius: scale(20),
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    flexDirection: 'column',
    overflow: 'hidden',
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
    marginTop: scale(8),
    paddingHorizontal: scale(8),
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
    padding: scale(4),
  },
  modalBody: {
    flexShrink: 1,
  },
  modalBodyContent: {
    paddingHorizontal: scale(20),
    paddingTop: scale(10),
    paddingBottom: scale(10),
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
    backgroundColor: Colors.Platinum + '30',
    borderRadius: scale(12),
    padding: scale(16),
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: scale(8),
  },
  infoLabel: {
    flex: 1,
  },
  infoValue: {
    flex: 2,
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
    flex: 2,
    justifyContent: 'flex-end',
  },
  roomContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 2,
    justifyContent: 'flex-end',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: scale(20),
    paddingTop: scale(16),
    borderTopWidth: 1,
    borderTopColor: Colors.Platinum,
    gap: scale(12),
    flexWrap: 'wrap',
  },
  footerButton: {
    flex: 1,
    minWidth: scale(140),
    height: scale(48),
    borderRadius: scale(12),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(12),
  },
  completeButton: {
    shadowColor: Colors.LogoColor,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  cancelButton: {
    backgroundColor: Colors.White,
    borderWidth: 1.5,
    borderColor: '#DC2626',
  },
  editButton: {
    borderColor: Colors.LogoColor,
    borderWidth: 1,
    shadowColor: Colors.White,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  closeModalButton: {
    shadowColor: Colors.LogoColor,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
});

export default AppointmentDetailsModal;
