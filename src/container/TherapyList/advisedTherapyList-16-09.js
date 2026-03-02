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
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import {getAdviceTherapyList} from '@services/patient';
import {useLoading} from '@context/LoadingContext';
import Icon from '@components/Icon';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

const getAdviceStatusColor = status => {
  switch (status) {
    case 'Advised':
      return '#9C27B0';
    case 'Scheduled':
      return '#2196F3';
    case 'Confirmed':
      return '#FF9800';
    case 'Completed':
      return '#4CAF50';
    case 'Cancelled':
      return '#F44336';
    default:
      return '#757575';
  }
};

// Helper function to format date
const formatDate = date => {
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

// Helper function to convert YYYY-MM-DD to DD-MM-YYYY for display
const convertToDisplayFormat = dateString => {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
};

// Helper function to convert DD-MM-YYYY to YYYY-MM-DD for comparison
const convertToComparisonFormat = dateString => {
  if (!dateString) return '';
  const [day, month, year] = dateString.split('-');
  return `${year}-${month}-${day}`;
};

// Helper function to check if date is today
const isToday = dateString => {
  const today = formatDate(new Date());
  return dateString === today;
};

// Helper function to check if date is tomorrow
const isTomorrow = dateString => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowFormatted = formatDate(tomorrow);
  return dateString === tomorrowFormatted;
};

