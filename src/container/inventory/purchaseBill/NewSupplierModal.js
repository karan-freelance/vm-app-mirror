'use client';

import React, {useState, useEffect} from 'react';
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
  Switch,
} from 'react-native';
import FloatingInputApp from '@components/FloatingInputApp';
import {RadioButtonGroup} from '@components/RadioButtonGroup';
import CityAutocomplete from '@components/Autocomplete/CityAutocomplete';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import api from '@configs/api';
import scale from '@utils/scale';
import Colors from '@configs/Colors';
import Text from '@components/Text';

function NewSupplierModal({
  visible,
  supplierName,
  companyName,
  contactNo,
  email,
  hasGstBill,
  gstNo,
  gstType,
  address,
  cityId,
  cityName,
  stateId,
  countryId,
  onChangeSupplierName,
  onChangeCompanyName,
  onChangeContactNo,
  onChangeEmail,
  onChangeGstNo,
  onChangeHasGstBill,
  onChangeIsComposite,
  IsComposite,
  onChangeGstType,
  onChangeAddress,
  onChangeCityId,
  onChangeCityName,
  onChangeStateId,
  onChangeCountryId,
  onSave,
  onClose,
  saving,
}) {
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);

  // Fetch countries on mount
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await api.country();
        if (response.status === 200) {
          setCountries(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching countries:', error);
      }
    };
    fetchCountries();
  }, []);

  const fetchStates = async countryId => {
    try {
      const response = await api.state(countryId);
      if (response.status === 200) {
        setStates(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching states:', error);
    }
  };

  const handleCitySelect = async city => {
    setSelectedCity(city);
    onChangeCityId(city.id);
    onChangeCityName(city.name);

    try {
      const locationData = await api.fetchLocationByCity(city.id);
      if (locationData && locationData.data && locationData.data.data) {
        const {state_id, country_id} = locationData.data.data;

        onChangeCountryId(country_id);
        await fetchStates(country_id);

        onChangeStateId(state_id);
      }
    } catch (error) {
      console.error('Error fetching location by city:', error);
    }
  };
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
            <RNText style={styles.modalTitle}>Add New Supplier</RNText>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}>
              <View style={{marginTop: scale(16), paddingBottom: scale(50)}}>
                <FloatingInputApp
                  placeholder="Supplier Name "
                  value={supplierName}
                  onChangeText={onChangeSupplierName}
                  marginTop={scale(0)}
                />
                <FloatingInputApp
                  placeholder="Company Name "
                  value={companyName}
                  onChangeText={onChangeCompanyName}
                  marginTop={scale(16)}
                />

                <FloatingInputApp
                  placeholder="Contact No"
                  value={contactNo}
                  onChangeText={onChangeContactNo}
                  keyboardType="phone-pad"
                  marginTop={scale(16)}
                />

                <FloatingInputApp
                  placeholder="Email"
                  value={email}
                  onChangeText={onChangeEmail}
                  keyboardType="email-address"
                  marginTop={scale(16)}
                />

                <FloatingInputApp
                  placeholder="Address"
                  value={address}
                  onChangeText={onChangeAddress}
                  marginTop={scale(16)}
                />

                <CityAutocomplete
                  title="City"
                  marginTop={6}
                  value={cityName}
                  onSelectCity={handleCitySelect}
                />

                <FloatingDropdownApp
                  placeholder="State"
                  marginTop={10}
                  data={states}
                  selectedValue={stateId}
                  onValueChange={onChangeStateId}
                  // disabled={true}
                />

                <FloatingDropdownApp
                  placeholder="Country"
                  marginTop={16}
                  data={countries}
                  selectedValue={countryId}
                  onValueChange={value => {
                    onChangeCountryId(value);
                    fetchStates(value);
                  }}
                  // disabled={true}
                />

                <View style={[styles.toggleContainer, {marginTop: scale(16)}]}>
                  <Text style={[styles.label, {marginBottom: 0}]}>
                    GST Bill ?
                  </Text>
                  <Switch
                    value={hasGstBill}
                    onValueChange={value => {
                      onChangeHasGstBill(value);
                    }}
                    trackColor={{
                      false: '#D1D5DB',
                      true: Colors.LogoColor,
                    }}
                    thumbColor={'#FFFFFF'}
                  />
                </View>
                {hasGstBill && (
                  <>
                    <View style={styles.toggleContainer}>
                      <Text style={[styles.label, {marginBottom: 0}]}>
                        Is Composite ?
                      </Text>
                      <Switch
                        value={IsComposite}
                        onValueChange={value => {
                          onChangeIsComposite(value);
                        }}
                        trackColor={{
                          false: '#D1D5DB',
                          true: Colors.LogoColor,
                        }}
                        thumbColor={'#FFFFFF'}
                      />
                    </View>

                    <FloatingInputApp
                      placeholder="GST No"
                      value={gstNo}
                      onChangeText={onChangeGstNo}
                      marginTop={scale(16)}
                    />

                    <Text style={[styles.label, {marginTop: scale(16)}]}>
                      GST Type *
                    </Text>
                    <RadioButtonGroup
                      items={[
                        {id: '1', name: 'SGST/CGST', value: '1'},
                        {id: '2', name: 'IGST', value: '2'},
                      ]}
                      selectedValue={gstType}
                      onSelectionChange={onChangeGstType}
                      horizontal={true}
                      showRadioIcon={false}
                    />
                  </>
                )}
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

export default NewSupplierModal;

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
  label: {
    fontSize: scale.font(14),
    color: '#666',
    fontWeight: '600',
    marginBottom: 8,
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
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: scale(8),
    // marginTop: scale(16),
  },
});
