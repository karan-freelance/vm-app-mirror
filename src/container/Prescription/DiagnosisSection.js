'use client';

import React from 'react';
import {StyleSheet, View, TouchableOpacity} from 'react-native';
import {useFormikContext} from 'formik';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import FloatingInputApp from '@components/FloatingInputApp';
import Layout from '@components/Layout/Layout';
import Text from '@components/Text';
import Icon from '@components/Icon';
import scale from '@utils/scale';
import Theme from '@style/Theme';
import Colors from '@configs/Colors';

function DiagnosisSection({
  ayurvedDiagnoses,
  setAyurvedDiagnoses,
  modernDiagnoses,
  setModernDiagnoses,
  modernSystems,
  setModernSystems,
}) {
  const {setFieldValue, values, errors, touched} = useFormikContext();

  const handleAddAyurvedDiagnosis = item => {
    const newDiagnosis = item.name || item;
    if (!ayurvedDiagnoses.includes(newDiagnosis)) {
      const updated = [...ayurvedDiagnoses, newDiagnosis];
      setAyurvedDiagnoses(updated);
      setFieldValue('ayurved_diagnosis_name', updated.join(', '));
    }
  };

  const handleRemoveAyurvedDiagnosis = index => {
    const updated = ayurvedDiagnoses.filter((_, i) => i !== index);
    setAyurvedDiagnoses(updated);
    setFieldValue('ayurved_diagnosis_name', updated.join(', '));
  };

  const handleAddModernDiagnosis = item => {
    const newDiagnosis = item.name || item;
    if (!modernDiagnoses.includes(newDiagnosis)) {
      const updated = [...modernDiagnoses, newDiagnosis];
      setModernDiagnoses(updated);
      setFieldValue('modern_diagnosis_name', updated.join(', '));
    }
  };

  const handleRemoveModernDiagnosis = index => {
    const updated = modernDiagnoses.filter((_, i) => i !== index);
    setModernDiagnoses(updated);
    setFieldValue('modern_diagnosis_name', updated.join(', '));
  };

  const handleAddModernSystem = item => {
    const newSystem = item.name || item;
    if (!modernSystems.includes(newSystem)) {
      const updated = [...modernSystems, newSystem];
      setModernSystems(updated);
      setFieldValue('modern_system_name', updated.join(', '));
    }
  };

  const handleRemoveModernSystem = index => {
    const updated = modernSystems.filter((_, i) => i !== index);
    setModernSystems(updated);
    setFieldValue('modern_system_name', updated.join(', '));
  };

  return (
    <Layout style={[styles.card, {overflow: 'hidden'}]}>
      <Text size={20} lineHeight={24} bold marginBottom={16}>
        Diagnosis Information
      </Text>

      {/* Ayurved Diagnosis */}
      <Autocomplete
        placeholder="Ayurved Diagnosis"
        value=""
        onSelectItem={handleAddAyurvedDiagnosis}
        onChangeText={text => {
          // Clear only, don't update field value
        }}
        endpoint="/setting/diagnosis"
        allowFreeText={true}
        errorMessage={
          touched.ayurved_diagnosis_name && errors.ayurved_diagnosis_name
        }
        marginTop={5}
        zIndex={3000}
        clearInput={true}
      />
      {/* Ayurved Diagnosis Chips */}
      {ayurvedDiagnoses.length > 0 && (
        <View style={styles.chipstyle}>
          {ayurvedDiagnoses.map((diagnosis, index) => (
            <View key={index} style={styles.modernChips}>
              <Text size={14} white>
                {diagnosis}
              </Text>
              <TouchableOpacity
                onPress={() => handleRemoveAyurvedDiagnosis(index)}>
                <Icon iconType="Feather" name="x" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* Modern Diagnosis */}
      <Autocomplete
        placeholder="Modern Diagnosis"
        value=""
        onSelectItem={handleAddModernDiagnosis}
        onChangeText={text => {
          // Clear only, don't update field value
        }}
        endpoint="/setting/modern-diagnosis"
        allowFreeText={true}
        errorMessage={
          touched.modern_diagnosis_name && errors.modern_diagnosis_name
        }
        marginTop={16}
        zIndex={2000}
        clearInput={true}
      />
      {/* Modern Diagnosis Chips */}
      {modernDiagnoses.length > 0 && (
        <View style={styles.chipstyle}>
          {modernDiagnoses.map((diagnosis, index) => (
            <View key={index} style={styles.modernChips}>
              <Text size={14} white>
                {diagnosis}
              </Text>
              <TouchableOpacity
                onPress={() => handleRemoveModernDiagnosis(index)}>
                <Icon iconType="Feather" name="x" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* Modern System */}
      <Autocomplete
        placeholder="Modern System"
        value=""
        onSelectItem={handleAddModernSystem}
        clearInput={true}
        endpoint="/setting/modern-system"
        allowFreeText={true}
        errorMessage={touched.modern_system_name && errors.modern_system_name}
        marginTop={16}
        zIndex={9}
      />
      {/* Modern System Chips */}
      {modernSystems.length > 0 && (
        <View style={styles.chipstyle}>
          {modernSystems.map((system, index) => (
            <View key={index} style={styles.modernChips}>
              <Text size={14} white>
                {system}
              </Text>
              <TouchableOpacity onPress={() => handleRemoveModernSystem(index)}>
                <Icon iconType="Feather" name="x" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      <FloatingInputApp
        placeholder="ICD Code"
        value={values.icd_code}
        onChangeText={value => setFieldValue('icd_code', value)}
        errorMessage={touched.icd_code && errors.icd_code}
        marginTop={16}
      />
    </Layout>
  );
}

export default DiagnosisSection;

const styles = StyleSheet.create({
  card: {
    ...Theme.defaultcard,
    marginBottom: scale(16),
  },
  modernChips: {
    backgroundColor: Colors.LogoColor,
    borderRadius: scale(16),
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  chipstyle: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: scale(8),
    gap: scale(8),
  },
});
