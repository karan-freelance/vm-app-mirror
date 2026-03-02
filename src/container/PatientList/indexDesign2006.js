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
import PatientCardList from '@components/PatientCardList';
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
import {getAllPatientByBranch} from '@services/patient';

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
      doctor_name: 'Dr. Ramesh Patel',
      department_name: 'Yoga',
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
    {
      id: '4',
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
    {
      id: '5',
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
    {
      id: '6',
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
    {
      id: '7',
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

  const fetchPatients = async () => {
    try {
      const response = await getAllPatientByBranch();
      if (response.status === 200) {
        setUsers(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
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
            contextType="all" // or "recent", "followup"
          />
        )}
        keyExtractor={item => item.id}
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
                onPress={() => handleActionPress('addRemark')}>
                <Feather name="file-text" size={scale.font(20)} color="#333" />
                <Text style={styles.actionText}>View Activity</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('editStatus')}>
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
    </SafeAreaView>
  );
}
