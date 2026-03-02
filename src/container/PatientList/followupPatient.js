'use client';

import {useState, useRef, useEffect} from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  Modal,
  TouchableWithoutFeedback,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
  LayoutAnimation,
  Platform,
  UIManager,
  RefreshControl,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DesignDummy from '@components/PatientCardList/DesignDummy';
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
import PatientCardList from '@components/PatientCardList';
import {getFollowupList} from '@services/patient';
import {useLoading} from '@context/LoadingContext';
import Routes from '@configs/Routes';
import {addToWaitingList} from './helper/patientActions';
import NoDataFound from '@components/NoDataFound';
import Icon from '@components/Icon';
import PatientFollowupRemark from '@components/Models/PatientFollowupRemark';
import {AlertError, AlertSuccess} from '@configs/alert';
import {FEATURES} from '@configs/featureFlags';

export default function followupPatient({navigation}) {
  const [activeTab, setActiveTab] = useState('Patient');
  const {setLoading, loading} = useLoading();
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [menuPosition, setMenuPosition] = useState({top: 0, right: 0});
  const [expandedCards, setExpandedCards] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [patients, setPatientData] = useState([]);
  const menuButtonRefs = useRef({});
  const [followupRemarkModal, setFollowupRemarkModal] = useState({
    visible: false,
    data: null,
  });

  // const tabs = ['Patient', 'Inquiry', 'Therapy', 'Insurance'];
  const tabs = ['Patient', 'Inquiry', 'Therapy', 'Insurance'];
  const handleFollowupRemark = visitData => {
    const inData = {
      patient_id: visitData?.patient_id,
      ref_id: visitData?.id,
      ref_type: 'visit',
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
    // Handle different actions
    switch (action) {
      case 'appointment':
        // console.log('Set appointment for', selectedPatient?.patient.name);
        navigation.navigate(Routes.Appointment, {
          patient_id: selectedPatient?.patient_id,
        });
        setMenuVisible(false);
        return;
      case 'followupRemark':
        handleFollowupRemark(selectedPatient);
        break;
      case 'waiting':
        console.log('Mark patient as waiting for', selectedPatient?.case_id);
        const waitingresponse = await addToWaitingList({
          patient_id: selectedPatient?.patient_id,
          case_id: selectedPatient?.case_id,
          setLoading,
        });
        if (waitingresponse.success) {
          fetchFollowupPatients();
        }
        break;
      case 'lastPrescription':
        navigation.navigate(Routes.PatientVisit, {
          case_id: selectedPatient.case_id,
          patient_id: selectedPatient.patient_id,
          patient_name: selectedPatient.patient.name,
        });
        break;
      case 'editpatient':
        navigation.navigate(Routes.PatientCreate, {
          isEdit: true,
          patientId: selectedPatient?.patient_id,
        });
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

  const fetchFollowupPatients = async (isRefreshing = false) => {
    setLoading(true);
    if (activeTab !== 'Patient') {
      AlertError(
        'Only Patient tab is functional in Follow-up section currently.',
      );
      setPatientData([]);
      setLoading(false);
      return;
    }
    if (isRefreshing) setRefreshing(true);
    try {
      const response = await getFollowupList();
      if (response.status === 200) {
        const waiting = response.data.data || [];
        setPatientData(waiting);
      }
    } catch (error) {
      console.error('Error fetching Followup:', error);
    } finally {
      if (isRefreshing) setRefreshing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFollowupPatients();
  }, [activeTab]);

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
      {FEATURES.FOLLOWUP_PATIENT_TABS && (
        <View style={styles.tabContainer}>
          <FlatList
            data={tabs}
            horizontal
            showsHorizontalScrollIndicator={false}
            renderItem={renderTabItem}
            keyExtractor={item => item.id?.toString()}
          />
        </View>
      )}
      {patients.length === 0 && !loading ? (
        <NoDataFound
          title="No Follow-up Patients"
          message="There are no patients scheduled for follow-up at the moment. click on refresh or check back later."
          icon="users"
          onRefresh={fetchFollowupPatients}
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
              contextType="followup"
              responseType="followup"
            />
          )}
          keyExtractor={item => item.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchFollowupPatients(true)}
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
                onPress={() => handleActionPress('lastPrescription')}>
                <MaterialCommunityIcons
                  name="stethoscope"
                  size={scale.font(20)}
                  color="#333"
                />
                <Text style={styles.actionText}>Last Prescription</Text>
              </TouchableOpacity>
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
                onPress={() => handleActionPress('message')}>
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
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
      <PatientFollowupRemark
        visible={followupRemarkModal.visible}
        onClose={closeFollowupRemarkModal}
        initialData={followupRemarkModal.data}
      />
    </SafeAreaView>
  );
}
