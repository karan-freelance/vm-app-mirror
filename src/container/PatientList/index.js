'use client';

import {useState, useRef, useEffect, useLayoutEffect, useCallback} from 'react';
import {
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
  TextInput,
  ActivityIndicator,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
import PatientCardList from '@components/PatientCardList';
import AddPatientBottomSheet from '@components/AddPatientBottomSheet';

import styles from './Styes';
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
import scale from '@utils/scale';
import {handleMenuPress} from './commonhelper';
import {
  addPatientToWaitingList,
  deletePatient,
  getAllPatientByBranch,
  searchPatient,
} from '@services/patient';
import {useLoading} from '@context/LoadingContext';
import {AlertError, AlertSuccess} from '@configs/alert';
import {date} from 'yup';
import {addToWaitingList} from './helper/patientActions';
import NoDataFound from '@components/NoDataFound';
import Routes from '@configs/Routes';
import ModalDeleteConfirm from '@components/ModalDeleteConfirm';
import Icon from '@components/Icon';
import PatientFollowupRemark from '@components/Models/PatientFollowupRemark';
import useCustomBack from '@hooks/useCustomBack';
import {useNavigation} from '@react-navigation/native';

export default function PatientList() {
  const navigation = useNavigation();

  const {setLoading, loading} = useLoading();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('All');
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patients, setPatientData] = useState([]);
  const [page, setPage] = useState(1);
  const [perPage] = useState(50);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [menuPosition, setMenuPosition] = useState({top: 0, right: 0});
  const [expandedCards, setExpandedCards] = useState({});
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [followupRemarkModal, setFollowupRemarkModal] = useState({
    visible: false,
    data: null,
  });
  const [searchLoading, setSearchLoading] = useState(false);
  const addPatientSheetRef = useRef(null);

  // Debounce timer ref for search
  const searchDebounceTimer = useRef(null);

  useCustomBack(Routes.MainTab);

  const onEnterManually = useCallback(() => {
    navigation.navigate(Routes.PatientCreate);
  }, [navigation]);

  const onUploadDocument = useCallback(() => {
    navigation.navigate(Routes.UploadPatientDocument);
  }, [navigation]);

  const onPressAddPatient = useCallback(() => {
    addPatientSheetRef.current?.present();
  }, []);

  useLayoutEffect(() => {
    if (navigation) {
      navigation.setOptions({
        headerRight: () => (
          <TouchableOpacity
            style={styles.headerButton}
            // onPress={() => navigation.navigate(Routes.PatientCreate)}
            onPress={onPressAddPatient}>
            <Text size={14} bold style={styles.headerButtonText}>
              + Add Patient
            </Text>
          </TouchableOpacity>
        ),
      });
    }
  }, [navigation, onPressAddPatient]);

  const menuButtonRefs = useRef({});

  const tabs = ['All', 'Active', 'Incomplete', 'Complete', 'Favorites'];

  const fetchPatients = async ({
    query = '',
    isRefreshing = false,
    pageArg,
  } = {}) => {
    if (isRefreshing) setRefreshing(true);
    const trimmedQuery = query.trim();
    const isSearch = !!trimmedQuery;
    const nextPage = pageArg ?? (isRefreshing ? 1 : page);
    const isInitialLoad = nextPage === 1; // Only show full-screen loader for page 1
    if (!isSearch) if (isInitialLoad) setLoading(true);

    try {
      const response = isSearch
        ? await searchPatient({search: trimmedQuery})
        : await getAllPatientByBranch({page: nextPage, per_page: perPage});
      if (response.status === 200) {
        const respData = response.data || {};
        const items = respData.data || [];
        const meta = respData.meta || null;

        if (isSearch) {
          // console.log('Search results:', items);
          // For search endpoint (non-paginated), replace list
          setPatientData(items);
          setHasMore(false);
          setPage(1);
        } else {
          // Paginated list
          if (nextPage === 1) {
            setPatientData(items);
          } else {
            setPatientData(prev => [...(prev || []), ...items]);
          }
          if (meta) {
            setHasMore(meta.current_page < meta.last_page);
            setPage(nextPage);
          } else {
            setHasMore(items.length >= perPage);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      if (isRefreshing) setRefreshing(false);
      if (isInitialLoad) setLoading(false);
      setLoadingMore(false);
    }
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
      await deletePatient(deleteItem.id);
      AlertSuccess('Deleted', 'Patient Deleted');
      fetchPatients({isRefreshing: true, query: searchQuery});
    } catch (error) {
      // console.error('Error deleting waiting:', error);
      AlertError('Error', 'Failed to delete patient');
    } finally {
      setShowDeleteModal(false);
      setDeleteItem(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteItem(null);
  };

  useEffect(() => {
    fetchPatients({pageArg: 1});
  }, []);

  const toggleSearch = () => {
    setShowSearch(prev => {
      const next = !prev;
      if (prev && searchQuery) {
        setSearchQuery('');
        setPage(1);
        setHasMore(true);
        fetchPatients({pageArg: 1});
      }
      return next;
    });
  };

  const handleSearchSubmit = () => {
    // Reset to first page when searching
    setPage(1);
    fetchPatients({query: searchQuery, pageArg: 1});
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setPage(1);
    setHasMore(true);
    setSearchLoading(false);
    fetchPatients({pageArg: 1});
  };

  // Debounced search handler
  const handleSearchInputChange = text => {
    setSearchQuery(text);

    // Clear existing timer
    if (searchDebounceTimer.current) {
      clearTimeout(searchDebounceTimer.current);
    }

    // If query is empty, fetch all patients
    if (!text.trim()) {
      setPage(1);
      setHasMore(true);
      setSearchLoading(false);
      fetchPatients({pageArg: 1});
      return;
    }

    // Show loading state immediately
    setSearchLoading(true);

    // Set new timer for debounced search (500ms delay)
    searchDebounceTimer.current = setTimeout(() => {
      setPage(1);
      fetchPatients({query: text.trim(), pageArg: 1}).finally(() => {
        setSearchLoading(false);
      });
    }, 500);
  };

  const handleFollowupRemark = Data => {
    const inData = {
      patient_id: Data?.id,
      ref_id: Data?.id,
      ref_type: 'patient',
    };
    setFollowupRemarkModal({
      visible: true,
      data: inData,
    });
    setMenuVisible(false);
  };

  const closeFollowupRemarkModal = () => {
    setFollowupRemarkModal({
      visible: false,
      visitData: null,
    });
  };

  const handleActionPress = async action => {
    switch (action) {
      case 'call':
        const phoneNumber = selectedPatient?.mobile_no;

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
            AlertError('Something went wrong while trying to call');
          });
        break;
      case 'appointment':
        navigation.navigate(Routes.Appointment, {
          patient_id: selectedPatient?.id,
        });
        break;
      case 'waiting':
        const waitingresponse = await addToWaitingList({
          patient_id: selectedPatient?.id,
          case_id: selectedPatient?.current_case_id,
          setLoading,
        });
        if (waitingresponse.status === 200) {
          fetchPatients({query: searchQuery});
        }
        break;
      case 'followupRemark':
        handleFollowupRemark(selectedPatient);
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
          patientId: selectedPatient?.id,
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
    // Configure the animation
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    // Toggle the expanded state
    setExpandedCards(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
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

  const handleInsuranceChange = (visitId, nextIndex, nextName) => {
    setPatientData(prev =>
      (prev || []).map(p => {
        const caseData = p.current_case || {};
        const lastvisit = caseData.lastvisit || {};
        if (lastvisit?.id !== visitId) return p;
        const name = nextName || 'New';
        return {
          ...p,
          current_case: {
            ...caseData,
            lastvisit: {
              ...lastvisit,
              insurance_status: nextIndex,
              insurance_status_name: name,
            },
          },
        };
      }),
    );
  };

  if (loading) {
    return null;
  }

  const loadMore = () => {
    if (loadingMore || !hasMore || showSearch) return;
    setLoadingMore(true);
    const next = page + 1;
    fetchPatients({pageArg: next});
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.tabContainer}>
        <View style={styles.tabHeaderRow}>
          <View style={styles.tabListWrapper}>
            <FlatList
              data={tabs}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={renderTabItem}
              keyExtractor={item => item}
            />
          </View>
          {/* <TouchableOpacity
            style={[
              styles.filterButton,
              showSearch && styles.filterButtonActive,
            ]}
            onPress={toggleSearch}>
            <Feather
              name={showSearch ? 'x' : 'filter'}
              size={scale.font(18)}
              color={showSearch ? Colors.LogoColor : '#333'}
            />
          </TouchableOpacity> */}
        </View>
        {/* {showSearch && ( */}
        <View style={styles.searchBar}>
          <Feather name="search" size={scale.font(18)} color="#777" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, mobile..."
            placeholderTextColor="#888"
            value={searchQuery}
            onChangeText={handleSearchInputChange}
            returnKeyType="search"
          />
          {searchQuery ? (
            <TouchableOpacity onPress={handleClearSearch}>
              <Feather name="x-circle" size={scale.font(18)} color="#999" />
            </TouchableOpacity>
          ) : null}
        </View>
        {/* )} */}
      </View>
      {searchLoading ? (
        <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
          <ActivityIndicator size="large" color={Colors.LogoColor} />
          <Text style={{marginTop: 12, color: '#666'}}>Searching...</Text>
        </View>
      ) : patients.length === 0 && !loading ? (
        <NoDataFound
          title="No Patients Found"
          message="There are no patients at the moment. click on refresh or check back later."
          icon="users"
          onRefresh={() => fetchPatients({query: searchQuery})}
          refreshButtonText="Refresh List"
        />
      ) : (
        <FlatList
          data={patients}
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
              contextType="all"
              responseType="patientall"
              directoryView={true}
              onInsuranceChange={handleInsuranceChange}
            />
          )}
          keyExtractor={item => String(item.id)}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() =>
                (async () => {
                  setPage(1);
                  setHasMore(true);
                  await fetchPatients({
                    isRefreshing: true,
                    query: searchQuery,
                    pageArg: 1,
                  });
                })()
              }
            />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.3}
          ListFooterComponent={
            loadingMore && hasMore ? (
              <View style={{paddingVertical: 16}}>
                <Text style={{textAlign: 'center', color: '#777'}}>
                  Loading more...
                </Text>
              </View>
            ) : null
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
                onPress={() => handleActionPress('waiting')}>
                <Feather
                  name="arrow-right"
                  size={scale.font(20)}
                  color="#333"
                />
                <Text style={styles.actionText}>Add to Waiting List</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('followupRemark')}>
                <Icon
                  name="clipboard-list"
                  iconType="FontAwesome5"
                  size={scale.font(20)}
                  color="#333"
                />
                <Text style={styles.actionText}>Followup Remark</Text>
              </TouchableOpacity>

              {/* <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('addRemark')}>
                <Feather name="file-text" size={scale.font(20)} color="#333" />
                <Text style={styles.actionText}>View Activity</Text>
              </TouchableOpacity> */}

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('editpatient')}>
                <Feather name="edit" size={scale.font(20)} color="#333" />
                <Text style={styles.actionText}>Edit Patient Detail</Text>
              </TouchableOpacity>
              {/* <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('editStatus')}>
                <Feather name="upload" size={scale.font(20)} color="#333" />
                <Text style={styles.actionText}>Upload Documents</Text>
              </TouchableOpacity> */}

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

      <PatientFollowupRemark
        visible={followupRemarkModal.visible}
        onClose={closeFollowupRemarkModal}
        initialData={followupRemarkModal.data}
      />
      <ModalDeleteConfirm
        visible={showDeleteModal}
        onCancel={cancelDelete}
        onConfirm={handleDelete}
        message="Are you sure you want to delete this patient?"
      />

      <AddPatientBottomSheet
        ref={addPatientSheetRef}
        onUploadDocument={onUploadDocument}
        onEnterManually={onEnterManually}
      />
    </SafeAreaView>
  );
}
