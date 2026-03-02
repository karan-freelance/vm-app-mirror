// PatientCard.js
import React from 'react';
import {
  View,
  TouchableOpacity,
  TouchableWithoutFeedback,
  LayoutAnimation,
  StyleSheet,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import StatusInfoPopup from '@components/StatusInfoPopup';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import Text from '@components/Text';

const getStatusColor = status => {
  switch (status) {
    case 'Completed':
      return '#4CAF50';
    case 'Incomplete':
      return '#FF9800';
    case 'In Progress':
      return '#2196F3';
    case 'Drop-out (Incomplete)':
      return '#F44336';
    case 'Prescribed':
      return '#9C27B0';
    case 'Requested Documents':
      return '#FF5722';
    case 'File In Progress (Submitted)':
      return '#CDDC39';
    case 'Claim Settled':
      return '#4CAF50';
    case 'Claim Rejected':
      return '#F44336';
    default:
      return '#757575';
  }
};

const getInitials = name =>
  name
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase();

export default function DesignDummy({
  item,
  index,
  isExpanded,
  onToggleExpand,
  onPressMenu,
  contextType,
  navigation,
  menuButtonRefs,
}) {
  const handleCall = () => {
    // Handle call functionality
    console.log('Calling patient:', item.phone);
  };

  const handleSendFeedbackForm = () => {
    // Handle send feedback form functionality
    console.log('Sending feedback form to:', item.name);
  };

  const handleViewActivities = () => {
    // Handle view activities functionality
    console.log('Viewing activities for:', item.name);
    navigation.navigate('PatientActivities', {patientId: item.id});
  };

  let hasActionButtons = false;
  if (contextType === 'dropout') {
    hasActionButtons = true;
  }
  if (contextType === 'waitinglist') {
    hasActionButtons = true;
  }

  return (
    <View style={styles.card}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => navigation.navigate('Prescription')}
        style={styles.cardHeader}>
        <View style={styles.patientInfoContainer}>
          <View style={styles.avatarContainer}>
            <View
              style={[
                styles.avatarPlaceholder,
                {backgroundColor: getStatusColor(item.status)},
              ]}>
              <Text style={styles.avatarText}>{getInitials(item.name)}</Text>
            </View>
          </View>
          <View style={styles.patientInfo}>
            <Text style={styles.patientName}>{item.name}</Text>
            <View style={styles.infoRow}>
              <FontAwesome name="phone" size={scale.font(15)} color="#666" />
              <Text style={styles.patientDetail}>{item.phone}</Text>
            </View>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons
                name="prescription"
                size={scale.font(15)}
                color="#666"
              />
              <Text style={styles.patientDetail}>
                {item.lastPrescriptionDate}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons
                name="id-card-outline"
                size={scale.font(15)}
                color="#666"
              />
              <Text style={styles.patientDetail}>{item.uhidNo}</Text>
            </View>
          </View>
        </View>
        <View style={styles.headerActions}>
          <View
            style={[
              styles.statusIndicator,
              {backgroundColor: getStatusColor(item.status)},
            ]}
          />
          <TouchableWithoutFeedback onPress={onPressMenu}>
            <View
              style={styles.menuButton}
              ref={ref => (menuButtonRefs.current[index] = ref)}>
              <Feather
                name="more-vertical"
                size={scale.font(24)}
                color="#555"
              />
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.viewMoreButton}
        activeOpacity={0.7}
        onPress={onToggleExpand}>
        <Text semiBold size={15} style={styles.viewMoreText}>
          {isExpanded ? 'View Less' : 'View More'}
        </Text>
        <MaterialIcons
          name={isExpanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
          size={scale.font(16)}
          color="#0a7d3e"
        />
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.expandedContent}>
          <View style={styles.section}>
            <View style={styles.sectionTitleContainer}>
              <FontAwesome
                name="user-md"
                size={scale.font(18)}
                color="#0a7d3e"
              />
              <Text style={styles.sectionTitle}>Doctor & Deparment</Text>
            </View>
            <View style={styles.sectionContent}>
              <Text style={styles.sectionLabel}>
                Doctor: {item.doctor_name || 'Not Assigned'}
              </Text>
              <Text style={styles.sectionLabel}>
                Department: {item.department_name || 'Not Assigned'}
              </Text>
            </View>
          </View>
          {(contextType === 'all' ||
            contextType === 'therapy' ||
            contextType === 'waitinglist' ||
            contextType === 'dropout') && (
            <View style={styles.section}>
              <View style={styles.sectionTitleContainer}>
                <MaterialCommunityIcons
                  name="clipboard-text-outline"
                  size={scale.font(18)}
                  color="#0a7d3e"
                />
                <Text style={styles.sectionTitle}>Last Case Data</Text>
              </View>
              <View style={styles.sectionContent}>
                <Text style={styles.sectionLabel}>
                  Last Followup Date: {item.followUp.nextFollowupDate}
                </Text>
                <Text style={styles.sectionLabel}>
                  Diagnosis: {item.lastCaseData.diagnosis}
                </Text>
                <Text style={styles.sectionLabel}>
                  Prescribed Therapy:{' '}
                  {item.lastCaseData.prescribedTherapy.join(', ')}
                </Text>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Therapy Status:</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: getStatusColor(
                          item.lastCaseData.therapyStatus,
                        ),
                      },
                    ]}>
                    <Text style={styles.statusText}>
                      {item.lastCaseData.therapyStatus}
                    </Text>
                  </View>
                  <StatusInfoPopup
                    title="Therapy Status"
                    currentStatus={item.lastCaseData.therapyStatus}
                    allStatuses={[
                      'Prescribed',
                      'In Progress',
                      'Completed',
                      'Drop-out (Incomplete)',
                    ]}
                  />
                </View>
              </View>
            </View>
          )}

          {(contextType === 'all' ||
            contextType === 'dropout' ||
            contextType === 'followup') && (
            <View style={styles.section}>
              <View style={styles.sectionTitleContainer}>
                <MaterialIcons
                  name="event-note"
                  size={scale.font(18)}
                  color="#0a7d3e"
                />
                <Text style={styles.sectionTitle}>Follow Up</Text>
              </View>
              <View style={styles.sectionContent}>
                <Text style={styles.sectionLabel}>
                  Last Remarks: {item.followUp.lastRemarks}
                </Text>
                <Text style={styles.sectionLabel}>
                  Next Followup Date: {item.followUp.nextFollowupDate}
                </Text>
              </View>
            </View>
          )}

          {(contextType === 'all' ||
            contextType === 'dropout' ||
            contextType === 'recent') && (
            <View style={styles.section}>
              <View style={styles.sectionTitleContainer}>
                <MaterialIcons
                  name="health-and-safety"
                  size={scale.font(18)}
                  color="#0a7d3e"
                />
                <Text style={styles.sectionTitle}>Insurance</Text>
              </View>
              <View style={styles.sectionContent}>
                <Text style={styles.sectionLabel}>
                  Ayush Claim: {item.insurance.ayushClaim}
                </Text>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Insurance Status:</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {backgroundColor: getStatusColor(item.insurance.status)},
                    ]}>
                    <Text style={styles.statusText}>
                      {item.insurance.status}
                    </Text>
                  </View>
                  <StatusInfoPopup
                    title="Insurance Status"
                    currentStatus={item.insurance.status}
                    allStatuses={[
                      'New',
                      'Requested Documents',
                      'Documents Received',
                      'Preparing File',
                      'File In Progress (Submitted)',
                      'Claim Approved',
                      'Claim Settled',
                      'Claim Rejected',
                    ]}
                  />
                </View>
              </View>
            </View>
          )}

          {(contextType === 'all' || contextType === 'dropout') && (
            <View style={styles.section}>
              <View style={styles.sectionTitleContainer}>
                <MaterialIcons
                  name="event-note"
                  size={scale.font(18)}
                  color="#0a7d3e"
                />
                <Text style={styles.sectionTitle}>Dropout</Text>
              </View>
              <View style={styles.sectionContent}>
                <Text style={styles.sectionLabel}>
                  Type of Reason: {item.followUp.lastRemarks}
                </Text>
                <Text style={styles.sectionLabel}>
                  Remarks: {item.followUp.lastRemarks}
                </Text>
                <Text style={styles.sectionLabel}>Result : -</Text>
              </View>
            </View>
          )}

          {contextType === 'all' && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>
                Balance Amount:{' '}
                <Text
                  style={{
                    fontWeight: '600',
                    fontSize: scale.font(14),
                    color: item.billing?.balance >= 0 ? '#4CAF50' : '#F44336',
                  }}>
                  ₹ {item.billing?.balance ?? 0}
                </Text>
              </Text>
            </View>
          )}

          <View style={styles.overallStatusSection}>
            <Text style={styles.overallStatusLabel}>Overall Status:</Text>
            <View
              style={[
                styles.overallStatusBadge,
                {backgroundColor: getStatusColor(item.status)},
              ]}>
              <Text style={styles.overallStatusText}>{item.status}</Text>
            </View>
            <StatusInfoPopup
              title="Overall Status"
              currentStatus={item.status}
              allStatuses={['Active', 'Incomplete', 'Completed', 'Favorites']}
            />
          </View>

          {/* Action Buttons */}
          {hasActionButtons && (
            <View style={styles.actionButtonsContainer}>
              {contextType === 'dropout' && (
                <>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.callButton]}
                    onPress={handleCall}
                    activeOpacity={0.7}>
                    <FontAwesome
                      name="phone"
                      size={scale.font(15)}
                      color={Colors.LogoColor}
                    />
                    <Text style={styles.actionButtonText}>Call</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionButton, styles.callButton]}
                    onPress={handleSendFeedbackForm}
                    activeOpacity={0.7}>
                    <MaterialIcons
                      name="feedback"
                      size={scale.font(15)}
                      color={Colors.LogoColor}
                    />
                    <Text style={styles.actionButtonText}>Feedback</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionButton, styles.callButton]}
                    onPress={handleViewActivities}
                    activeOpacity={0.7}>
                    <MaterialIcons
                      name="visibility"
                      size={scale.font(15)}
                      color={Colors.LogoColor}
                    />
                    <Text style={styles.actionButtonText}>Activities</Text>
                  </TouchableOpacity>
                </>
              )}
              {contextType === 'waitinglist' && (
                <>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.RedButton]}
                    onPress={handleCall}
                    activeOpacity={0.7}>
                    <FontAwesome
                      name="trash"
                      size={scale.font(15)}
                      color={Colors.Red}
                    />
                    <Text style={styles.redactionButtonText}>Remove</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionButton, styles.callButton]}
                    onPress={handleViewActivities}
                    activeOpacity={0.7}>
                    <FontAwesome
                      name="edit"
                      size={scale.font(15)}
                      color={Colors.LogoColor}
                    />
                    <Text style={styles.actionButtonText}>
                      Edit Basic Detail
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.GrayWhite,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    paddingVertical: scale(16),
    backgroundColor: 'white',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: scale(0), height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  title: {
    fontSize: scale.font(22),
    fontWeight: 'bold',
    color: '#000',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0a7d3e',
    paddingHorizontal: scale(12),
    paddingVertical: scale(8),
    borderRadius: 8,
    elevation: 2,
  },
  addButtonText: {
    color: 'white',
    marginLeft: scale(6),
    fontWeight: '500',
  },
  tabContainer: {
    paddingVertical: scale(12),
    backgroundColor: 'white',
    marginBottom: scale(8),
    shadowColor: '#000',
    shadowOffset: {width: scale(0), height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  tab: {
    paddingHorizontal: scale(20),
    paddingVertical: scale(8),
    marginHorizontal: scale(6),
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  activeTab: {
    backgroundColor: '#0a7d3e',
  },
  tabText: {
    color: '#555',
    fontWeight: '500',
  },
  activeTabText: {
    color: 'white',
    fontWeight: '500',
  },
  patientList: {
    paddingHorizontal: scale(16),
    paddingBottom: scale(16),
    paddingTop: scale(8),
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: scale(16),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: scale(0),
      height: scale(2),
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: scale(16),
  },
  patientInfoContainer: {
    flexDirection: 'row',
    flex: 1,
  },
  avatarContainer: {
    marginRight: scale(12),
  },
  avatar: {
    width: scale(50),
    height: scale(50),
    borderRadius: 25,
  },
  avatarPlaceholder: {
    width: scale(50),
    height: scale(50),
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: 'white',
    fontSize: scale.font(18),
    fontWeight: 'bold',
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: scale.font(18),
    fontWeight: '600',
    color: '#000',
    marginBottom: scale(6),
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(4),
  },
  patientDetail: {
    fontSize: scale.font(14),
    color: '#555',
    marginLeft: scale(8),
    fontWeight: 'bold',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  statusIndicator: {
    width: scale(8),
    height: scale(8),
    borderRadius: 4,
    marginTop: scale(6),
    marginRight: scale(8),
  },
  menuButton: {
    padding: scale(4),
  },
  viewMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(12),
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#fafafa',
  },
  viewMoreText: {
    color: '#0a7d3e',
    fontWeight: '500',
    marginRight: scale(4),
  },
  expandedContent: {
    padding: scale(16),
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  section: {
    marginBottom: scale(16),
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: scale(12),
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(12),
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: scale(8),
  },
  sectionTitle: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: '#0a7d3e',
    marginLeft: scale(8),
  },
  sectionContent: {
    paddingHorizontal: scale(4),
  },
  diagnosisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: scale(8),
  },
  diagnosisItem: {
    flex: 1,
  },
  infoItem: {
    marginBottom: scale(8),
  },
  sectionLabel: {
    fontSize: scale.font(14),
    color: '#333',
    fontWeight: '500',
    marginBottom: scale(4),
  },
  sectionValue: {
    fontSize: scale.font(14),
    color: '#555',
  },
  statusRow: {
    marginTop: scale(4),
    flexDirection: 'row',
    alignItems: 'center',
  },
  Row: {
    marginTop: scale(4),
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginTop: scale(4),
  },
  statusText: {
    color: 'white',
    fontSize: scale.font(12),
    fontWeight: '500',
  },
  overallStatusSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    padding: scale(12),
    borderRadius: 8,
  },
  overallStatusLabel: {
    fontSize: scale.font(15),
    fontWeight: '600',
    color: '#333',
    marginRight: scale(8),
  },
  statusLabel: {
    fontSize: scale.font(15),
    fontWeight: '600',
    color: '#333',
    marginRight: scale(8),
  },
  overallStatusBadge: {
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    borderRadius: 4,
    width: scale(100),
  },
  overallStatusText: {
    color: 'white',
    fontSize: scale.font(13),
    fontWeight: '500',
  },
  // New Action Buttons Styles
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: scale(16),
    paddingTop: scale(16),
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(12),
    paddingHorizontal: scale(8),
    borderRadius: 8,
    marginHorizontal: scale(4),
  },
  callButton: {
    borderColor: Colors.LogoColor,
    borderWidth: scale.font(2),
    backgroundColor: 'white',
  },
  RedButton: {
    borderColor: Colors.Red,
    borderWidth: scale.font(2),
    backgroundColor: 'white',
  },
  feedbackButton: {
    borderColor: Colors.LogoColor,
    borderWidth: scale.font(2),
    backgroundColor: 'white',
  },
  activitiesButton: {
    borderColor: Colors.LogoColor,
    borderWidth: scale.font(2),
    backgroundColor: 'white',
  },
  actionButtonText: {
    color: Colors.LogoColor,
    fontSize: scale.font(12),
    fontWeight: '600',
    marginLeft: scale(6),
    textAlign: 'center',
  },
  redactionButtonText: {
    color: Colors.Red,
    fontSize: scale.font(12),
    fontWeight: '600',
    marginLeft: scale(6),
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  actionMenu: {
    position: 'absolute',
    width: scale(220),
    backgroundColor: 'white',
    borderRadius: scale(12),
    padding: scale(8),
    shadowColor: '#000',
    shadowOffset: {width: scale(0), height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    borderRadius: 8,
  },
  actionText: {
    marginLeft: scale(12),
    fontSize: scale.font(14),
    color: '#333',
  },
  actionDivider: {
    height: scale(1),
    backgroundColor: '#eee',
    marginVertical: scale(4),
  },
  deleteText: {
    color: '#e53935',
    fontWeight: '500',
  },
});
