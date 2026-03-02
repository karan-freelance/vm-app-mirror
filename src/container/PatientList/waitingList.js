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
  Linking,
  RefreshControl,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
import styles from './Styes';
const {width, height} = Dimensions.get('window');

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

// Define Text component at the top of the file
import Text from '@components/Text';
import Colors from '@configs/Colors';
import {handleMenuPress} from './commonhelper';
import scale from '@utils/scale';
import PatientCardList from '@components/PatientCardList';
import {deleteWaitingList, getWaitingList} from '@services/patient';
import {useLoading} from '@context/LoadingContext';
import {AlertError, AlertSuccess} from '@configs/alert';
import ModalDeleteConfirm from '@components/ModalDeleteConfirm';
import NoDataFound from '@components/NoDataFound';
import Routes from '@configs/Routes';

export default function waitingList({navigation}) {
  const {setLoading, loading} = useLoading();
  const [activeTab, setActiveTab] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [departmentDropdownVisible, setDepartmentDropdownVisible] =
    useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [menuPosition, setMenuPosition] = useState({top: 0, right: 0});
  const [expandedCards, setExpandedCards] = useState({});
  const [dropdownPosition, setDropdownPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
  });

  const menuButtonRefs = useRef({});
  const dropdownRef = useRef(null);
  const dropdownAnimation = useRef(new Animated.Value(0)).current;
  const [patients, setPatientData] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [tabs, setTabs] = useState([{id: 'all', name: 'All'}]);

  /*const departments = [
    'All Departments',
    'Cardiology',
    'Neurology',
    'Orthopedics',
    'Dermatology',
    'Pediatrics',
    'General Medicine',
    'Psychiatry',
  ];*/

  const fetchWaitingPatients = async (isRefreshing = false) => {
    setLoading(true);
    if (isRefreshing) setRefreshing(true);
    try {
      const params = {
        date: new Date().toISOString().split('T')[0],
      };
      const response = await getWaitingList(params);
      if (response.status === 200) {
        const waiting = response.data.data.waiting || [];
        // console.log('Waiting List Data:', waiting);
        const departmentList = response.data.data.departments || [];
        const doctorList = response.data.data.doctors || [];

        setPatientData(waiting);
        setDepartments([
          {id: 'all', name: 'All Departments'},
          ...departmentList,
        ]);
        setTabs([{id: 'all', name: 'All'}, ...doctorList]);
      }
    } catch (error) {
      console.error('Error fetching WaitingList:', error);
    } finally {
      if (isRefreshing) setRefreshing(false);

      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWaitingPatients();
  }, []);

  // Filter patients based on selected department
  const filteredPatients = patients.filter(patient => {
    const matchesDoctor =
      activeTab === 'all' || patient.doctor_id === activeTab;
    const matchesDepartment =
      selectedDepartment === 'all' ||
      patient.department_id === selectedDepartment;
    return matchesDoctor && matchesDepartment;
  });

  // Animated dropdown functions
  const openDropdown = () => {
    if (dropdownRef.current) {
      dropdownRef.current.measure((x, y, width, height, pageX, pageY) => {
        setDropdownPosition({
          top: pageY + height,
          left: pageX,
          width: width,
        });
        setDepartmentDropdownVisible(true);
        Animated.timing(dropdownAnimation, {
          toValue: 1,
          duration: 200,
          useNativeDriver: false,
        }).start();
      });
    }
  };

  const closeDropdown = () => {
    Animated.timing(dropdownAnimation, {
      toValue: 0,
      duration: 150,
      useNativeDriver: false,
    }).start(() => {
      setDepartmentDropdownVisible(false);
    });
  };

  const handleDepartmentSelect = department => {
    setSelectedDepartment(department.id);
    closeDropdown();
  };

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const confirmDelete = item => {
    setDeleteItem(item);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!deleteItem) {
      return;
    }
    try {
      await deleteWaitingList(deleteItem.id);
      AlertSuccess('Deleted', 'Patient removed from waiting list successfully');
      fetchWaitingPatients();
    } catch (error) {
      console.error('Error deleting waiting:', error);
      AlertError('Error', 'Failed to delete patient from waiting list');
    } finally {
      setShowDeleteModal(false);
      setDeleteItem(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteItem(null);
  };

  const handleActionPress = action => {
    // Handle different actions
    switch (action) {
      case 'call':
        const phoneNumber = selectedPatient.patient?.mobile_no;

        if (!phoneNumber) {
          AlertError('Phone number not available');
          return;
        }
        const url = `tel:${phoneNumber}`;
        Linking.canOpenURL(url)
          .then(supported => {
            if (supported) {
              Linking.openURL(url);
            } else {
              AlertError('Phone call not supported on this device');
            }
          })
          .catch(err => {
            // console.error('Error opening dialer:', err);
            AlertError('Something went wrong while trying to call');
          });
        break;
      case 'appointment':
        navigation.navigate(Routes.Appointment, {
          patient_id: selectedPatient?.patient.id,
        });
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
      case 'editpatient':
        navigation.navigate(Routes.PatientCreate, {
          isEdit: true,
          patientId: selectedPatient?.patient.id,
        });
        break;
      case 'delete':
        confirmDelete(selectedPatient);
        break;
      default:
        break;
    }
    setMenuVisible(false);
  };

  const toggleCardExpansion = id => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedCards(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const renderTabItem = ({item}) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => setActiveTab(item.id)}
      style={[styles.tab, activeTab === item.id && styles.activeTab]}>
      <Text
        style={[styles.tabText, activeTab === item.id && styles.activeTabText]}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderDepartmentItem = ({item}) => (
    <TouchableOpacity
      activeOpacity={0.7}
      style={[
        crossPlatformStyles.dropdownItem,
        selectedDepartment === item.id &&
          crossPlatformStyles.selectedDropdownItem,
      ]}
      onPress={() => handleDepartmentSelect(item)}>
      <Text
        style={[
          crossPlatformStyles.dropdownItemText,
          selectedDepartment === item.id &&
            crossPlatformStyles.selectedDropdownText,
        ]}>
        {item.name}
      </Text>
      {selectedDepartment === item.id && (
        <Feather name="check" size={16} color={Colors.primary || '#007AFF'} />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Doctor Tabs */}
      <View style={styles.tabContainer}>
        <FlatList
          data={tabs}
          horizontal
          showsHorizontalScrollIndicator={false}
          renderItem={renderTabItem}
          keyExtractor={item => item.id?.toString()}
        />
      </View>

      {/* Department Dropdown Filter */}
      <View style={crossPlatformStyles.filterContainer}>
        <TouchableOpacity
          ref={dropdownRef}
          activeOpacity={0.7}
          style={crossPlatformStyles.departmentDropdown}
          onPress={departmentDropdownVisible ? closeDropdown : openDropdown}>
          <View style={crossPlatformStyles.dropdownHeader}>
            <Text
              style={crossPlatformStyles.dropdownHeaderText}
              numberOfLines={1}>
              {departments.find(dep => dep.id === selectedDepartment)?.name ||
                'Select Department'}
            </Text>
            <Animated.View
              style={{
                transform: [
                  {
                    rotate: dropdownAnimation.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', '180deg'],
                    }),
                  },
                ],
              }}>
              <Feather
                name="chevron-down"
                size={scale.font(20)}
                color={Colors.Gray || '#666'}
              />
            </Animated.View>
          </View>
        </TouchableOpacity>
      </View>
      {filteredPatients.length === 0 && !loading ? (
        <NoDataFound
          title="No Waiting Patients"
          message="There are no patients available at the moment. click on refresh or check back later."
          icon="users"
          onRefresh={fetchWaitingPatients}
          refreshButtonText="Refresh List"
        />
      ) : (
        <FlatList
          data={filteredPatients}
          contentContainerStyle={styles.patientListContent}
          renderItem={({item, index}) => (
            <PatientCardList
              item={item}
              index={index}
              isExpanded={!!expandedCards[item.id]}
              onToggleExpand={() => toggleCardExpansion(item.id)}
              onPressMenu={() =>
                handleMenuPress(
                  menuButtonRefs,
                  index,
                  setMenuPosition,
                  setSelectedPatient,
                  setMenuVisible,
                  item,
                )
              }
              navigation={navigation}
              menuButtonRefs={menuButtonRefs}
              contextType="waitinglist"
              responseType="waitinglist"
              onDelete={confirmDelete}
            />
          )}
          keyExtractor={item => item.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchWaitingPatients(true)}
            />
          }
        />
      )}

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
                onPress={() => handleActionPress('call')}>
                <Feather name="phone-call" size={scale.font(20)} color="#333" />
                <Text style={styles.actionText}>Call</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('appointment')}>
                <Feather
                  name="message-square"
                  size={scale.font(20)}
                  color="#333"
                />
                <Text style={styles.actionText}>Message</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('appointment')}>
                <Feather name="calendar" size={scale.font(20)} color="#333" />
                <Text style={styles.actionText}>Set Appointment</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('addRemark')}>
                <Feather name="file-text" size={scale.font(20)} color="#333" />
                <Text style={styles.actionText}>View Activity</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('editpatient')}>
                <Feather name="edit" size={scale.font(20)} color="#333" />
                <Text style={styles.actionText}>Edit Patient Detail</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('editStatus')}>
                <Feather name="upload" size={scale.font(20)} color="#333" />
                <Text style={styles.actionText}>Upload Documents</Text>
              </TouchableOpacity>

              <View style={styles.actionDivider} />

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('delete')}>
                <AntDesign
                  name="delete"
                  size={scale.font(20)}
                  color="#e53935"
                />
                <Text style={[styles.actionText, styles.deleteText]}>
                  Delete Record
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <ModalDeleteConfirm
        visible={showDeleteModal}
        onCancel={cancelDelete}
        onConfirm={handleDelete}
        message="Are you sure you want to delete this patient from the waiting list?"
      />

      {/* Department Dropdown Modal - Cross Platform */}
      <Modal
        transparent={true}
        visible={departmentDropdownVisible}
        animationType="none"
        onRequestClose={closeDropdown}>
        <TouchableWithoutFeedback onPress={closeDropdown}>
          <View style={crossPlatformStyles.dropdownOverlay}>
            <Animated.View
              style={[
                crossPlatformStyles.dropdownMenu,
                {
                  top: dropdownPosition.top,
                  left: dropdownPosition.left,
                  width: dropdownPosition.width,
                  opacity: dropdownAnimation,
                  transform: [
                    {
                      scaleY: dropdownAnimation.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.8, 1],
                      }),
                    },
                  ],
                },
              ]}>
              <FlatList
                data={departments}
                renderItem={renderDepartmentItem}
                keyExtractor={item => item}
                style={crossPlatformStyles.dropdownList}
                showsVerticalScrollIndicator={false}
                bounces={false}
              />
            </Animated.View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
}

