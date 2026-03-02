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
  Linking,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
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
import api from '@configs/api';
import NoDataFound from '@components/NoDataFound';
import PatientCardList from '@components/PatientCardList';
import {useLoading} from '@context/LoadingContext';
import {addToWaitingList} from './helper/patientActions';
import {AlertError} from '@configs/alert';
import Routes from '@configs/Routes';

export default function recentPatient({navigation}) {
  const [activeTab, setActiveTab] = useState('All');
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [menuPosition, setMenuPosition] = useState({top: 0, right: 0});
  const [expandedCards, setExpandedCards] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const menuButtonRefs = useRef({});
  const [patients, setPatientData] = useState([]);
  const {setLoading, loading} = useLoading();
  const fetchRecentPatients = async (isRefreshing = false) => {
    setLoading(true);
    if (isRefreshing) setRefreshing(true);
    try {
      const response = await api.get('/patient/recent-list');
      if (response.status === 200) {
        const Recentdata = response.data.data || [];
        setPatientData(Recentdata);
      }
    } catch (error) {
      console.error('Error fetching Recent:', error);
    } finally {
      if (isRefreshing) setRefreshing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecentPatients();
  }, [activeTab]);

  const handleActionPress = async action => {
    // Handle different actions
    switch (action) {
      case 'call':
        const phoneNumber = selectedPatient?.patient?.mobile_no;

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

      case 'billing':
        navigation.navigate(Routes.BillingAddOrUpdate, {
          Id: selectedPatient.id,
          mode: 'add',
          type: 'Medicine',
        });
        break;
      case 'editpatient':
        console.log('Edit patient detail for', selectedPatient?.patient_id);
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

  if (patients.length === 0 && !loading) {
    return (
      <NoDataFound
        title="No Recent Patients"
        message="There are no patients with recent visits."
        icon="users"
        onRefresh={fetchRecentPatients}
        refreshButtonText="Refresh List"
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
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
            contextType="recent"
            responseType="followup"
          />
        )}
        keyExtractor={item => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchRecentPatients(true)}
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
                onPress={() => handleActionPress('editpatient')}>
                <Feather name="edit" size={scale.font(20)} color="#333" />
                <Text style={styles.actionText}>Edit Patient Detail</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('billing')}>
                <Feather name="file-text" size={scale.font(20)} color="#333" />
                <Text style={styles.actionText}>Create Medicine Bill</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
}