const AdviceCard = ({
  item,
  index,
  isExpanded,
  onToggleExpand,
  onPressMenu,
  menuButtonRefs,
  navigation,
}) => {
  const handleSchedule = () => {
    console.log('Schedule therapy:', item.therapy_name);
  };

  const handleConfirm = () => {
    console.log('Confirm therapy:', item.therapy_name);
  };

  const handleComplete = () => {
    console.log('Complete therapy:', item.therapy_name);
  };

  const handleEdit = () => {
    console.log('Edit therapy:', item.therapy_name);
  };

  const getNextAction = () => {
    switch (item.status) {
      case 'Prescribed':
        return {
          action: handleSchedule,
          text: 'Schedule',
          icon: 'schedule',
          color: '#2196F3',
        };
      case 'Scheduled':
        return {
          action: handleConfirm,
          text: 'Confirm',
          icon: 'check-circle',
          color: '#FF9800',
        };
      case 'Confirmed':
        return {
          action: handleComplete,
          text: 'Complete',
          icon: 'check-circle',
          color: '#4CAF50',
        };
      default:
        return null;
    }
  };

  const nextAction = getNextAction();

  return (
    <View style={styles.adviceCard}>
      {/* Header */}
      <TouchableOpacity activeOpacity={0.7} style={styles.cardHeader}>
        <View style={styles.adviceInfoContainer}>
          <View style={styles.adviceMainInfo}>
            <Text style={styles.therapyName} numberOfLines={1}>
              {item.therapy_name}
            </Text>
            <View style={styles.infoRow}>
              <FontAwesome name="user-md" size={scale.font(14)} color="#666" />
              <Text style={styles.adviceDetail}>
                Patient: {item.package.patient.full_name}
              </Text>
            </View>
            <View style={styles.timeRow}>
              <View style={styles.timeInfo}>
                <MaterialIcons
                  name="access-time"
                  size={scale.font(14)}
                  color="#666"
                />
                <Text style={styles.timeText}>
                  {/* {item.startTime} - {item.endTime} */}
                  Duration: {item.therapy.duration}
                </Text>
              </View>
            </View>

            {/* <View style={styles.infoRow}>
              <MaterialIcons name="room" size={scale.font(14)} color="#666" />
              <Text style={styles.adviceDetail}>Room: {item.room}</Text>
            </View> */}
            {/* <View style={styles.infoRow}>
              <FontAwesome name="user-md" size={scale.font(14)} color="#666" />
              <Text style={styles.adviceDetail}>
                Therapist: {item.therapist}
              </Text>
            </View> */}
          </View>
        </View>
        <View style={styles.headerActions}>
          <View style={styles.dateContainer}>
            <Text style={styles.dateText}>{item.package.date}</Text>
          </View>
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
        </View>
      </TouchableOpacity>

      {/* Status Badge */}
      <View style={styles.statusContainer}>
        <View
          style={[
            styles.statusBadge,
            {backgroundColor: getAdviceStatusColor(item.package.status_name)},
          ]}>
          <Text style={styles.statusText}>{item.package.status_name}</Text>
        </View>
        {nextAction && (
          <TouchableOpacity
            style={[
              styles.actionButton,
              {
                borderColor: nextAction.color,
                backgroundColor: nextAction.color,
              },
            ]}
            onPress={nextAction.action}
            activeOpacity={0.7}>
            <MaterialIcons
              name={nextAction.icon}
              size={scale.font(14)}
              color="white"
            />
            <Text style={styles.actionButtonText}>{nextAction.text}</Text>
          </TouchableOpacity>
        )}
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
          {/* Therapist Remark */}
          <View style={styles.section}>
            <View style={styles.sectionTitleContainer}>
              <MaterialIcons
                name="person"
                size={scale.font(16)}
                color="#0a7d3e"
              />
              <Text style={styles.sectionTitle}>Therapist Remark</Text>
            </View>
            <Text style={styles.remarkText}>
              {item.therapistRemark || 'No therapist remark added'}
            </Text>
          </View>

          {/* Patient Remark */}
          <View style={styles.section}>
            <View style={styles.sectionTitleContainer}>
              <MaterialIcons
                name="person-outline"
                size={scale.font(16)}
                color="#0a7d3e"
              />
              <Text style={styles.sectionTitle}>Patient Remark</Text>
            </View>
            <Text style={styles.remarkText}>
              {item.patientRemark || 'No patient remark added'}
            </Text>
          </View>

          {/* Medicines */}
          {item.medicines && item.medicines.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionTitleContainer}>
                <MaterialIcons
                  name="local-pharmacy"
                  size={scale.font(16)}
                  color="#0a7d3e"
                />
                <Text style={styles.sectionTitle}>
                  Medicines ({item.medicines.length})
                </Text>
              </View>
              {item.medicines.map((medicine, index) => (
                <View key={index} style={styles.medicineItem}>
                  <Text style={styles.medicineName}>{medicine.name}</Text>
                  <Text style={styles.medicineDosage}>
                    Dosage: {medicine.dosage}
                  </Text>
                  <Text style={styles.medicineInstructions}>
                    {medicine.instructions}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity
              style={[styles.fullActionButton, styles.editButton]}
              onPress={handleEdit}
              activeOpacity={0.7}>
              <Feather
                name="edit"
                size={scale.font(14)}
                color={Colors.LogoColor}
              />
              <Text style={styles.editButtonText}>Edit Details</Text>
            </TouchableOpacity>

            <View style={styles.commonActionsRow}>
              <TouchableOpacity
                style={[styles.smallActionButton, styles.printButton]}
                onPress={() => console.log('Print advice')}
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
                onPress={() => console.log('Send WhatsApp')}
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
                onPress={() => console.log('Cancel advice')}
                activeOpacity={0.7}>
                <MaterialIcons
                  name="cancel"
                  size={scale.font(12)}
                  color={Colors.Red}
                />
                <Text style={styles.deleteButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default function AdviceTherapyList({navigation, patientId}) {
  const [activeTab, setActiveTab] = useState('All');
  const [activeStatusTab, setActiveStatusTab] = useState('All');
  const [expandedCards, setExpandedCards] = useState({});
  const {setLoading, loading} = useLoading();
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedAdvice, setSelectedAdvice] = useState(null);
  const [menuPosition, setMenuPosition] = useState({top: 0, right: 0});

  // Date picker states
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [customDateFilter, setCustomDateFilter] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [adviceTherapies, setAdviceTherapies] = useState([]);
  const menuButtonRefs = useRef({});

  const tabs = ['All', 'Today', 'Tomorrow', 'Date'];
  const statusTabs = ['All', 'Advised', 'Scheduled', 'Confirmed', 'Completed'];

  const fetchAdviceTherapies = async (isRefreshing = false) => {
    setLoading(true);
    if (isRefreshing) setRefreshing(true);
    try {
      const response = await getAdviceTherapyList();
      if (response.status === 200) {
        const waiting = response.data.data || [];
        setAdviceTherapies(waiting);
      }
    } catch (error) {
      console.error('Error fetching advice therapies:', error);
    } finally {
      if (isRefreshing) setRefreshing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdviceTherapies();
  }, []);

  // Sample advice therapy data
  const adviceTherapies1 = [
    {
      id: '1',
      therapyName: 'Physiotherapy Session',
      date: formatDate(new Date()), // Today
      startTime: '10:00 AM',
      endTime: '11:00 AM',
      duration: '1 hour',
      room: 'Room 101',
      therapist: 'Dr. Ramesh Patel',
      status: 'Prescribed',
      therapistRemark: 'Focus on lower back exercises and stretching.',
      patientRemark: 'Feeling better after last session.',
      medicines: [
        {
          name: 'Ibuprofen',
          dosage: '400mg',
          instructions: 'Take twice daily after meals',
        },
        {
          name: 'Muscle Relaxant',
          dosage: '10mg',
          instructions: 'Take before bedtime',
        },
      ],
    },
    {
      id: '2',
      therapyName: 'Yoga Therapy',
      date: formatDate(new Date()), // Today
      startTime: '02:00 PM',
      endTime: '03:30 PM',
      duration: '1.5 hours',
      room: 'Yoga Studio',
      therapist: 'Dr. Priya Sharma',
      status: 'Scheduled',
      therapistRemark:
        'Breathing exercises and gentle poses for stress relief.',
      patientRemark: 'Looking forward to the session.',
      medicines: [],
    },
    {
      id: '3',
      therapyName: 'Massage Therapy',
      date: formatDate(new Date(Date.now() + 24 * 60 * 60 * 1000)), // Tomorrow
      startTime: '11:00 AM',
      endTime: '12:00 PM',
      duration: '1 hour',
      room: 'Room 203',
      therapist: 'Dr. Rajesh Kumar',
      status: 'Confirmed',
      therapistRemark: 'Deep tissue massage for muscle tension relief.',
      patientRemark: 'Previous session was very helpful.',
      medicines: [
        {
          name: 'Pain Relief Gel',
          dosage: 'As needed',
          instructions: 'Apply to affected area 2-3 times daily',
        },
      ],
    },
    {
      id: '4',
      therapyName: 'Acupuncture',
      date: formatDate(new Date(Date.now() - 24 * 60 * 60 * 1000)), // Yesterday
      startTime: '09:00 AM',
      endTime: '10:00 AM',
      duration: '1 hour',
      room: 'Room 105',
      therapist: 'Dr. Meera Joshi',
      status: 'Completed',
      therapistRemark: 'Session completed successfully. Good response.',
      patientRemark: 'Felt immediate relief after the session.',
      medicines: [],
    },
    {
      id: '5',
      therapyName: 'Heat Therapy',
      date: formatDate(new Date(Date.now() + 48 * 60 * 60 * 1000)), // Day after tomorrow
      startTime: '03:00 PM',
      endTime: '04:00 PM',
      duration: '1 hour',
      room: 'Room 102',
      therapist: 'Dr. Amit Singh',
      status: 'Prescribed',
      therapistRemark: 'Heat therapy for muscle relaxation.',
      patientRemark: '',
      medicines: [],
    },
  ];

  // Filter data based on active tabs
  const getFilteredData = () => {
    let filteredData = [...adviceTherapies];

    // Filter by date tab
    if (activeTab === 'Today') {
      filteredData = filteredData.filter(item => isToday(item.date));
    } else if (activeTab === 'Tomorrow') {
      filteredData = filteredData.filter(item => isTomorrow(item.date));
    } else if (activeTab === 'Date' && customDateFilter) {
      filteredData = filteredData.filter(
        item => item.date === customDateFilter,
      );
    }

    // Filter by status tab
    if (activeStatusTab !== 'All') {
      filteredData = filteredData.filter(
        item => item.package.status_name === activeStatusTab,
      );
    }

    return filteredData;
  };

  const handleTabPress = tab => {
    if (tab === 'Date') {
      setDatePickerVisible(true);
    } else {
      setActiveTab(tab);
      if (tab !== 'Date') {
        setCustomDateFilter(null);
        setSelectedDate('');
      }
    }
  };

  const handleDateChange = dateString => {
    // dateString comes in YYYY-MM-DD format from FloatingDatePickerApp
    setSelectedDate(dateString);
    // Convert to DD-MM-YYYY for filtering (to match our data format)
    setCustomDateFilter(convertToDisplayFormat(dateString));
    setActiveTab('Date');
    setDatePickerVisible(false);
  };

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
        setSelectedAdvice(item);
        setMenuVisible(true);
      });
    }
  };

  const handleActionPress = action => {
    switch (action) {
      case 'edit':
        console.log('Edit advice:', selectedAdvice?.therapy_name);
        break;
      case 'reschedule':
        console.log('Reschedule advice:', selectedAdvice?.therapy_name);
        break;
      case 'cancel':
        console.log('Cancel advice:', selectedAdvice?.therapy_name);
        break;
      case 'duplicate':
        console.log('Duplicate advice:', selectedAdvice?.therapy_name);
        break;
      default:
        break;
    }
    setMenuVisible(false);
  };

  const renderTabItem = ({item}) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => handleTabPress(item)}
      style={[styles.tab, activeTab === item && styles.activeTab]}>
      <Text
        style={[styles.tabText, activeTab === item && styles.activeTabText]}>
        {item === 'Date' && customDateFilter ? customDateFilter : item}
      </Text>
    </TouchableOpacity>
  );

  const renderStatusTabItem = ({item}) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => setActiveStatusTab(item)}
      style={[
        styles.statusTab,
        activeStatusTab === item && styles.activeStatusTab,
        {borderColor: item === 'All' ? '#0a7d3e' : getAdviceStatusColor(item)},
      ]}>
      <Text
        style={[
          styles.statusTabText,
          activeStatusTab === item && {
            color: item === 'All' ? '#0a7d3e' : getAdviceStatusColor(item),
          },
        ]}>
        {item}
      </Text>
    </TouchableOpacity>
  );

  const renderAdviceItem = ({item, index}) => (
    <AdviceCard
      item={item}
      index={index}
      isExpanded={!!expandedCards[item.id]}
      onToggleExpand={() => toggleCardExpansion(item.id)}
      onPressMenu={() => handleMenuPress(index, item)}
      menuButtonRefs={menuButtonRefs}
      navigation={navigation}
    />
  );

  const filteredData = getFilteredData();

  return (
    <SafeAreaView style={styles.container}>
      {/* Date Tabs */}
      <View style={styles.tabContainer}>
        <FlatList
          data={tabs}
          horizontal
          showsHorizontalScrollIndicator={false}
          renderItem={renderTabItem}
          keyExtractor={item => item}
        />
      </View>

      {/* Status Tabs */}
      <View style={styles.statusTabContainer}>
        <FlatList
          data={statusTabs}
          horizontal
          showsHorizontalScrollIndicator={false}
          renderItem={renderStatusTabItem}
          keyExtractor={item => item}
        />
      </View>

      {/* Results Count */}
      <View style={styles.resultsContainer}>
        <Text style={styles.resultsText}>
          {filteredData.length}{' '}
          {filteredData.length === 1 ? 'result' : 'results'} found
        </Text>
        {(activeTab !== 'All' || activeStatusTab !== 'All') && (
          <TouchableOpacity
            onPress={() => {
              setActiveTab('All');
              setActiveStatusTab('All');
              setCustomDateFilter(null);
              setSelectedDate('');
            }}
            style={styles.clearFiltersButton}>
            <Text style={styles.clearFiltersText}>Clear Filters</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Advice List */}
      <FlatList
        data={filteredData}
        renderItem={renderAdviceItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons
              name="event-busy"
              size={scale.font(48)}
              color="#ccc"
            />
            <Text style={styles.emptyText}>No therapy sessions found</Text>
            <Text style={styles.emptySubText}>
              Try adjusting your filters or add a new therapy session
            </Text>
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchAdviceTherapies(true)}
          />
        }
      />

      {/* Date Picker Modal */}
      <Modal
        transparent={true}
        visible={datePickerVisible}
        animationType="fade"
        onRequestClose={() => setDatePickerVisible(false)}>
        <View style={styles.datePickerOverlay}>
          <View style={styles.datePickerContainer}>
            <View style={styles.datePickerHeader}>
              <Text style={styles.datePickerTitle}>Select Date</Text>
              <TouchableOpacity
                onPress={() => setDatePickerVisible(false)}
                style={styles.datePickerCloseButton}>
                <AntDesign name="close" size={scale.font(20)} color="#666" />
              </TouchableOpacity>
            </View>

            <View style={styles.datePickerActions}>
              <FloatingDatePickerApp
                value={selectedDate}
                onChangeDate={handleDateChange}
                placeholder="Select Date"
                dateFormat="DD/MM/YYYY"
                style={styles.datePickerInput}
              />
            </View>
            <View style={styles.datePickerActions}>
              <TouchableOpacity
                onPress={() => setDatePickerVisible(false)}
                style={[styles.datePickerButton, styles.cancelButton]}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  if (selectedDate) {
                    handleDateChange(selectedDate);
                  } else {
                    setDatePickerVisible(false);
                  }
                }}
                style={[styles.datePickerButton, styles.confirmButton]}>
                <Text style={styles.confirmButtonText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
                onPress={() => handleActionPress('edit')}>
                <Feather name="edit" size={scale.font(18)} color="#333" />
                <Text style={styles.actionText}>Edit Advice</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('edit')}>
                <Icon
                  name="clipboard-list"
                  iconType="FontAwesome5"
                  size={scale.font(20)}
                  color="#333"
                />
                <Text style={styles.actionText}>Followup Remark</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('reschedule')}>
                <MaterialIcons
                  name="schedule"
                  size={scale.font(18)}
                  color="#333"
                />
                <Text style={styles.actionText}>Schedule</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('duplicate')}>
                <Feather name="copy" size={scale.font(18)} color="#333" />
                <Text style={styles.actionText}>Duplicate</Text>
              </TouchableOpacity>

              <View style={styles.actionDivider} />

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('cancel')}>
                <AntDesign name="close" size={scale.font(18)} color="#e53935" />
                <Text style={[styles.actionText, styles.cancelText]}>
                  Cancel Advice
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
    backgroundColor: Colors.GrayWhite || '#f5f5f5',
  },
  tabContainer: {
    paddingVertical: scale(12),
    backgroundColor: 'white',
    marginBottom: scale(4),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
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
    fontSize: scale.font(14),
  },
  activeTabText: {
    color: 'white',
    fontWeight: '500',
  },
  statusTabContainer: {
    paddingVertical: scale(8),
    backgroundColor: 'white',
    marginBottom: scale(8),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  statusTab: {
    paddingHorizontal: scale(16),
    paddingVertical: scale(6),
    marginHorizontal: scale(4),
    borderRadius: 16,
    borderWidth: 1,
    backgroundColor: 'white',
  },
  activeStatusTab: {
    backgroundColor: '#f9f9f9',
  },
  statusTabText: {
    color: '#666',
    fontWeight: '500',
    fontSize: scale.font(12),
  },
  resultsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    paddingVertical: scale(8),
    backgroundColor: 'white',
    marginBottom: scale(8),
  },
  resultsText: {
    fontSize: scale.font(14),
    color: '#666',
    fontWeight: '500',
  },
  clearFiltersButton: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(4),
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
  },
  clearFiltersText: {
    fontSize: scale.font(12),
    color: '#0a7d3e',
    fontWeight: '500',
  },
  listContainer: {
    paddingHorizontal: scale(16),
    paddingVertical: scale(8),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: scale(60),
  },
  emptyText: {
    fontSize: scale.font(18),
    fontWeight: '600',
    color: '#999',
    marginTop: scale(16),
    marginBottom: scale(8),
  },
  emptySubText: {
    fontSize: scale.font(14),
    color: '#bbb',
    textAlign: 'center',
    paddingHorizontal: scale(40),
  },
  datePickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  datePickerContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: scale(20),
    margin: scale(20),
    minWidth: scale(300),
  },
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(20),
  },
  datePickerTitle: {
    fontSize: scale.font(18),
    fontWeight: '600',
    color: '#333',
  },
  datePickerCloseButton: {
    padding: scale(4),
  },
  datePickerInput: {
    marginBottom: scale(20),
  },
  datePickerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  datePickerButton: {
    flex: 1,
    paddingVertical: scale(12),
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: scale(8),
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  confirmButton: {
    backgroundColor: '#0a7d3e',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  confirmButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  adviceCard: {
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
    alignItems: 'flex-start',
  },
  adviceInfoContainer: {
    flex: 1,
    marginRight: scale(12),
  },
  adviceMainInfo: {
    flex: 1,
  },
  therapyName: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: '#000',
    marginBottom: scale(8),
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(6),
  },
  timeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: scale.font(13),
    color: '#555',
    marginLeft: scale(6),
    fontWeight: '600',
  },
  durationText: {
    fontSize: scale.font(12),
    color: '#888',
    marginLeft: scale(8),
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(4),
  },
  adviceDetail: {
    fontSize: scale.font(13),
    color: '#555',
    marginLeft: scale(6),
  },
  headerActions: {
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
  },
  dateContainer: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    borderRadius: 6,
    marginBottom: scale(8),
  },
  dateText: {
    fontSize: scale.font(12),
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
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
    borderRadius: 16,
    borderWidth: 1,
  },
  actionButtonText: {
    color: 'white',
    fontSize: scale.font(12),
    fontWeight: '600',
    marginLeft: scale(4),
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
    marginBottom: scale(8),
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: scale(6),
  },
  sectionTitle: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#0a7d3e',
    marginLeft: scale(6),
  },
  remarkText: {
    fontSize: scale.font(13),
    color: '#555',
    lineHeight: scale.font(18),
  },
  medicineItem: {
    backgroundColor: '#f9f9f9',
    padding: scale(12),
    borderRadius: 8,
    marginBottom: scale(8),
  },
  medicineName: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(4),
  },
  medicineDosage: {
    fontSize: scale.font(12),
    color: '#666',
    marginBottom: scale(2),
  },
  medicineInstructions: {
    fontSize: scale.font(12),
    color: '#555',
    fontStyle: 'italic',
  },
  actionButtonsContainer: {
    marginTop: scale(8),
  },
  fullActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    borderRadius: 8,
    marginBottom: scale(12),
  },
  editButton: {
    borderColor: Colors.LogoColor || '#0a7d3e',
    borderWidth: 1,
    backgroundColor: 'white',
  },
  editButtonText: {
    color: Colors.LogoColor || '#0a7d3e',
    fontSize: scale.font(14),
    fontWeight: '600',
    marginLeft: scale(6),
  },
  commonActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