// Cross-platform compatible styles
const crossPlatformStyles = StyleSheet.create({
  filterContainer: {
    paddingHorizontal: scale(16),
    paddingVertical: scale(8),
    backgroundColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
  },
  departmentDropdown: {
    borderWidth: Platform.OS === 'ios' ? StyleSheet.hairlineWidth : scale(1),
    borderColor: '#e0e0e0',
    borderRadius: Platform.OS === 'ios' ? scale(10) : scale(8),
    backgroundColor: '#fff',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: scale(2),
        },
        shadowOpacity: 0.1,
        shadowRadius: scale(3),
      },
      android: {
        elevation: 3,
      },
    }),
  },
  dropdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(12),
    paddingVertical: Platform.OS === 'ios' ? scale(14) : scale(12),
    gap: scale(8),
  },
  dropdownHeaderText: {
    flex: 1,
    fontSize: scale.font(14),
    fontWeight: Platform.OS === 'ios' ? '500' : '400',
    color: '#333',
  },
  dropdownOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  dropdownMenu: {
    position: 'absolute',
    backgroundColor: '#fff',
    borderRadius: Platform.OS === 'ios' ? scale(10) : scale(8),
    maxHeight: scale(250),
    minWidth: scale(200),
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: scale(4),
        },
        shadowOpacity: 0.15,
        shadowRadius: scale(8),
      },
      android: {
        elevation: 8,
      },
    }),
  },
  dropdownList: {
    maxHeight: scale(250),
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(16),
    paddingVertical: Platform.OS === 'ios' ? scale(14) : scale(12),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#f0f0f0',
  },
  selectedDropdownItem: {
    backgroundColor: Platform.OS === 'ios' ? '#f0f8ff' : '#e3f2fd',
  },
  dropdownItemText: {
    fontSize: scale.font(14),
    color: '#333',
    flex: 1,
    fontWeight: Platform.OS === 'ios' ? '400' : 'normal',
  },
  selectedDropdownText: {
    color: Colors.primary || '#007AFF',
    fontWeight: Platform.OS === 'ios' ? '600' : '500',
  },
});
