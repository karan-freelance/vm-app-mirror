'use client';

import React, {useState} from 'react';
import {
  StyleSheet,
  View,
  Image,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import Content from '@components/Layout/Content';
import Text from '@components/Text';
import Routes from '@configs/Routes';
import scale from '@utils/scale';

export default function PrescriptionScreen({navigation}) {
  const [activeTab, setActiveTab] = useState('Prescription');

  // Sample prescription data - this would typically come from props or API
  const [prescriptionData] = useState({
    ayurvedDiagnosis: 'Sample Ayurved diagnosis text here',
    modernDiagnosis: 'Sample modern diagnosis text here',
    modernSystem: 'Sample modern system text here',
    followupDate: '12/25/2024',
    ayushPolicy: false,
    adviceTherapy: true,
    selectedTherapies: [
      {id: 1, name: 'Panchakarma Therapy', days: '7'},
      {id: 2, name: 'Abhyanga Massage', days: '14'},
    ],
  });

  const tabs = [
    {key: 'History', title: 'History'},
    {key: 'Prescription', title: 'Prescription'},
    {key: 'Therapy', title: 'Therapy'},
    // {key: 'Investigation', title: 'Investigation'},
  ];

  const handleAddEditPrescription = () => {
    navigation.navigate(Routes.addEditPrescription, {
      prescriptionData: prescriptionData,
      isEdit: true,
    });
  };

  const handleCreateNewPrescription = () => {
    navigation.navigate(Routes.addEditPrescription, {
      isEdit: false,
    });
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Mr. Dr. Sadaanand',
    });
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      {/* <View style={styles.header}>
        <Text bold size={18} lineHeight={20} style={styles.headerTitle}>
          Mr. Dr. Sadaanand
        </Text>
      </View> */}

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key)}>
            <Text
              style={[
                styles.tabText,
                activeTab === tab.key && styles.activeTabText,
              ]}>
              {tab.title}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Content contentContainerStyle={styles.content}>
        {/* Prescription File Section */}
        <View style={styles.section}>
          <Text bold size={16} style={styles.sectionTitle}>
            Prescription file
          </Text>
          <View style={styles.divider} />
          <View style={styles.prescriptionFiles}>
            <View style={styles.prescriptionFile}>
              <Image
                source={{uri: 'https://placehold.co/150'}}
                style={styles.prescriptionImage}
              />
            </View>
            <View style={styles.prescriptionFile}>
              <Image
                source={{uri: 'https://placehold.co/150'}}
                style={styles.prescriptionImage}
              />
            </View>
          </View>
        </View>

        {/* Diagnosis Section */}
        <View style={styles.section}>
          <Text bold size={16} style={styles.sectionTitle}>
            Diagnosis
          </Text>
          <View style={styles.divider} />
          <View style={styles.diagnosisContent}>
            <Text size={14} style={styles.diagnosisText}>
              {prescriptionData.ayurvedDiagnosis}
            </Text>
            <Text size={14} style={styles.diagnosisText}>
              {prescriptionData.modernDiagnosis}
            </Text>
            <Text size={14} style={styles.diagnosisText}>
              {prescriptionData.modernSystem}
            </Text>
          </View>
        </View>

        {/* Next Followup Date Section */}
        <View style={styles.section}>
          <Text bold size={16} style={styles.sectionTitle}>
            Next Followup Date
          </Text>
          <View style={styles.divider} />
          <View style={styles.followupContent}>
            <Text size={15} style={styles.followupDate}>
              {prescriptionData.followupDate}
            </Text>
          </View>
        </View>

        {/* Other Detail Section */}
        <View style={styles.section}>
          <Text bold size={16} style={styles.sectionTitle}>
            Other Detail
          </Text>
          <View style={styles.divider} />
          <View style={styles.detailRow}>
            <Text size={14} style={styles.detailLabel}>
              Ayush Policy
            </Text>
            <Text size={14} bold style={styles.detailValue}>
              {prescriptionData.ayushPolicy ? 'Yes' : 'No'}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text size={14} style={styles.detailLabel}>
              Advice Therapy
            </Text>
            <Text size={14} bold style={styles.detailValue}>
              {prescriptionData.adviceTherapy ? 'Yes' : 'No'}
            </Text>
          </View>
          {prescriptionData.adviceTherapy && (
            <>
              <Text size={14} style={styles.adviceNote}>
                Advice therapy note/remark will show here like this with all
                details doctor write for person
              </Text>
              {prescriptionData.selectedTherapies.length > 0 && (
                <View style={styles.therapyList}>
                  {prescriptionData.selectedTherapies.map(therapy => (
                    <View key={therapy.id} style={styles.therapyItem}>
                      <Text style={styles.therapyName}>{therapy.name}</Text>
                      <Text style={styles.therapyDays}>
                        {therapy.days} days
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.addEditButton}
            onPress={handleAddEditPrescription}>
            <Text style={styles.addEditButtonText}>Edit Prescription</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.createNewButton}
            onPress={handleCreateNewPrescription}>
            <Text style={styles.createNewButtonText}>
              Create New Prescription
            </Text>
          </TouchableOpacity>
        </View>
      </Content>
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
    alignItems: 'center',
    paddingHorizontal: scale(16),
    paddingVertical: scale(12),
    backgroundColor: 'white',
    borderBottomWidth: scale(1),
    borderBottomColor: '#eee',
  },
  headerTitle: {
    color: '#000',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: scale(8),
    paddingVertical: scale(8),
  },
  tab: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(8),
    marginHorizontal: scale(4),
    borderRadius: scale(20),
  },
  activeTab: {
    backgroundColor: '#0a7d3e',
  },
  tabText: {
    color: '#333',
    fontSize: scale.font(14),
  },
  activeTabText: {
    color: 'white',
    fontSize: scale.font(14),
    fontWeight: '500',
  },
  content: {
    padding: scale(16),
  },
  section: {
    backgroundColor: 'white',
    borderRadius: scale(8),
    marginBottom: scale(16),
    padding: scale(16),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: scale(1)},
    shadowOpacity: 0.1,
    shadowRadius: scale(2),
    elevation: scale(2),
  },
  sectionTitle: {
    color: '#000',
    lineHeight: scale(15),
  },
  divider: {
    height: scale(1),
    backgroundColor: '#eee',
    marginVertical: scale(12),
  },
  prescriptionFiles: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  prescriptionFile: {
    width: '48%',
    aspectRatio: 1,
    backgroundColor: '#f9f9f9',
    borderRadius: scale(8),
    overflow: 'hidden',
    borderWidth: scale(1),
    borderColor: '#eee',
    borderStyle: 'dashed',
  },
  prescriptionImage: {
    width: '100%',
    height: '100%',
  },
  diagnosisContent: {
    gap: scale(8),
  },
  diagnosisText: {
    color: '#333',
    lineHeight: scale(20),
    marginBottom: scale(4),
  },
  followupContent: {
    paddingVertical: scale(4),
  },
  followupDate: {
    color: '#333',
    lineHeight: scale(15),
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: scale(8),
  },
  detailLabel: {
    color: '#333',
    lineHeight: scale(15),
  },
  detailValue: {
    color: '#333',
    lineHeight: scale(15),
  },
  adviceNote: {
    color: '#555',
    lineHeight: scale(20),
    marginTop: scale(8),
    marginBottom: scale(12),
  },
  therapyList: {
    marginTop: scale(8),
  },
  therapyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: scale(8),
    borderBottomWidth: scale(1),
    borderBottomColor: '#f0f0f0',
  },
  therapyName: {
    color: '#333',
    fontWeight: '500',
  },
  therapyDays: {
    color: '#0a7d3e',
    fontWeight: '600',
  },
  buttonContainer: {
    gap: scale(12),
    marginBottom: scale(30),
  },
  addEditButton: {
    backgroundColor: '#e8f5ee',
    paddingVertical: scale(14),
    borderRadius: scale(8),
    alignItems: 'center',
  },
  addEditButtonText: {
    color: '#0a7d3e',
    fontSize: scale.font(16),
    fontWeight: '600',
  },
  createNewButton: {
    backgroundColor: '#0a7d3e',
    paddingVertical: scale(14),
    borderRadius: scale(8),
    alignItems: 'center',
  },
  createNewButtonText: {
    color: 'white',
    fontSize: scale.font(16),
    fontWeight: '600',
  },
});
