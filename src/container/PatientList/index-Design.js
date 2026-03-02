'use client';

import {useState, useRef, useEffect} from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  StatusBar,
  Modal,
  TouchableWithoutFeedback,
  SafeAreaView,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import StatusInfoPopup from '@components/StatusInfoPopup';
const {width} = Dimensions.get('window');

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

// Define Text component at the top of the file
import Text from '@components/Text';
import Colors from '@configs/Colors';

export default function PatientList({navigation}) {
  const [activeTab, setActiveTab] = useState('All');
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [menuPosition, setMenuPosition] = useState({top: 0, right: 0});
  const [expandedCards, setExpandedCards] = useState({});

  const menuButtonRefs = useRef({});

  const tabs = ['All', 'Active', 'Incomplete', 'Complete', 'Favorites'];

  const patients = [
    {
      id: '1',
      name: 'Dainit Patel',
      phone: '+91 9033280027',
      lastPrescriptionDate: '09-04-2025',
      uhidNo: 'UHID-123456',
      avatar: null,
      lastCaseData: {
        diagnosis: 'Chronic Lower Back Pain',
        system: 'Musculoskeletal',
        prescribedTherapy: ['Therapy 1', 'Therapy 2'],
        therapyStatus: 'In Progress',
      },
      insurance: {
        ayushClaim: 'Yes',
        status: 'File In Progress (Submitted)',
      },
      followUp: {
        lastRemarks: 'Patient showing improvement with current therapy regimen',
        nextFollowupDate: '15-05-2025',
      },
      billing: {
        balance: -1200,
      },
      status: 'In Progress',
      status: 'Incomplete',
    },
    {
      id: '2',
      name: 'Rajesh Kumar',
      phone: '+91 9876543210',
      lastPrescriptionDate: '05-04-2025',
      uhidNo: 'UHID-789012',
      avatar: null,
      lastCaseData: {
        diagnosis: 'Migraine',
        system: 'Neurological',
        prescribedTherapy: ['Therapy 3', 'Therapy 4'],
        therapyStatus: 'Completed',
      },
      insurance: {
        ayushClaim: 'No',
        status: 'Claim Settled',
      },
      followUp: {
        lastRemarks:
          'Treatment completed successfully. Recommended follow-up in 3 months.',
        nextFollowupDate: '20-07-2025',
      },
      billing: {
        balance: 100,
      },
      status: 'Completed',
    },
    {
      id: '3',
      name: 'Priya Sharma',
      phone: '+91 8765432109',
      lastPrescriptionDate: '01-04-2025',
      uhidNo: 'UHID-345678',
      avatar: null,
      lastCaseData: {
        diagnosis: 'Arthritis',
        system: 'Musculoskeletal',
        prescribedTherapy: ['Therapy 5', 'Therapy 6'],
        therapyStatus: 'Drop-out (Incomplete)',
      },
      insurance: {
        ayushClaim: 'Yes',
        status: 'Requested Documents',
      },
      followUp: {
        lastRemarks: 'Patient discontinued treatment. Follow-up required.',
        nextFollowupDate: '10-05-2025',
      },
      billing: {
        balance: 500,
      },
      status: 'Incomplete',
    },
  ];

  const handleMenuPress = (patient, index) => {
    if (menuButtonRefs.current[index]) {
      menuButtonRefs.current[index].measure(
        (x, y, width, height, pageX, pageY) => {
          setMenuPosition({
            top: pageY - 100,
            right: 20,
          });
          setSelectedPatient(patient);
          setMenuVisible(true);
        },
      );
    }
  };

  const handleActionPress = action => {
    // Handle different actions
    switch (action) {
      case 'appointment':
        console.log('Set appointment for', selectedPatient?.name);
        break;
      case 'waiting':
        console.log('Add to waiting list', selectedPatient?.name);
        break;
      case 'addRemark':
        console.log('Add remark for', selectedPatient?.name);
        break;
      case 'viewRemark':
        console.log('View remark for', selectedPatient?.name);
        break;
      case 'editStatus':
        console.log('Edit status for', selectedPatient?.name);
        break;
      case 'delete':
        console.log('Delete record for', selectedPatient?.name);
        break;
      default:
        break;
    }
    setMenuVisible(false);
  };

  const toggleCardExpansion = id => {
    // Configure the animation
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    // Toggle the expanded state
    setExpandedCards(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const getStatusColor = status => {
    switch (status) {
      case 'Completed':
        return '#4CAF50'; // Green
      case 'Incomplete':
        return '#FF9800'; // Orange
      case 'In Progress':
        return '#2196F3'; // Blue
      case 'Drop-out (Incomplete)':
        return '#F44336'; // Red
      case 'Prescribed':
        return '#9C27B0'; // Purple
      case 'Estimation Provided':
        return '#00BCD4'; // Cyan
      case 'Insurance Applicable':
        return '#3F51B5'; // Indigo
      case 'Requested Documents':
        return '#FF5722'; // Deep Orange
      case 'Documents Received':
        return '#009688'; // Teal
      case 'Preparing File':
        return '#8BC34A'; // Light Green
      case 'File In Progress (Submitted)':
        return '#CDDC39'; // Lime
      case 'Claim Settled':
        return '#4CAF50'; // Green
      case 'Claim Rejected':
        return '#F44336'; // Red
      default:
        return '#757575'; // Grey
    }
  };

  const getInitials = name => {
    if (!name) return '??';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  const renderPatientCard = ({item, index}) => {
    const isExpanded = !!expandedCards[item.id];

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
                <FontAwesome name="phone" size={14} color="#666" />
                <Text style={styles.patientDetail}>{item.phone}</Text>
              </View>
              <View style={styles.infoRow}>
                <MaterialCommunityIcons
                  name="prescription"
                  size={14}
                  color="#666"
                />
                <Text style={styles.patientDetail}>
                  {item.lastPrescriptionDate}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="id-card-outline" size={14} color="#666" />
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
            <TouchableWithoutFeedback
              onPress={() => handleMenuPress(item, index)}>
              <View
                style={styles.menuButton}
                ref={ref => (menuButtonRefs.current[index] = ref)}>
                <Feather name="more-vertical" size={20} color="#555" />
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.viewMoreButton}
          activeOpacity={0.7}
          onPress={() => toggleCardExpansion(item.id)}>
          <Text style={styles.viewMoreText}>
            {isExpanded ? 'View Less' : 'View More'}
          </Text>
          <MaterialIcons
            name={isExpanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
            size={20}
            color="#0a7d3e"
          />
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.expandedContent}>
            {/* Last Case Data */}
            <View style={styles.section}>
              <View style={styles.sectionTitleContainer}>
                <MaterialCommunityIcons
                  name="clipboard-text-outline"
                  size={18}
                  color="#0a7d3e"
                />
                <Text style={styles.sectionTitle}>Last Case Data</Text>
              </View>
              <View style={styles.sectionContent}>
                <View style={styles.diagnosisRow}>
                  <View style={styles.diagnosisItem}>
                    <Text style={styles.sectionLabel}>
                      Diagnosis: {item.lastCaseData.diagnosis}
                    </Text>
                    {/* <Text style={styles.sectionValue}></Text> */}
                  </View>
                  {/* <View style={styles.diagnosisItem}>
                        <Text style={styles.sectionLabel}>System:</Text>
                        <Text style={styles.sectionValue}>
                            {item.lastCaseData.system}
                        </Text>
                    </View> */}
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.sectionLabel}>Prescribed Therapy:</Text>
                  <Text style={styles.sectionValue}>
                    {item.lastCaseData.prescribedTherapy.join(', ')}
                  </Text>
                </View>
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
            {/* Follow Up */}
            <View style={styles.section}>
              <View style={styles.sectionTitleContainer}>
                <MaterialIcons name="event-note" size={18} color="#0a7d3e" />
                <Text style={styles.sectionTitle}>Follow Up</Text>
              </View>
              <View style={styles.sectionContent}>
                <View style={styles.infoItem}>
                  <Text style={styles.sectionLabel}>Last Remarks:</Text>
                  <Text style={styles.sectionValue}>
                    {item.followUp.lastRemarks}
                  </Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.sectionLabel}>
                    Next Followup Date: {item.followUp.nextFollowupDate}
                  </Text>
                  {/* <Text style={[styles.sectionValue, {fontWeight: '500' }]}>
                        {item.followUp.nextFollowupDate}
                    </Text> */}
                </View>
              </View>
            </View>
            {/* Insurance */}
            <View style={styles.section}>
              <View style={styles.sectionTitleContainer}>
                <MaterialIcons
                  name="health-and-safety"
                  size={18}
                  color="#0a7d3e"
                />
                <Text style={styles.sectionTitle}>Insurance</Text>
              </View>
              <View style={styles.sectionContent}>
                <View style={styles.infoItem}>
                  <Text style={styles.sectionLabel}>
                    Ayush Claim:{' '}
                    <>
                      <Text
                        style={[
                          styles.sectionValue,
                          {
                            color:
                              item.insurance.ayushClaim === 'Yes'
                                ? '#4CAF50'
                                : '#F44336',
                            fontWeight: '500',
                          },
                        ]}>
                        {item.insurance.ayushClaim}
                      </Text>
                    </>
                  </Text>
                </View>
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
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>
                Balance Amount:{' '}
                <>
                  <Text
                    style={{
                      fontWeight: '600',
                      fontSize: 14,
                      color: item.billing?.balance >= 0 ? '#4CAF50' : '#F44336',
                    }}>
                    ₹ {item.billing?.balance ?? 0}
                  </Text>
                </>
              </Text>
            </View>

            {/* Overall Status */}
            <View style={styles.overallStatusSection}>
              <Text style={styles.overallStatusLabel}>Overall Status:</Text>{' '}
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
          </View>
        )}
      </View>
    );
  };

  const renderTabItem = ({item}) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => setActiveTab(item)}
      style={[styles.tab, activeTab === item && styles.activeTab]}>
      <Text
        style={[styles.tabText, activeTab === item && styles.activeTabText]}>
        {item}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.tabContainer}>
        <FlatList
          data={tabs}
          horizontal
          showsHorizontalScrollIndicator={false}
          renderItem={renderTabItem}
          keyExtractor={item => item}
        />
      </View>

      <FlatList
        data={patients}
        renderItem={renderPatientCard}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.patientList}
        showsVerticalScrollIndicator={false}
      />

      {/* Action Menu Modal */}
      <Modal
        transparent={true}
        visible={menuVisible}
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}>
        <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.actionMenu,
                {top: menuPosition.top, right: menuPosition.right},
              ]}>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('appointment')}>
                <Feather name="phone-call" size={20} color="#333" />
                <Text style={styles.actionText}>Call</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('appointment')}>
                <Feather name="message-square" size={20} color="#333" />
                <Text style={styles.actionText}>Message</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('appointment')}>
                <Feather name="calendar" size={20} color="#333" />
                <Text style={styles.actionText}>Set Appointment</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('waiting')}>
                <Feather name="arrow-right" size={20} color="#333" />
                <Text style={styles.actionText}>Add to Waiting List</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('addRemark')}>
                <Feather name="file-text" size={20} color="#333" />
                <Text style={styles.actionText}>View Activity</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('editStatus')}>
                <Feather name="edit" size={20} color="#333" />
                <Text style={styles.actionText}>Edit Patient Detail</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('editStatus')}>
                <Feather name="upload" size={20} color="#333" />
                <Text style={styles.actionText}>Upload Documents</Text>
              </TouchableOpacity>

              <View style={styles.actionDivider} />

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('delete')}>
                <AntDesign name="delete" size={20} color="#e53935" />
                <Text style={[styles.actionText, styles.deleteText]}>
                  Delete Record
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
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
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: 'white',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0a7d3e',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    elevation: 2,
  },
  addButtonText: {
    color: 'white',
    marginLeft: 6,
    fontWeight: '500',
  },
  tabContainer: {
    paddingVertical: 12,
    backgroundColor: 'white',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginHorizontal: 6,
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
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 8,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
  },
  patientInfoContainer: {
    flexDirection: 'row',
    flex: 1,
  },
  avatarContainer: {
    marginRight: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 6,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  patientDetail: {
    fontSize: 14,
    color: '#555',
    marginLeft: 8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    marginRight: 8,
  },
  menuButton: {
    padding: 4,
  },
  viewMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#fafafa',
  },
  viewMoreText: {
    color: '#0a7d3e',
    fontWeight: '500',
    marginRight: 4,
  },
  expandedContent: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  section: {
    marginBottom: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0a7d3e',
    marginLeft: 8,
  },
  sectionContent: {
    paddingHorizontal: 4,
  },
  diagnosisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  diagnosisItem: {
    flex: 1,
  },
  infoItem: {
    marginBottom: 8,
  },
  sectionLabel: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    marginBottom: 4,
  },
  sectionValue: {
    fontSize: 14,
    color: '#555',
  },
  statusRow: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  Row: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  overallStatusSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
  },
  overallStatusLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginRight: 8,
  },
  statusLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginRight: 8,
  },
  overallStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 4,
    width: 100,
  },
  overallStatusText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  actionMenu: {
    position: 'absolute',
    width: 220,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  actionText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#333',
  },
  actionDivider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 4,
  },
  deleteText: {
    color: '#e53935',
    fontWeight: '500',
  },
});
