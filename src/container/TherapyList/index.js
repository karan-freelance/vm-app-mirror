import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  FlatList,
  Modal,
  SafeAreaView,
  LayoutAnimation,
  Platform,
  UIManager,
  RefreshControl,
  Linking,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import {useLoading} from '@context/LoadingContext';
import {getTherapyList} from '@services/patient';
import {useNavigation} from '@react-navigation/native';
import Routes from '@configs/Routes';
import {handlePrint} from '@utils/helper';
import api from '@configs/api';
import {FEATURES} from '@configs/featureFlags';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

const getTherapyStatusColor = status => {
  switch (status) {
    case 0:
      return '#9C27B0';
    case 'Started':
      return '#2196F3';
    case 'Completed':
      return '#4CAF50';
    case 'Bill':
      return '#FF9800';
    case 'Cancelled':
      return '#F44336';
    default:
      return '#757575';
  }
};

const TherapySessionItem = ({therapy = [], sitting, onPress}) => {
  return (
    <>
      {therapy.map((therapies, index) => (
        <TouchableOpacity
          key={index}
          style={styles.therapySessionItem}
          onPress={onPress}>
          <View style={styles.sessionInfo}>
            <Text style={styles.sessionTherapyName}>
              {therapies.therapy_name}
            </Text>
            <Text style={styles.sessionDetails}>Sessions: {sitting}</Text>
            <Text style={styles.sessionAmount}>₹{therapies.therapy.rate}</Text>
          </View>
          {/* 
          <View
            style={[
              styles.sessionStatusIndicator,
              { backgroundColor: getTherapyStatusColor(therapies.status) },
            ]}
          />
          */}
        </TouchableOpacity>
      ))}
    </>
  );
};

