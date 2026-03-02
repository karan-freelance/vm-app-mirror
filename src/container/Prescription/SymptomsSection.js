'use client';

import React from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import FloatingInputApp from '@components/FloatingInputApp';
import Layout from '@components/Layout/Layout';
import Text from '@components/Text';
import Icon from '@components/Icon';
import {RadioButtonGroup} from '@components/RadioButtonGroup';
import scale from '@utils/scale';
import Theme from '@style/Theme';
import Colors from '@configs/Colors';

function SymptomsSection({
  symptoms,
  setSymptoms,
  deletedSymptomIds,
  setDeletedSymptomIds,
  isEdit,
  scrollRef,
}) {
  const [symptomSearchText, setSymptomSearchText] = React.useState('');

  const addSymptom = symptomName => {
    if (!symptomName.name || !symptomName.name.trim()) return;

    const newSymptom = {
      id: Date.now() + Math.random(),
      symptom_name: symptomName.name.trim(),
      duration: '',
      duration_unit: 'Days', // Days, Months, Years
      intensity: '+', // +, ++, +++, ++++
      icd_code: symptomName.icd_code || '',
    };

    setSymptoms(prev => [...prev, newSymptom]);
    setSymptomSearchText('');
  };

  const addEmptySymptomRow = () => {
    const newSymptom = {
      id: Date.now() + Math.random(),
      symptom_name: '',
      duration: '',
      duration_unit: 'Days', // Days, Months, Years
      intensity: '+', // +, ++, +++, ++++
      icd_code: '',
    };

    setSymptoms(prev => [...prev, newSymptom]);
    setSymptomSearchText('');
    setTimeout(() => {
      scrollRef?.current?.scrollToEnd({animated: true});
    }, 150);
  };

  const updateSymptom = (id, field, value) => {
    setSymptoms(prev =>
      prev.map(symptom =>
        symptom.id === id ? {...symptom, [field]: value} : symptom,
      ),
    );
  };

  const removeSymptom = id => {
    Alert.alert(
      'Remove Symptom',
      'Are you sure you want to remove this symptom?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            // Track deleted symptom ID if it's an existing symptom (has numeric ID from backend)
            const symptomToDelete = symptoms.find(s => s.id === id);
            if (
              symptomToDelete &&
              typeof symptomToDelete.id === 'number' &&
              isEdit
            ) {
              setDeletedSymptomIds(prev => [...prev, symptomToDelete.id]);
            }
            setSymptoms(prev => prev.filter(s => s.id !== id));
          },
        },
      ],
    );
  };

  return (
    <Layout style={[styles.card, {zIndex: 10000}]}>
      <Text size={20} lineHeight={24} bold marginBottom={16}>
        Symptoms
      </Text>

      {/* Search and Add Section */}
      {/* <View style={styles.symptomSearchContainer}>
        <View style={styles.symptomSearchWrapper}>
          <Autocomplete
            placeholder="Search Symptoms"
            value={symptomSearchText}
            onSelectItem={item => {
              addSymptom(item);
            }}
            onChangeText={setSymptomSearchText}
            endpoint="/setting/symptoms/search"
            allowFreeText={true}
            zIndex={5000}
          />
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => addSymptom(symptomSearchText)}>
          <Feather name="plus" size={scale(20)} color="#fff" />
        </TouchableOpacity>
      </View> */}

      {/* Symptoms List */}
      {symptoms.map((symptom, index) => (
        <View key={symptom.id} style={styles.symptomCard}>
          {/* Symptom Name */}
          <View style={styles.symptomField}>
            <View style={styles.symptomHeaderRow}>
              <Text style={styles.symptomLabel}>Symptom {index + 1}:</Text>
              <TouchableOpacity
                style={styles.deleteSymptomButton}
                onPress={() => removeSymptom(symptom.id)}>
                <Icon
                  name="trash-2"
                  iconType="Feather"
                  size={scale(16)}
                  color={Colors.Red}
                />
              </TouchableOpacity>
            </View>
            <Autocomplete
              placeholder="Search Symptom"
              value={symptom.symptom_name}
              onSelectItem={item => {
                updateSymptom(symptom.id, 'symptom_name', item.name);
              }}
              onChangeText={text => {
                updateSymptom(symptom.id, 'symptom_name', text);
              }}
              endpoint="/setting/symptoms/search"
              allowFreeText={true}
              zIndex={4000 - index}
            />
          </View>

          {/* Duration and Unit in same row */}
          <View style={styles.symptomField}>
            <Text style={styles.symptomLabel}>Duration:</Text>
            <View style={styles.durationRow}>
              <View style={styles.durationInput}>
                <TextInput
                  style={styles.durationTextInput}
                  value={symptom.duration}
                  onChangeText={text =>
                    updateSymptom(symptom.id, 'duration', text)
                  }
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.durationUnitGroup}>
                <RadioButtonGroup
                  items={[
                    {id: 'Days', name: 'Days'},
                    {id: 'Months', name: 'Months'},
                    {id: 'Years', name: 'Years'},
                  ]}
                  selectedValue={symptom.duration_unit}
                  onSelectionChange={value =>
                    updateSymptom(symptom.id, 'duration_unit', value)
                  }
                  horizontal={true}
                  showRadioIcon={false}
                  buttonStyle={styles.radioButtonStyle}
                  selectedButtonStyle={styles.radioButtonStyle}
                  customHeight={scale(32)}
                  testID="durationUnitRadioGroup"
                  textStyle={{fontSize: scale.font(11)}}
                  selectedTextStyle={{fontSize: scale.font(11)}}
                  style={{flexWrap: 'nowrap'}}
                />
              </View>
            </View>
          </View>

          {/* Intensity */}
          <View style={styles.symptomField}>
            <Text style={styles.symptomLabel}>Intensity:</Text>
            <RadioButtonGroup
              items={[
                {id: 'None', name: 'None'},
                {id: 'Mild', name: 'Mild'},
                {id: 'Moderate', name: 'Moderate'},
                {id: 'Severe', name: 'Severe'},
              ]}
              selectedValue={symptom.intensity}
              onSelectionChange={value =>
                updateSymptom(symptom.id, 'intensity', value)
              }
              horizontal={true}
              buttonStyle={styles.radioButtonStyle}
              selectedButtonStyle={styles.radioButtonStyle}
              showRadioIcon={false}
              customHeight={scale(32)}
              testID="intensityRadioGroup"
              textStyle={{fontSize: scale.font(11)}}
              selectedTextStyle={{fontSize: scale.font(11)}}
            />
          </View>

          {/* ICD Code */}
          {false && (
            <View style={styles.symptomField}>
              <FloatingInputApp
                placeholder="ICD Code"
                value={symptom.icd_code}
                onChangeText={text =>
                  updateSymptom(symptom.id, 'icd_code', text)
                }
                marginTop={scale(8)}
              />
            </View>
          )}
        </View>
      ))}
      <TouchableOpacity style={styles.addSlotBtn} onPress={addEmptySymptomRow}>
        <Feather name="plus-circle" size={20} color={Colors.primary} />
        <Text style={styles.addSlotText}>Add Symptoms</Text>
      </TouchableOpacity>
    </Layout>
  );
}

