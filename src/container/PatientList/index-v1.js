'use client';

import React, {useState, useRef} from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  StatusBar,
  Modal,
  TouchableWithoutFeedback,
  SafeAreaView,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Text from '@components/Text';
export default function PatientList({navigation}) {
  const [activeTab, setActiveTab] = useState('All');
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [menuPosition, setMenuPosition] = useState({top: 0, right: 0});

  const menuButtonRefs = useRef({});

  const tabs = ['All', 'Active', 'Incomplete', 'Complete', 'Favorites'];

  const patients = [
    {
      id: '1',
      name: 'Mr. Dr Sadaanand',
      patientId: 'OPD/250000094',
      lastPrescriptionDate: '23/04/2024',
      phone: '+91 9448605193',
    },
    {
      id: '2',
      name: 'Mr. Dr Sadaanand',
      patientId: 'OPD/250000094',
      lastPrescriptionDate: '23/04/2024',
      phone: '+91 9448605193',
    },
    {
      id: '3',
      name: 'Mr. Dr Sadaanand',
      patientId: 'OPD/250000094',
      lastPrescriptionDate: '23/04/2024',
      phone: '+91 9448605193',
    },
    {
      id: '4',
      name: 'Mr. Dr Sadaanand',
      patientId: 'OPD/250000094',
      lastPrescriptionDate: '23/04/2024',
      phone: '+91 9448605193',
    },
    {
      id: '5',
      name: 'Mr. Dr Sadaanand',
      patientId: 'OPD/250000094',
      lastPrescriptionDate: '23/04/2024',
      phone: '+91 9448605193',
    },
    {
      id: '6',
      name: 'Mr. Dr Sadaanand',
      patientId: 'OPD/250000094',
      lastPrescriptionDate: '23/04/2024',
      phone: '+91 9448605193',
    },
  ];

  const handleMenuPress = (patient, index) => {
    // Get the position of the menu button
    menuButtonRefs.current[index].measure(
      (x, y, width, height, pageX, pageY) => {
        setMenuPosition({
          top: pageY - 100, // Adjust as needed
          right: 20,
        });
        setSelectedPatient(patient);
        setMenuVisible(true);
      },
    );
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

  const renderPatientCard = ({item, index}) => (
    <TouchableWithoutFeedback
      onPress={() => navigation.navigate('Prescription')}>
      <View style={styles.card}>
        <View style={styles.cardContent}>
          <View>
            <Text style={styles.patientName}>{item.name}</Text>
            <Text style={styles.patientId}>{item.patientId}</Text>
            <Text style={styles.prescriptionDate}>
              Last Prescription Date: {item.lastPrescriptionDate}
            </Text>
            <Text style={styles.phone}>{item.phone}</Text>
          </View>
          <TouchableWithoutFeedback
            onPress={() => handleMenuPress(item, index)}>
            <View
              style={styles.menuButton}
              ref={ref => (menuButtonRefs.current[index] = ref)}>
              <Feather name="more-vertical" size={20} color="#888" />
            </View>
          </TouchableWithoutFeedback>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />

      <View style={styles.tabContainer}>
        <FlatList
          data={tabs}
          horizontal
          showsHorizontalScrollIndicator={false}
          renderItem={({item}) => (
            <TouchableWithoutFeedback onPress={() => setActiveTab(item)}>
              <View
                style={[styles.tab, activeTab === item && styles.activeTab]}>
                <Text
                  style={[
                    styles.tabText,
                    activeTab === item && styles.activeTabText,
                  ]}>
                  {item}
                </Text>
              </View>
            </TouchableWithoutFeedback>
          )}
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
        onRequestClose={() => setMenuVisible(false)}>
        <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.actionMenu,
                {top: menuPosition.top, right: menuPosition.right},
              ]}>
              <TouchableWithoutFeedback
                onPress={() => handleActionPress('appointment')}>
                <View style={styles.actionItem}>
                  <AntDesign name="clockcircleo" size={20} color="#333" />
                  <Text style={styles.actionText}>Set Appointment</Text>
                </View>
              </TouchableWithoutFeedback>

              <TouchableWithoutFeedback
                onPress={() => handleActionPress('waiting')}>
                <View style={styles.actionItem}>
                  <Feather name="arrow-right" size={20} color="#333" />
                  <Text style={styles.actionText}>Add to waiting List</Text>
                </View>
              </TouchableWithoutFeedback>

              <TouchableWithoutFeedback
                onPress={() => handleActionPress('addRemark')}>
                <View style={styles.actionItem}>
                  <Feather name="plus" size={20} color="#333" />
                  <Text style={styles.actionText}>Add Remark</Text>
                </View>
              </TouchableWithoutFeedback>

              <TouchableWithoutFeedback
                onPress={() => handleActionPress('viewRemark')}>
                <View style={styles.actionItem}>
                  <Feather name="info" size={20} color="#333" />
                  <Text style={styles.actionText}>View Remark</Text>
                </View>
              </TouchableWithoutFeedback>

              <TouchableWithoutFeedback
                onPress={() => handleActionPress('editStatus')}>
                <View style={styles.actionItem}>
                  <Ionicons name="person-outline" size={20} color="#333" />
                  <Text style={styles.actionText}>Edit Status</Text>
                </View>
              </TouchableWithoutFeedback>

              <TouchableWithoutFeedback
                onPress={() => handleActionPress('delete')}>
                <View style={styles.actionItem}>
                  <AntDesign name="close" size={20} color="#e53935" />
                  <Text style={[styles.actionText, styles.deleteText]}>
                    Delete Record
                  </Text>
                </View>
              </TouchableWithoutFeedback>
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
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: 'white',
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
    paddingVertical: 6,
    borderRadius: 6,
  },
  addButtonText: {
    color: 'white',
    marginLeft: 4,
    fontWeight: '500',
  },
  tabContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
    marginTop: 8,
    // backgroundColor: 'white',
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 8,
    backgroundColor: '#fff',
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
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  patientName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  patientId: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  prescriptionDate: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  phone: {
    fontSize: 13,
    color: '#666',
  },
  menuButton: {
    padding: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  actionMenu: {
    position: 'absolute',
    width: 220,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  actionText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#333',
  },
  deleteText: {
    color: '#e53935',
  },
});