const TherapyCard = ({
  item,
  index,
  isExpanded,
  onToggleExpand,
  onPressMenu,
  menuButtonRefs,
  navigation,
}) => {
  const handleAddPayment = () => {
    console.log('Add Payment for:', item.patient.full_name);
  };

  const handlePrintOption = () => {
    console.log('Print therapy details for:', item.patient.full_name);
    handlePrint('therapy_package', item.id);
  };

  const handleSendWhatsApp = async () => {
    try {
      const res = await api.get(`patient/therapy/${item.id}/pdf`);

      if (res.data.status === 200) {
        const pdfUrl = res.data.url;

        const mobile = item.patient.mobile || item.patient.mobile_no;

        // WhatsApp deep link
        const whatsappUrl =
          `whatsapp://send?phone=91${mobile}&text=` +
          encodeURIComponent(
            `Dear ${item.patient.full_name},\nYour Therapy Invoice is ready.\nDownload PDF: ${pdfUrl}`,
          );

        await Linking.openURL(whatsappUrl);
      }
    } catch (err) {
      console.log('WhatsApp send error', err);
    }
  };

  const handleDelete = () => {
    console.log('Delete therapy:', item.patient.full_name);
  };

  const handleCreateEstimate = () => {
    console.log('Create Estimate for:', item.patient.full_name);
  };

  const handleEdit = () => {
    console.log('Edit therapy:', item.patient.full_name);
  };

  const handleCreateBill = () => {
    console.log('Create Bill for:', item.patient.full_name);
  };

  const handleSchedule = () => {
    console.log('Schedule therapy:', item.patient.full_name);
  };

  const handleTherapyPress = therapy => {
    // navigation.navigate('TherapySessionDetails', {
    //   therapyId: therapy.id,
    //   parentId: item.id,
    //   parentType: item.type,
    // });
  };

  // Calculate total sessions for packages
  const getTotalSessions = () => {
    if (item.package_id > 0 && item.group && item.group.length > 0) {
      return {completed: 0, total: item.group.length};
    }
    return {
      completed: 0,
      total: item.group.length || 0,
    };
  };

  const sessionData = getTotalSessions();

  return (
    <View style={styles.therapyCard}>
      {/* Header */}
      <TouchableOpacity
        activeOpacity={0.7}
        // onPress={() =>
        //   navigation.navigate('TherapyDetails', {
        //     therapyId: item.id,
        //     type: item.type,
        //   })
        // }
        style={styles.cardHeader}>
        <View style={styles.therapyInfoContainer}>
          <View style={styles.therapyMainInfo}>
            <View style={styles.nameAndTypeRow}>
              <Text
                style={styles.therapyName}
                numberOfLines={2}
                ellipsizeMode="tail">
                {item.package_name !== null
                  ? item.package_name
                  : 'Custom Therapy'}
              </Text>
              {/* <View
                style={[
                  styles.typeBadge,
                  {
                    backgroundColor:
                      item.type === 'Package' ? '#E3F2FD' : '#F3E5F5',
                  },
                ]}>
                <Text
                  style={[
                    styles.typeText,
                    {
                      color: item.type === 'Package' ? '#1976D2' : '#7B1FA2',
                    },
                  ]}>
                  {item.type}
                </Text>
              </View> */}
            </View>

            <View style={styles.infoRow}>
              <MaterialCommunityIcons
                name="calendar-clock"
                size={scale.font(14)}
                color="#666"
              />
              <Text style={styles.therapyDetail}>
                Period: {item.validity_days} days
              </Text>
            </View>
            {item.doctor_name && (
              <View style={styles.infoRow}>
                <FontAwesome
                  name="user-md"
                  size={scale.font(14)}
                  color="#666"
                />
                <Text style={styles.therapyDetail}>Dr. {item.doctor_name}</Text>
              </View>
            )}
            <View style={styles.infoRow}>
              <MaterialIcons
                name="event-available"
                size={scale.font(14)}
                color="#666"
              />
              <Text style={styles.therapyDetail}>
                Sessions: {sessionData.completed}/{sessionData.total}
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.headerActions}>
          {/* <View
            style={[
              styles.statusIndicator,
              {backgroundColor: getTherapyStatusColor(item.status)},
            ]}
          /> */}
          <View style={styles.amountContainer}>
            <Text style={styles.amountText}>₹{item.amount}</Text>
          </View>
          {item?.status === 0 && (
            <TouchableWithoutFeedback onPress={onPressMenu}>
              <View
                style={styles.menuButton}
                ref={ref => (menuButtonRefs.current[index] = ref)}>
                <Feather
                  name="more-vertical"
                  size={scale.font(20)}
                  color="#555"
                />
              </View>
            </TouchableWithoutFeedback>
          )}
        </View>
      </TouchableOpacity>

      {/* Status Badge */}
      <View style={styles.statusContainer}>
        <View
          style={[
            styles.statusBadge,
            {backgroundColor: getTherapyStatusColor(item.status)},
          ]}>
          <Text style={styles.statusText}>{item.status_name}</Text>
        </View>
        <Text style={styles.dateText}>Date: {item.date}</Text>
      </View>

      {/* View More Button */}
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

      {/* Expanded Content */}
      {isExpanded && (
        <View style={styles.expandedContent}>
          {/* Therapies List for Package */}
          {item.group && (
            <View style={styles.section}>
              <View style={styles.sectionTitleContainer}>
                <MaterialIcons
                  name="list"
                  size={scale.font(16)}
                  color="#0a7d3e"
                />
                <Text style={styles.sectionTitle}>
                  Therapies ({item.group.length})
                </Text>
              </View>
              {item.group.map((therapy, index) => (
                <TherapySessionItem
                  key={therapy.id}
                  therapy={therapy.item}
                  sitting={therapy.sitting}
                  onPress={() => handleTherapyPress(therapy)}
                />
              ))}
            </View>
          )}

          {/* Individual Therapy Sessions for Custom */}
          {/* {item.type === 'Custom' && item.sessions && (
            <View style={styles.section}>
              <View style={styles.sectionTitleContainer}>
                <MaterialIcons
                  name="event-note"
                  size={scale.font(16)}
                  color="#0a7d3e"
                />
                <Text style={styles.sectionTitle}>
                  Sessions ({item.sessions.length})
                </Text>
              </View>
              {item.sessions.map((session, index) => (
                <View key={session.id} style={styles.sessionItem}>
                  <Text style={styles.sessionDate}>
                    Session {index + 1} - {session.date}
                  </Text>
                  <Text style={styles.sessionStatus}>
                    Status: {session.status}
                  </Text>
                   
                </View>
              ))}
            </View>
          )} */}

          {/* Remarks Section */}
          <View style={styles.section}>
            <View style={styles.sectionTitleContainer}>
              <MaterialIcons
                name="note"
                size={scale.font(16)}
                color="#0a7d3e"
              />
              <Text style={styles.sectionTitle}>Remarks</Text>
            </View>
            <Text style={styles.remarksText}>
              {item.remarks || 'No remarks added'}
            </Text>
          </View>

          {/* Action Buttons based on status */}
          {FEATURES.SHOW_DEV && (
            <View style={styles.actionButtonsContainer}>
              {item.status === 0 && (
                <>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.primaryButton]}
                    onPress={handleCreateEstimate}
                    activeOpacity={0.7}>
                    <MaterialIcons
                      name="receipt"
                      size={scale.font(14)}
                      color="white"
                    />
                    <Text style={styles.primaryButtonText}>
                      Create Estimate
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.secondaryButton]}
                    onPress={handleEdit}
                    activeOpacity={0.7}>
                    <Feather
                      name="edit"
                      size={scale.font(14)}
                      color={Colors.LogoColor}
                    />
                    <Text style={styles.secondaryButtonText}>Edit</Text>
                  </TouchableOpacity>
                </>
              )}

              {item.status === 4 && (
                <>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.primaryButton]}
                    onPress={handleCreateBill}
                    activeOpacity={0.7}>
                    <MaterialIcons
                      name="receipt-long"
                      size={scale.font(14)}
                      color="white"
                    />
                    <Text style={styles.primaryButtonText}>Create Bill</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.secondaryButton]}
                    onPress={handleEdit}
                    activeOpacity={0.7}>
                    <Feather
                      name="edit"
                      size={scale.font(14)}
                      color={Colors.LogoColor}
                    />
                    <Text style={styles.secondaryButtonText}>Edit</Text>
                  </TouchableOpacity>
                </>
              )}

              {item.status === 1 && (
                <>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.primaryButton]}
                    onPress={handleSchedule}
                    activeOpacity={0.7}>
                    <MaterialIcons
                      name="schedule"
                      size={scale.font(14)}
                      color="white"
                    />
                    <Text style={styles.primaryButtonText}>Schedule</Text>
                  </TouchableOpacity>
                  {/* <TouchableOpacity
                  style={[styles.actionButton, styles.warningButton]}
                  onPress={handleAddPayment}
                  activeOpacity={0.7}>
                  <MaterialIcons
                    name="payment"
                    size={scale.font(14)}
                    color="white"
                  />
                  <Text style={styles.primaryButtonText}>Add Payment</Text>
                </TouchableOpacity> */}
                </>
              )}

              {/* Common Actions for all statuses */}
              <View style={styles.commonActionsRow}>
                <TouchableOpacity
                  style={[styles.smallActionButton, styles.printButton]}
                  onPress={handlePrintOption}
                  activeOpacity={0.7}>
                  <Feather
                    name="printer"
                    size={scale.font(12)}
                    color={Colors.LogoColor}
                  />
                  <Text style={styles.smallButtonText}>Print</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.smallActionButton, styles.whatsappButton]}
                  onPress={handleSendWhatsApp}
                  activeOpacity={0.7}>
                  <FontAwesome
                    name="whatsapp"
                    size={scale.font(12)}
                    color="#25D366"
                  />
                  <Text style={styles.whatsappButtonText}>WhatsApp</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.smallActionButton, styles.deleteButton]}
                  onPress={handleDelete}
                  activeOpacity={0.7}>
                  <MaterialIcons
                    name="delete"
                    size={scale.font(12)}
                    color={Colors.Red}
                  />
                  <Text style={styles.deleteButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

export default function TherapyList({navigation, patientId}) {
  const [expandedCards, setExpandedCards] = useState({});
  const {navigate} = useNavigation();
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedTherapy, setSelectedTherapy] = useState(null);
  const [menuPosition, setMenuPosition] = useState({top: 0, right: 0});
  const {setLoading, loading} = useLoading();
  const [refreshing, setRefreshing] = useState(false);
  const [therapies, setTherapies] = useState([]);
  const menuButtonRefs = useRef({});

  const fetchTherapies = async (isRefreshing = false) => {
    setLoading(true);
    if (isRefreshing) setRefreshing(true);
    try {
      const response = await getTherapyList();
      if (response.status === 200) {
        const waiting = response.data.data || [];
        setTherapies(waiting);
      }
    } catch (error) {
      console.error('Error fetching therapies:', error);
    } finally {
      if (isRefreshing) setRefreshing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTherapies();
  }, []);

  const toggleCardExpansion = id => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedCards(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleMenuPress = (index, item) => {
    const buttonRef = menuButtonRefs.current[index];
    if (buttonRef) {
      buttonRef.measure((fx, fy, width, height, px, py) => {
        setMenuPosition({
          top: py + height,
          right: 20,
        });
        setSelectedTherapy(item);
        setMenuVisible(true);
      });
    }
  };

  const handleActionPress = action => {
    switch (action) {
      case 'edit':
        console.log('Edit therapy:', selectedTherapy?.name);
        break;
      case 'duplicate':
        console.log('Duplicate therapy:', selectedTherapy?.name);
        break;
      case 'cancel':
        console.log('Cancel therapy:', selectedTherapy?.name);
        break;
      case 'viewHistory':
        console.log('View history:', selectedTherapy?.name);
        break;
      case 'converttobill':
        navigate(Routes.BillingAddOrUpdate, {
          Id: selectedTherapy.id,
          editItems: selectedTherapy,
          mode: 'converttobillTherapy',
          type: 'Therapy',
        });
        break;
      default:
        break;
    }
    setMenuVisible(false);
  };

  const renderTherapyItem = ({item, index}) => (
    <TherapyCard
      item={item}
      index={index}
      isExpanded={!!expandedCards[item.id]}
      onToggleExpand={() => toggleCardExpansion(item.id)}
      onPressMenu={() => handleMenuPress(index, item)}
      menuButtonRefs={menuButtonRefs}
      navigation={navigation}
    />
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Therapy List */}
      <FlatList
        data={therapies}
        renderItem={renderTherapyItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchTherapies(true)}
          />
        }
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
              {/* <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('edit')}>
                <Feather name="edit" size={scale.font(18)} color="#333" />
                <Text style={styles.actionText}>Edit Therapy</Text>
              </TouchableOpacity> */}
              {selectedTherapy?.status === 0 && (
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={styles.actionItem}
                  onPress={() => handleActionPress('converttobill')}>
                  <Feather
                    name="check-circle"
                    size={scale.font(18)}
                    color="#0a7d3e"
                  />
                  <Text style={[styles.actionText, {color: '#0a7d3e'}]}>
                    Convert to Bill
                  </Text>
                </TouchableOpacity>
              )}

              {/* <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('duplicate')}>
                <Feather name="copy" size={scale.font(18)} color="#333" />
                <Text style={styles.actionText}>Duplicate</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('viewHistory')}>
                <Feather name="clock" size={scale.font(18)} color="#333" />
                <Text style={styles.actionText}>View History</Text>
              </TouchableOpacity>

              <View style={styles.actionDivider} />

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('cancel')}>
                <AntDesign name="close" size={scale.font(18)} color="#e53935" />
                <Text style={[styles.actionText, styles.cancelText]}>
                  Cancel Therapy
                </Text>
              </TouchableOpacity> */}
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
    backgroundColor: Colors.GrayWhite || '#f5f5f5',
  },
  listContainer: {
    paddingHorizontal: scale(16),
    paddingVertical: scale(8),
  },
  therapyCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: scale(12),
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
    padding: scale(16),
    alignItems: 'flex-start', // Add this
  },
  therapyInfoContainer: {
    flex: 1,
    marginRight: scale(12), // Add margin to separate from actions
  },
  therapyMainInfo: {
    flex: 1,
  },
  nameAndTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(8),
    flexWrap: 'wrap', // Allow wrapping if needed
  },
  therapyName: {
    fontSize: scale.font(15),
    fontWeight: '600',
    color: '#000',
    flex: 1,
    marginRight: scale(8), // Add margin before badge
  },
  typeBadge: {
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    borderRadius: 12,
    alignSelf: 'flex-start', // Align to start instead of stretch
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(4),
  },
  therapyDetail: {
    fontSize: scale.font(13),
    color: '#555',
    marginLeft: scale(6),
  },
  headerActions: {
    alignItems: 'flex-end',
    justifyContent: 'flex-start', // Add this
    minWidth: scale(80), // Ensure minimum width for amount container
  },
  statusIndicator: {
    width: scale(8),
    height: scale(8),
    borderRadius: 4,
    marginBottom: scale(8),
  },
  amountContainer: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    borderRadius: 6,
    marginBottom: scale(8),
    minWidth: scale(60), // Ensure minimum width
    alignItems: 'center', // Center the amount text
  },
  amountText: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#0a7d3e',
  },
  menuButton: {
    padding: scale(4),
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    paddingBottom: scale(12),
  },
  statusBadge: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
    borderRadius: 16,
  },
  statusText: {
    color: 'white',
    fontSize: scale.font(12),
    fontWeight: '500',
  },
  dateText: {
    fontSize: scale.font(12),
    color: '#666',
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
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#0a7d3e',
    marginLeft: scale(6),
  },
  therapySessionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    padding: scale(12),
    borderRadius: 8,
    marginBottom: scale(8),
  },
  sessionInfo: {
    flex: 1,
  },
  sessionTherapyName: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(4),
  },
  sessionDetails: {
    fontSize: scale.font(12),
    color: '#666',
    marginBottom: scale(2),
  },
  sessionAmount: {
    fontSize: scale.font(12),
    fontWeight: '600',
    color: '#0a7d3e',
  },
  sessionStatusIndicator: {
    width: scale(6),
    height: scale(6),
    borderRadius: 3,
    marginLeft: scale(8),
  },
  sessionItem: {
    backgroundColor: '#f9f9f9',
    padding: scale(12),
    borderRadius: 8,
    marginBottom: scale(8),
  },
  sessionDate: {
    fontSize: scale.font(13),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(4),
  },
  sessionStatus: {
    fontSize: scale.font(12),
    color: '#666',
    marginBottom: scale(4),
  },
  sessionNotes: {
    fontSize: scale.font(12),
    color: '#555',
    fontStyle: 'italic',
  },
  remarksText: {
    fontSize: scale.font(13),
    color: '#555',
    lineHeight: scale.font(18),
  },
  actionButtonsContainer: {
    marginTop: scale(8),
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    borderRadius: 8,
    marginBottom: scale(8),
  },
  primaryButton: {
    backgroundColor: '#0a7d3e',
  },
  secondaryButton: {
    borderColor: Colors.LogoColor || '#0a7d3e',
    borderWidth: 1,
    backgroundColor: 'white',
  },
  warningButton: {
    backgroundColor: '#FF9800',
  },
  primaryButtonText: {
    color: 'white',
    fontSize: scale.font(14),
    fontWeight: '600',
    marginLeft: scale(6),
  },
  secondaryButtonText: {
    color: Colors.LogoColor || '#0a7d3e',
    fontSize: scale.font(14),
    fontWeight: '600',
    marginLeft: scale(6),
  },
  commonActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: scale(8),
  },
  smallActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(8),
    paddingHorizontal: scale(8),
    borderRadius: 6,
    marginHorizontal: scale(2),
  },
  printButton: {
    borderColor: Colors.LogoColor || '#0a7d3e',
    borderWidth: 1,
    backgroundColor: 'white',
  },
  whatsappButton: {
    borderColor: '#25D366',
    borderWidth: 1,
    backgroundColor: 'white',
  },
  deleteButton: {
    borderColor: Colors.Red || '#F44336',
    borderWidth: 1,
    backgroundColor: 'white',
  },
  smallButtonText: {
    color: Colors.LogoColor || '#0a7d3e',
    fontSize: scale.font(11),
    fontWeight: '500',
    marginLeft: scale(4),
  },
  whatsappButtonText: {
    color: '#25D366',
    fontSize: scale.font(11),
    fontWeight: '500',
    marginLeft: scale(4),
  },
  deleteButtonText: {
    color: Colors.Red || '#F44336',
    fontSize: scale.font(11),
    fontWeight: '500',
    marginLeft: scale(4),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  actionMenu: {
    position: 'absolute',
    width: scale(180),
    backgroundColor: 'white',
    borderRadius: scale(12),
    padding: scale(8),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scale(12),
    paddingHorizontal: scale(12),
    borderRadius: 6,
  },
  actionText: {
    marginLeft: scale(10),
    fontSize: scale.font(14),
    color: '#333',
  },
  actionDivider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: scale(4),
  },
  cancelText: {
    color: '#e53935',
    fontWeight: '500',
  },
});