export default SymptomsSection;

const styles = StyleSheet.create({
  card: {
    ...Theme.defaultcard,
    marginBottom: scale(16),
  },
  symptomSearchContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: scale(16),
    gap: scale(8),
    zIndex: 9999,
  },
  symptomSearchWrapper: {
    flex: 1,
    zIndex: 9999,
  },
  addButton: {
    backgroundColor: Colors.LogoColor,
    width: scale(48),
    height: scale(48),
    borderRadius: scale(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  symptomCard: {
    backgroundColor: '#ffffffff',
    borderRadius: scale(10),
    padding: scale(12),
    marginBottom: scale(10),
    borderWidth: 1,
    borderColor: '#e0e0e0',
    overflow: 'hidden',
    position: 'relative',
  },
  symptomHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(8),
  },
  deleteSymptomButton: {
    ...Theme.smallActionBtn,
    borderColor: Colors.Red,
  },
  symptomField: {
    marginBottom: scale(8),
  },
  symptomLabel: {
    fontSize: scale.font(12),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(4),
    width: scale(100),
  },
  durationRow: {
    flexDirection: 'row',
    gap: scale(6),
    alignItems: 'center',
  },
  durationInput: {
    width: scale(60),
  },
  durationTextInput: {
    borderWidth: 1,
    borderColor: '#969696ff',
    borderRadius: scale(6),
    paddingVertical: scale(4),
    paddingHorizontal: scale(6),
    fontSize: scale.font(13),
    color: '#333',
    backgroundColor: '#fff',
    textAlign: 'center',
    height: scale(32),
  },
  durationUnitGroup: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'nowrap',
  },
  radioButtonStyle: {
    flex: 1,
    minWidth: 0,
    paddingVertical: scale(4),
    paddingHorizontal: scale(4),
    marginHorizontal: scale(1),
    borderRadius: scale(6),
  },
  addSlotBtn: {
    ...Theme.addSlotBtn,
  },
  addSlotText: {
    ...Theme.addSlotText,
  },
});
