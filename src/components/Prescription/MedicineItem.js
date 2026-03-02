'use client';

import {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import {Picker} from '@react-native-picker/picker';
import CheckBox from '@react-native-community/checkbox';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Enable LayoutAnimation for Android
if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const MedicineItem = ({medicine, index, updateMedicine, removeMedicine}) => {
  const [expanded, setExpanded] = useState(false);

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(!expanded);
  };

  // Get icon based on medicine type
  const getMedicineIcon = type => {
    switch (type) {
      case 'tablet':
        return 'pill';
      case 'syrup':
        return 'bottle-tonic';
      case 'capsule':
        return 'capsule';
      case 'injection':
        return 'needle';
      default:
        return 'pill';
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.header}
        onPress={toggleExpand}
        activeOpacity={0.7}>
        <View style={styles.indexAndName}>
          <View
            style={[
              styles.indexContainer,
              {backgroundColor: expanded ? '#0066cc' : '#e6f2ff'},
            ]}>
            <Text
              style={[
                styles.indexText,
                {color: expanded ? '#fff' : '#0066cc'},
              ]}>
              {index}
            </Text>
          </View>
          <View style={styles.nameContainer}>
            <Text style={styles.medicineName}>{medicine.name}</Text>
            <View style={styles.medicineMetaRow}>
              <Icon
                name={getMedicineIcon(medicine.type)}
                size={14}
                color="#666"
                style={styles.metaIcon}
              />
              <Text style={styles.medicineType}>
                {medicine.type.charAt(0).toUpperCase() + medicine.type.slice(1)}
              </Text>

              {medicine.morning ||
              medicine.afternoon ||
              medicine.evening ||
              medicine.night ? (
                <>
                  <View style={styles.metaDot} />
                  <Text style={styles.dosageText}>
                    {medicine.morning || '0'}-{medicine.afternoon || '0'}-
                    {medicine.evening || '0'}-{medicine.night || '0'}
                  </Text>
                </>
              ) : null}

              {medicine.quantity ? (
                <>
                  <View style={styles.metaDot} />
                  <Text style={styles.dosageText}>
                    Qty: {medicine.quantity}
                  </Text>
                </>
              ) : null}
            </View>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => removeMedicine(medicine.id)}
            hitSlop={{top: 10, right: 10, bottom: 10, left: 10}}>
            <Icon name="trash-can-outline" size={20} color="#ff4d4d" />
          </TouchableOpacity>
          <Icon
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={20}
            color="#666"
            style={{marginLeft: 8}}
          />
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.content}>
          <View style={styles.row}>
            <View style={styles.checkboxContainer}>
              <CheckBox
                value={medicine.isLoose}
                onValueChange={value =>
                  updateMedicine(medicine.id, 'isLoose', value)
                }
                tintColors={{true: '#0066cc', false: '#767676'}}
                style={styles.checkbox}
              />
              <Text style={styles.checkboxLabel}>Is Loose</Text>
            </View>

            <View style={styles.typeContainer}>
              <Text style={styles.inputLabel}>Type</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={medicine.type}
                  style={styles.typePicker}
                  onValueChange={value =>
                    updateMedicine(medicine.id, 'type', value)
                  }>
                  <Picker.Item label="Tablet" value="tablet" />
                  <Picker.Item label="Syrup" value="syrup" />
                  <Picker.Item label="Capsule" value="capsule" />
                  <Picker.Item label="Injection" value="injection" />
                </Picker>
              </View>
            </View>

            <View style={styles.quantityContainer}>
              <Text style={styles.inputLabel}>Quantity</Text>
              <View style={styles.counterInput}>
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={() =>
                    updateMedicine(
                      medicine.id,
                      'quantity',
                      Math.max(
                        1,
                        Number.parseInt(medicine.quantity || '0') - 1,
                      ).toString(),
                    )
                  }>
                  <Icon name="minus" size={16} color="#0066cc" />
                </TouchableOpacity>
                <TextInput
                  style={styles.counterTextInput}
                  keyboardType="numeric"
                  value={medicine.quantity}
                  onChangeText={value =>
                    updateMedicine(medicine.id, 'quantity', value)
                  }
                />
                <TouchableOpacity
                  style={styles.counterButton}
                  onPress={() =>
                    updateMedicine(
                      medicine.id,
                      'quantity',
                      (
                        Number.parseInt(medicine.quantity || '0') + 1
                      ).toString(),
                    )
                  }>
                  <Icon name="plus" size={16} color="#0066cc" />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={styles.dosageSection}>
            <Text style={styles.dosageTitle}>Dosage Schedule</Text>
            <View style={styles.dosageGrid}>
              <View style={styles.dosageItem}>
                <Text style={styles.dosageLabel}>Morning</Text>
                <View style={styles.counterInput}>
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() =>
                      updateMedicine(
                        medicine.id,
                        'morning',
                        medicine.morning
                          ? Math.max(
                              0,
                              Number.parseInt(medicine.morning) - 1,
                            ).toString()
                          : '0',
                      )
                    }>
                    <Icon name="minus" size={16} color="#0066cc" />
                  </TouchableOpacity>
                  <TextInput
                    style={styles.counterTextInput}
                    keyboardType="numeric"
                    value={medicine.morning}
                    onChangeText={value =>
                      updateMedicine(medicine.id, 'morning', value)
                    }
                    placeholder="0"
                  />
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() =>
                      updateMedicine(
                        medicine.id,
                        'morning',
                        (
                          Number.parseInt(medicine.morning || '0') + 1
                        ).toString(),
                      )
                    }>
                    <Icon name="plus" size={16} color="#0066cc" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.dosageItem}>
                <Text style={styles.dosageLabel}>Afternoon</Text>
                <View style={styles.counterInput}>
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() =>
                      updateMedicine(
                        medicine.id,
                        'afternoon',
                        medicine.afternoon
                          ? Math.max(
                              0,
                              Number.parseInt(medicine.afternoon) - 1,
                            ).toString()
                          : '0',
                      )
                    }>
                    <Icon name="minus" size={16} color="#0066cc" />
                  </TouchableOpacity>
                  <TextInput
                    style={styles.counterTextInput}
                    keyboardType="numeric"
                    value={medicine.afternoon}
                    onChangeText={value =>
                      updateMedicine(medicine.id, 'afternoon', value)
                    }
                    placeholder="0"
                  />
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() =>
                      updateMedicine(
                        medicine.id,
                        'afternoon',
                        (
                          Number.parseInt(medicine.afternoon || '0') + 1
                        ).toString(),
                      )
                    }>
                    <Icon name="plus" size={16} color="#0066cc" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.dosageItem}>
                <Text style={styles.dosageLabel}>Evening</Text>
                <View style={styles.counterInput}>
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() =>
                      updateMedicine(
                        medicine.id,
                        'evening',
                        medicine.evening
                          ? Math.max(
                              0,
                              Number.parseInt(medicine.evening) - 1,
                            ).toString()
                          : '0',
                      )
                    }>
                    <Icon name="minus" size={16} color="#0066cc" />
                  </TouchableOpacity>
                  <TextInput
                    style={styles.counterTextInput}
                    keyboardType="numeric"
                    value={medicine.evening}
                    onChangeText={value =>
                      updateMedicine(medicine.id, 'evening', value)
                    }
                    placeholder="0"
                  />
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() =>
                      updateMedicine(
                        medicine.id,
                        'evening',
                        (
                          Number.parseInt(medicine.evening || '0') + 1
                        ).toString(),
                      )
                    }>
                    <Icon name="plus" size={16} color="#0066cc" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.dosageItem}>
                <Text style={styles.dosageLabel}>Night</Text>
                <View style={styles.counterInput}>
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() =>
                      updateMedicine(
                        medicine.id,
                        'night',
                        medicine.night
                          ? Math.max(
                              0,
                              Number.parseInt(medicine.night) - 1,
                            ).toString()
                          : '0',
                      )
                    }>
                    <Icon name="minus" size={16} color="#0066cc" />
                  </TouchableOpacity>
                  <TextInput
                    style={styles.counterTextInput}
                    keyboardType="numeric"
                    value={medicine.night}
                    onChangeText={value =>
                      updateMedicine(medicine.id, 'night', value)
                    }
                    placeholder="0"
                  />
                  <TouchableOpacity
                    style={styles.counterButton}
                    onPress={() =>
                      updateMedicine(
                        medicine.id,
                        'night',
                        (Number.parseInt(medicine.night || '0') + 1).toString(),
                      )
                    }>
                    <Icon name="plus" size={16} color="#0066cc" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.instructionsContainer}>
            <Text style={styles.inputLabel}>Instructions</Text>
            <TextInput
              style={styles.instructionsInput}
              value={medicine.instructions}
              onChangeText={value =>
                updateMedicine(medicine.id, 'instructions', value)
              }
              placeholder="e.g., After meals, with water, etc."
              multiline
            />
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e1e5eb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  indexAndName: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  indexContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  indexText: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  nameContainer: {
    flex: 1,
  },
  medicineName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  medicineMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    flexWrap: 'wrap',
  },
  medicineType: {
    fontSize: 12,
    color: '#666',
  },
  metaIcon: {
    marginRight: 4,
  },
  metaDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#999',
    marginHorizontal: 6,
  },
  dosageText: {
    fontSize: 12,
    color: '#666',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  removeButton: {
    padding: 4,
  },
  content: {
    padding: 12,
    backgroundColor: '#f7f9fc',
    borderTopWidth: 1,
    borderTopColor: '#e1e5eb',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    width: '100%',
  },
  checkbox: {
    marginRight: 8,
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#555',
  },
  typeContainer: {
    width: '48%',
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    color: '#555',
    marginBottom: 8,
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    overflow: 'hidden',
  },
  typePicker: {
    height: 40,
  },
  quantityContainer: {
    width: '48%',
    marginBottom: 16,
  },
  counterInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    overflow: 'hidden',
  },
  counterButton: {
    width: 36,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f4f8',
  },
  counterTextInput: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    height: 40,
  },
  dosageSection: {
    marginBottom: 16,
  },
  dosageTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  dosageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  dosageItem: {
    width: '48%',
    marginBottom: 12,
  },
  dosageLabel: {
    fontSize: 14,
    color: '#555',
    marginBottom: 8,
  },
  instructionsContainer: {
    marginBottom: 8,
  },
  instructionsInput: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    fontSize: 14,
    minHeight: 60,
    textAlignVertical: 'top',
  },
});

export default MedicineItem;
