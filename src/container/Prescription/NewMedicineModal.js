'use client';

import React from 'react';
import {
  StyleSheet,
  View,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text as RNText,
} from 'react-native';
import FloatingInputApp from '@components/FloatingInputApp';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import scale from '@utils/scale';
import Colors from '@configs/Colors';

function NewMedicineModal({
  visible,
  medicineName,
  medicineTypeId,
  companyId,
  medicineTypes,
  onChangeName,
  onChangeMedicineType,
  onChangeCompany,
  onSave,
  onClose,
  saving,
}) {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{flex: 1}}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, {maxHeight: '80%'}]}>
            <RNText style={styles.modalTitle}>Add New Medicine</RNText>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}>
              <View style={{marginTop: scale(16), paddingBottom: scale(200)}}>
                <FloatingInputApp
                  placeholder="Medicine Name"
                  value={medicineName}
                  onChangeText={onChangeName}
                  marginTop={scale(0)}
                />

                <FloatingDropdownApp
                  placeholder="Select Medicine Type"
                  data={medicineTypes}
                  selectedValue={medicineTypeId}
                  onValueChange={onChangeMedicineType}
                  marginTop={scale(16)}
                />

                <View style={{marginTop: scale(16)}}>
                  <Autocomplete
                    placeholder="Company"
                    value=""
                    onSelectItem={item => {
                      onChangeCompany(item.id || item.name || item);
                    }}
                    endpoint="/setting/company"
                    allowFreeText={true}
                    minLength={1}
                    zIndex={10000}
                  />
                </View>
              </View>
            </ScrollView>

            <View style={[styles.modalButtons, {marginTop: scale(24)}]}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={onClose}>
                <RNText style={styles.cancelButtonText}>Cancel</RNText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.submitButton]}
                onPress={onSave}
                disabled={saving}>
                {saving ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <RNText style={styles.submitButtonText}>Save</RNText>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default NewMedicineModal;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  submitButton: {
    backgroundColor: Colors.LogoColor,
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
