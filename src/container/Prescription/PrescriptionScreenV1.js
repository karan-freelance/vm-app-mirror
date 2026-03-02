'use client';

import {useState} from 'react';
import {
  StyleSheet,
  View,
  Image,
  StatusBar,
  Switch,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import Content from '@components/Layout/Content';
import Text from '@components/Text';
import FloatingInputApp from '@components/FloatingInputApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import Colors from '@configs/Colors';

export default function Prescription({navigation}) {
  const [isEditMode, setIsEditMode] = useState(false);
  const [ayushPolicy, setAyushPolicy] = useState(false);
  const [adviceTherapy, setAdviceTherapy] = useState(true);
  const [therapyRemarks, setTherapyRemarks] = useState(['', '']);
  const [activeTab, setActiveTab] = useState('Prescription');
  const [selectedTherapies, setSelectedTherapies] = useState([]);
  const [formData, setFormData] = useState({
    ayurvedDiagnosis: '',
    modernDiagnosis: '',
    modernSystem: '',
    followupDate: '',
    policyRemark: '',
  });

  const handleInputChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const handleSelectTherapy = therapy => {
    // Check if therapy already exists to avoid duplicates
    if (!selectedTherapies.some(item => item.id === therapy.id)) {
      // Add default days value to the therapy
      const therapyWithDays = {
        ...therapy,
        days: '1', // Default to 7 days
      };
      setSelectedTherapies([...selectedTherapies, therapyWithDays]);
    }
  };

  const handleDeleteTherapy = therapyId => {
    setSelectedTherapies(
      selectedTherapies.filter(therapy => therapy.id !== therapyId),
    );
  };

  const handleTherapyDaysChange = (therapyId, days) => {
    // Update the days for the specific therapy
    setSelectedTherapies(
      selectedTherapies.map(therapy =>
        therapy.id === therapyId ? {...therapy, days} : therapy,
      ),
    );
  };

  const handleTherapyRemarkChange = (index, value) => {
    const newRemarks = [...therapyRemarks];
    newRemarks[index] = value;
    setTherapyRemarks(newRemarks);
  };

  const addTherapyRemark = () => {
    setTherapyRemarks([...therapyRemarks, '']);
  };

  const toggleEditMode = () => {
    setIsEditMode(!isEditMode);
  };

  const handleSave = () => {
    // Save logic would go here
    setIsEditMode(false);
  };

  const getInitials = name => {
    if (!name) return '';
    const words = name.split(' ');
    if (words.length === 1) {
      return name.substring(0, 2).toUpperCase();
    } else {
      return (words[0][0] + (words[1] ? words[1][0] : '')).toUpperCase();
    }
  };

  const tabs = [
    {key: 'History', title: 'History'},
    {key: 'Prescription', title: 'Prescription'},
    {key: 'Therapy', title: 'Therapy'},
    {key: 'Investigation', title: 'Investigation'},
  ];

  const renderViewMode = () => (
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
              source={{uri: 'https://via.placeholder.com/150'}}
              style={styles.prescriptionImage}
            />
          </View>
          <View style={styles.prescriptionFile}>
            <Image
              source={{uri: 'https://via.placeholder.com/150'}}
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
            {formData.ayurvedDiagnosis}
          </Text>
          <Text size={14} style={styles.diagnosisText}>
            {formData.modernDiagnosis}
          </Text>
          <Text size={14} style={styles.diagnosisText}>
            {formData.modernSystem}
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
            {formData.followupDate}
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
            {ayushPolicy ? 'Yes' : 'No'}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text size={14} style={styles.detailLabel}>
            Advice Therapy
          </Text>
          <Text size={14} bold style={styles.detailValue}>
            {adviceTherapy ? 'Yes' : 'No'}
          </Text>
        </View>
        {adviceTherapy && (
          <>
            <Text size={14} style={styles.adviceNote}>
              Advice therapy note/remark will show here like this with all
              details doctor write for person
            </Text>
            {selectedTherapies.length > 0 && (
              <View style={styles.viewModeTherapyList}>
                {selectedTherapies.map(therapy => (
                  <View key={therapy.id} style={styles.viewModeTherapyItem}>
                    <Text style={styles.viewModeTherapyName}>
                      {therapy.name}
                    </Text>
                    <Text style={styles.viewModeTherapyDays}>
                      {therapy.days} days
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </View>

      {/* Add/Edit Button */}
      <TouchableOpacity style={styles.addEditButton} onPress={toggleEditMode}>
        <Text style={styles.addEditButtonText}>Add/Edit Prescription</Text>
      </TouchableOpacity>
    </Content>
  );

  const renderEditMode = () => (
    <Content contentContainerStyle={styles.editContent}>
      {/* Upload Prescription */}
      <TouchableOpacity style={styles.uploadContainer}>
        <Feather name="upload" size={24} color="#888" />
        <Text style={styles.uploadText}>Upload Prescription</Text>
      </TouchableOpacity>

      {/* Diagnosis Fields */}
      <Text bold size={16} style={styles.editSectionTitle}>
        Diagnosis
      </Text>
      <FloatingInputApp
        placeholder="Ayurved Diagnosis"
        value={formData.ayurvedDiagnosis}
        onChangeText={text => handleInputChange('ayurvedDiagnosis', text)}
        style={styles.input}
      />
      <FloatingInputApp
        placeholder="Modern Diagnosis"
        value={formData.modernDiagnosis}
        onChangeText={text => handleInputChange('modernDiagnosis', text)}
        style={styles.input}
      />
      <FloatingInputApp
        placeholder="Modern System"
        value={formData.modernSystem}
        onChangeText={text => handleInputChange('modernSystem', text)}
        style={styles.input}
      />

      {/* Followup Date */}
      <FloatingDatePickerApp
        value={formData.followupDate}
        onChangeDate={newDate => handleInputChange('followupDate', newDate)}
        placeholder="Next Followup Date"
        dateFormat="MM/DD/YYYY"
        style={styles.input}
      />

      {/* Ayush Policy */}
      <View style={styles.toggleContainer}>
        <Text bold size={16} style={styles.toggleLabel}>
          Ayush Policy
        </Text>
        <Switch
          trackColor={{false: '#ccc', true: '#0a7d3e'}}
          thumbColor="#fff"
          ios_backgroundColor="#ccc"
          onValueChange={() => setAyushPolicy(!ayushPolicy)}
          value={ayushPolicy}
        />
      </View>

      <FloatingInputApp
        placeholder="Policy Remark"
        value={formData.policyRemark}
        onChangeText={text => handleInputChange('policyRemark', text)}
        style={styles.input}
      />

      {/* Advice Therapy */}
      <View style={styles.toggleContainer}>
        <Text bold size={16} style={styles.toggleLabel}>
          Advice Therapy
        </Text>
        <Switch
          trackColor={{false: '#ccc', true: '#0a7d3e'}}
          thumbColor="#fff"
          ios_backgroundColor="#ccc"
          onValueChange={() => setAdviceTherapy(!adviceTherapy)}
          value={adviceTherapy}
        />
      </View>

      {adviceTherapy && (
        <>
          <Autocomplete
            placeholder="Search therapy"
            onSelectItem={handleSelectTherapy}
            endpoint="/city/search"
          />

          {/* Selected Therapies */}
          <View style={styles.selectedTherapiesContainer}>
            {selectedTherapies.map(therapy => (
              <View key={therapy.id} style={styles.therapyTag}>
                <View style={styles.therapyIconContainer}>
                  <Text style={styles.therapyInitials}>
                    {getInitials(therapy.name)}
                  </Text>
                </View>
                <Text style={styles.therapyTagText}>{therapy.name}</Text>

                {/* Days Input */}
                <View style={styles.daysContainer}>
                  <Text style={styles.daysLabel}>Days:</Text>
                  <TextInput
                    style={styles.daysInput}
                    value={therapy.days}
                    onChangeText={text =>
                      handleTherapyDaysChange(therapy.id, text)
                    }
                    keyboardType="numeric"
                    maxLength={3}
                  />
                </View>

                <TouchableOpacity
                  onPress={() => handleDeleteTherapy(therapy.id)}
                  style={styles.deleteTherapyButton}>
                  <Feather name="trash-2" size={16} color="#ff5252" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </>
      )}

      {/* Save Button */}
      <ButtonLinear
        title="Save Prescription"
        onPress={handleSave}
        white
        style={styles.saveButton}
      />
    </Content>
  );

  return (
    <SafeAreaView style={styles.container}>
      {!isEditMode ? (
        <>
          {/* Header */}
          <View style={styles.header}>
            <Text bold size={18} style={styles.headerTitle}>
              Mr. Dr. Sadaanand
            </Text>
          </View>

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
          {renderViewMode()}
        </>
      ) : (
        <View style={{flex: 1}}>
          <View style={styles.editHeader}>
            <Text bold size={18} style={styles.editHeaderTitle}>
              Add Prescription
            </Text>
          </View>
          {renderEditMode()}
        </View>
      )}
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    marginRight: 8,
  },
  headerTitle: {
    color: '#000',
  },
  editHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    alignItems: 'center',
  },
  editHeaderTitle: {
    color: '#000',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 20,
  },
  activeTab: {
    backgroundColor: '#0a7d3e',
  },
  tabText: {
    color: '#333',
    fontSize: 14,
  },
  activeTabText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  content: {
    padding: 16,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    color: '#000',
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 12,
  },
  prescriptionFiles: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  prescriptionFile: {
    width: '48%',
    aspectRatio: 1,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#eee',
    borderStyle: 'dashed',
  },
  prescriptionImage: {
    width: '100%',
    height: '100%',
  },
  diagnosisContent: {
    gap: 8,
  },
  diagnosisText: {
    color: '#333',
    lineHeight: 20,
    marginBottom: 4,
  },
  followupContent: {
    paddingVertical: 4,
  },
  followupDate: {
    color: '#333',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  detailLabel: {
    color: '#333',
  },
  detailValue: {
    color: '#333',
  },
  adviceNote: {
    color: '#555',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 12,
  },
  viewModeTherapyList: {
    marginTop: 8,
  },
  viewModeTherapyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  viewModeTherapyName: {
    color: '#333',
    fontWeight: '500',
  },
  viewModeTherapyDays: {
    color: '#0a7d3e',
    fontWeight: '600',
  },
  addEditButton: {
    backgroundColor: '#e8f5ee',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 30,
  },
  addEditButtonText: {
    color: '#0a7d3e',
    fontSize: 16,
    fontWeight: '600',
  },
  // Edit Mode Styles
  editContent: {
    padding: 16,
    backgroundColor: 'white',
  },
  editTitle: {
    marginBottom: 20,
    textAlign: 'center',
  },
  uploadContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  uploadText: {
    color: '#888',
    marginTop: 8,
  },
  editSectionTitle: {
    marginBottom: 12,
    marginTop: 8,
  },
  input: {
    marginBottom: 12,
  },
  dateInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  calendarButton: {
    padding: 12,
    marginTop: 12,
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 12,
  },
  toggleLabel: {
    fontWeight: '500',
  },
  addRemarkButton: {
    marginBottom: 16,
  },
  addRemarkText: {
    color: '#888',
    fontSize: 14,
  },
  saveButton: {
    marginTop: 20,
    marginBottom: 30,
    backgroundColor: '#0a7d3e',
  },
  selectedTherapiesContainer: {
    marginVertical: 12,
  },
  therapyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.White,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: Colors.Gray,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  therapyIconContainer: {
    backgroundColor: '#e8f5ee',
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  therapyInitials: {
    color: '#0a7d3e',
    fontSize: 14,
    fontWeight: 'bold',
  },
  therapyTagText: {
    color: '#333',
    fontSize: 15,
    flex: 1,
    fontWeight: '500',
  },
  daysContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
    backgroundColor: '#eef8f2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  daysLabel: {
    color: '#0a7d3e',
    fontSize: 12,
    marginRight: 4,
  },
  daysInput: {
    backgroundColor: 'white',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
    width: 40,
    height: 28,
    textAlign: 'center',
    padding: 0,
    color: '#0a7d3e',
    fontWeight: 'bold',
  },
  deleteTherapyButton: {
    padding: 8,
    backgroundColor: '#fff0f0',
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
