'use client';

import React from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import Layout from '@components/Layout/Layout';
import Text from '@components/Text';
import scale from '@utils/scale';
import Theme from '@style/Theme';
import Colors from '@configs/Colors';
import FloatingInputApp from '@components/FloatingInputApp';

// Package type options
const PACKAGE_TYPE_OPTIONS = [
  {id: 'Strip', name: 'Strip'},
  {id: 'Bottle', name: 'Bottle'},
  {id: 'Jar', name: 'Jar'},
  {id: 'Pack', name: 'Pack'},
  {id: 'Box', name: 'Box'},
  {id: 'Pouch', name: 'Pouch'},
];

const UNIT_OPTIONS = [
  {id: 'ml', name: 'ml'},
  {id: 'gm', name: 'gm'},
  {id: 'Nos', name: 'Nos'},
  {id: 'Tab', name: 'Tab'},
  {id: 'Cap', name: 'Cap'},
  {id: 'L', name: 'L'},
  {id: 'mg', name: 'mg'},
];

function MedicinesSection({
  medicines,
  setMedicines,
  deletedMedicineIds,
  setDeletedMedicineIds,
  medicineTypes,
  isEdit,
  inputRefs,
  onAddMedicine,
  onOpenNewMedicineModal,
}) {
  const [medicineSearchText, setMedicineSearchText] = React.useState('');
  const [expandedCompositionId, setExpandedCompositionId] =
    React.useState(null);

  const calculateQty = (dose, days) => {
    const totalDaily =
      (Number(dose.morning) || 0) +
      (Number(dose.noon) || 0) +
      (Number(dose.evening) || 0) +
      (Number(dose.night) || 0);
    return (totalDaily * (Number(days) || 0)).toString();
  };

  const updateMedicine = (id, field, value) => {
    setMedicines(prev =>
      prev.map(med => {
        if (med.id !== id) return med;

        const updatedMed = {...med};

        if (field.includes('.')) {
          const [parent, child] = field.split('.');
          updatedMed[parent] = {
            ...updatedMed[parent],
            [child]: value,
          };
        } else {
          updatedMed[field] = value;
        }

        // Auto-calculate Qty if dose or days change
        if (field === 'days' || field.startsWith('dose')) {
          updatedMed.qty = calculateQty(updatedMed.dose, updatedMed.days);
        }

        return updatedMed;
      }),
    );
  };

  const updateCompositionItem = (
    medicineId,
    compositionItemId,
    field,
    value,
  ) => {
    setMedicines(prev =>
      prev.map(med => {
        if (med.id !== medicineId) return med;

        const updatedMed = {...med};
        if (!updatedMed.compositionItems) {
          updatedMed.compositionItems = [];
        }

        updatedMed.compositionItems = updatedMed.compositionItems.map(item =>
          item.id === compositionItemId ? {...item, [field]: value} : item,
        );
        // console.log('Updated Composition Items:', updatedMed.compositionItems);
        return updatedMed;
      }),
    );
  };

  const removeCompositionItem = (medicineId, compositionItemId) => {
    setMedicines(prev =>
      prev.map(med => {
        if (med.id !== medicineId) return med;

        const updatedMed = {...med};
        updatedMed.compositionItems = (
          updatedMed.compositionItems || []
        ).filter(item => item.id !== compositionItemId);

        return updatedMed;
      }),
    );
  };

  const addCompositionItem = medicineId => {
    setMedicines(prev =>
      prev.map(med => {
        if (med.id !== medicineId) return med;

        const updatedMed = {...med};
        if (!updatedMed.compositionItems) {
          updatedMed.compositionItems = [];
        }

        updatedMed.compositionItems.push({
          id: Date.now() + Math.random(),
          medicine_id: null,
          name: '',
          medicine_type_id: null,
          medicine_type_name: '',
          company_id: null,
          company_name: '',
          unit: '',
          qty: '',
          package_type: '',
          ratio: '',
        });

        return updatedMed;
      }),
    );
  };

  const clearComposition = medicineId => {
    updateMedicine(medicineId, 'isComposition', false);
    setMedicines(prev =>
      prev.map(med =>
        med.id === medicineId ? {...med, compositionItems: []} : med,
      ),
    );
  };

  const toggleComposition = medicineId => {
    setExpandedCompositionId(
      expandedCompositionId === medicineId ? null : medicineId,
    );
  };

  // Enable composition mode by converting the main medicine into the first composition item
  const enableCompositionFromMainMedicine = medicine => {
    if (!medicine) return;

    setMedicines(prev =>
      prev.map(med => {
        if (med.id !== medicine.id) return med;

        const hasItems = (med.compositionItems?.length || 0) > 0;

        // If already composition or items exist, just ensure the flag is set
        if (med.isComposition || hasItems) {
          return {...med, isComposition: true};
        }

        const baseItem = {
          id: Date.now() + Math.random(),
          medicine_id: med.medicine_id || null,
          name: med.name || '',
          medicine_type_id: null,
          medicine_type_name: '',
          company_id: med.company_id || null,
          company_name: med.company_name || '',
          unit: '',
          qty: '',
          package_type: '',
          ratio: '0',
        };

        const compositionName = med.composition_name || med.name || '';

        return {
          ...med,
          isComposition: true,
          composition_name: compositionName,
          name: compositionName,
          compositionItems: [baseItem],
        };
      }),
    );

    setExpandedCompositionId(medicine.id);
  };

  const removeMedicine = id => {
    Alert.alert(
      'Remove Medicine',
      'Are you sure you want to remove this medicine?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            // Track deleted medicine ID if it's an existing medicine (has numeric ID from backend)
            const medicineToDelete = medicines.find(m => m.id === id);
            if (
              medicineToDelete &&
              typeof medicineToDelete.id === 'number' &&
              isEdit
            ) {
              setDeletedMedicineIds(prev => [...prev, medicineToDelete.id]);
            }
            setMedicines(prev => prev.filter(m => m.id !== id));
          },
        },
      ],
    );
  };

  return (
    <Layout style={[styles.card, {zIndex: 10000}]}>
      <Text size={20} lineHeight={24} bold marginBottom={16}>
        Medicines
      </Text>

      {/* Search Medicine */}
      <View style={styles.symptomSearchContainer}>
        <View style={styles.symptomSearchWrapper}>
          <Autocomplete
            placeholder="Search Medicine"
            value={medicineSearchText}
            onSelectItem={item => {
              onAddMedicine(item);
              setMedicineSearchText('');
            }}
            onChangeText={setMedicineSearchText}
            endpoint="/setting/medicine"
            allowFreeText={true}
            zIndex={5000}
          />
        </View>
        {/* <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            onAddMedicine(medicineSearchText);
            setMedicineSearchText('');
          }}>
          <Feather name="plus" size={scale(20)} color="#fff" />
        </TouchableOpacity> */}
      </View>

      {/* Medicine List */}
      {medicines.map((medicine, index) => (
        <View key={medicine.id} style={styles.medicineCard}>
          {/* Header: Name + Composition Button + Delete */}
          <View style={styles.medicineHeader}>
            <View style={styles.medicineHeaderLeft}>
              {medicine.isComposition ? (
                <View>
                  {/* <Text style={styles.compositionNameLabel}>Composition</Text> */}
                  <FloatingInputApp
                    placeholder="Composition Name"
                    value={medicine.composition_name || ''}
                    onChangeText={text => {
                      updateMedicine(medicine.id, 'composition_name', text);
                      updateMedicine(medicine.id, 'name', text);
                    }}
                  />
                </View>
              ) : (
                <>
                  <Text style={styles.medicineName}>{medicine.name}</Text>
                  <View style={styles.companyAutocomplete}>
                    <Autocomplete
                      placeholder="Company"
                      value={medicine.company_name}
                      onSelectItem={item => {
                        updateMedicine(
                          medicine.id,
                          'company_id',
                          item.id || null,
                        );
                        updateMedicine(
                          medicine.id,
                          'company_name',
                          item.name || item,
                        );
                      }}
                      endpoint="/setting/company"
                      allowFreeText={true}
                      // minLength={1}
                      zIndex={9000 - index}
                      marginTop={10}
                    />
                  </View>
                </>
              )}
            </View>

            {/* Composition Button */}
            <TouchableOpacity
              style={styles.compositionButton}
              onPress={() => {
                const hasItems = (medicine.compositionItems?.length || 0) > 0;
                if (!medicine.isComposition && !hasItems) {
                  enableCompositionFromMainMedicine(medicine);
                  return;
                }

                // If already composition (or items present), toggle expansion and ensure flag is set
                if (!medicine.isComposition && hasItems) {
                  updateMedicine(medicine.id, 'isComposition', true);
                }
                toggleComposition(medicine.id);
              }}>
              <Text style={styles.compositionButtonText}>
                {medicine.isComposition
                  ? (medicine.compositionItems?.length || 0) > 0
                    ? 'Edit'
                    : 'Add'
                  : 'Create Composition'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.deleteMedicineButton}
              onPress={() => removeMedicine(medicine.id)}>
              <Feather name="trash-2" size={scale(18)} color="#ef4444" />
            </TouchableOpacity>
          </View>

          {/* Composition Panel */}
          {medicine.isComposition && medicine.compositionItems.length > 0 && (
            <CompositionPanel
              medicine={medicine}
              medicineTypes={medicineTypes}
              onUpdateCompositionItem={updateCompositionItem}
              onRemoveCompositionItem={removeCompositionItem}
              onAddCompositionItem={addCompositionItem}
              onClearComposition={clearComposition}
              openNewMedicineModal={onOpenNewMedicineModal}
              zIndexOffset={9000 - index}
            />
          )}

          {/* Row 1: Dose (M-A-E-N) */}
          <View style={styles.medicineRow}>
            <View style={styles.doseContainer}>
              <Text style={styles.rowLabel}>Dose</Text>
              <View style={styles.doseInputs}>
                {['morning', 'noon', 'evening', 'night'].map((time, i) => (
                  <View key={time} style={styles.doseBlock}>
                    <Text style={styles.doseLabel}>
                      {time === 'noon' ? 'A' : time.charAt(0).toUpperCase()}
                    </Text>
                    <TextInput
                      ref={el =>
                        (inputRefs.current[`${medicine.id}_${time}`] = el)
                      }
                      style={styles.doseInput}
                      value={medicine.dose[time]}
                      onChangeText={text =>
                        updateMedicine(medicine.id, `dose.${time}`, text)
                      }
                      keyboardType="numeric"
                      selectTextOnFocus
                      returnKeyType="next"
                      blurOnSubmit={false}
                      onSubmitEditing={() => {
                        const nextTime = [
                          'morning',
                          'noon',
                          'evening',
                          'night',
                        ][i + 1];
                        const nextKey = nextTime
                          ? `${medicine.id}_${nextTime}`
                          : `${medicine.id}_days`;
                        inputRefs.current[nextKey]?.focus();
                      }}
                    />
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Row 2: Unit, Qty, Days */}
          <View style={styles.medicineRow}>
            <View style={styles.flex1}>
              <Text style={styles.rowLabel}>Unit</Text>
              <TextInput
                ref={el => (inputRefs.current[`${medicine.id}_unit`] = el)}
                style={styles.commonInput}
                value={medicine.unit}
                onChangeText={text => updateMedicine(medicine.id, 'unit', text)}
                selectTextOnFocus
              />
            </View>
            <View style={[styles.flex1, {marginHorizontal: 8}]}>
              <Text style={styles.rowLabel}>Qty</Text>
              <View style={styles.staticInput}>
                <Text>{medicine.qty}</Text>
              </View>
            </View>
            <View style={styles.flex1}>
              <Text style={styles.rowLabel}>Days</Text>
              <TextInput
                ref={el => (inputRefs.current[`${medicine.id}_days`] = el)}
                style={styles.commonInput}
                value={medicine.days}
                onChangeText={text => updateMedicine(medicine.id, 'days', text)}
                keyboardType="numeric"
                selectTextOnFocus
              />
            </View>
          </View>

          {/* Row 3: Timing & Mode */}
          <View style={styles.medicineRow}>
            <View style={[styles.flex1, {marginRight: 8}]}>
              <FloatingDropdownApp
                data={[
                  {id: 'Before Meal', name: 'Before Meal'},
                  {id: 'After Meal', name: 'After Meal'},
                  {id: 'Empty Stomach', name: 'Empty Stomach'},
                ]}
                selectedValue={medicine.timing}
                onValueChange={value =>
                  updateMedicine(medicine.id, 'timing', value)
                }
                placeholder="Timing"
                style={{height: 40}}
                marginTop={scale(10)}
              />
            </View>
            <View style={styles.flex1}>
              <FloatingDropdownApp
                data={[
                  {id: 'Oral', name: 'Oral'},
                  {id: 'Injection', name: 'Injection'},
                  {id: 'External', name: 'External'},
                ]}
                selectedValue={medicine.mode}
                onValueChange={value =>
                  updateMedicine(medicine.id, 'mode', value)
                }
                placeholder="Mode"
                style={{height: 40}}
                marginTop={scale(10)}
              />
            </View>
          </View>

          {/* Row 4: Anupan/Instructions */}
          <View style={styles.medicineRow}>
            <View style={styles.flex1}>
              <Autocomplete
                placeholder="Anupan / Instructions"
                value={medicine.anupan}
                onSelectItem={item =>
                  updateMedicine(medicine.id, 'anupan', item.name)
                }
                onChangeText={text =>
                  updateMedicine(medicine.id, 'anupan', text)
                }
                allowFreeText={true}
                zIndex={1000}
                marginTop={scale(10)}
              />
            </View>
          </View>
        </View>
      ))}
    </Layout>
  );
}

// Composition Panel Subcomponent
function CompositionPanel({
  medicine,
  medicineTypes,
  onUpdateCompositionItem,
  onRemoveCompositionItem,
  onAddCompositionItem,
  onClearComposition,
  openNewMedicineModal,
  zIndexOffset,
}) {
  const compositionItems = medicine.compositionItems || [];

  const handleSelectMedicine = (item, compItem) => {
    // If medicine ID missing => free text → open create medicine modal
    // console.log('Selected Item in Composition:', item);
    if (compItem.medicine_id) return; // Already selected
    if (!item?.id) {
      openNewMedicineModal({
        source: 'composition',
        medicineId: medicine.id,
        compositionItemId: compItem.id,
        prefillName: item?.name || '',
      });
      return;
    }

    // Autofill fields
    onUpdateCompositionItem(medicine.id, compItem.id, 'medicine_id', item.id);
    onUpdateCompositionItem(medicine.id, compItem.id, 'name', item.name);

    if (item.medicine_type_id) {
      onUpdateCompositionItem(
        medicine.id,
        compItem.id,
        'medicine_type_id',
        item.medicine_type_id,
      );
    }

    if (item.company_id) {
      onUpdateCompositionItem(
        medicine.id,
        compItem.id,
        'company_id',
        item.company_id,
      );
      onUpdateCompositionItem(
        medicine.id,
        compItem.id,
        'company_name',
        item.company_name,
      );
    }
  };

  return (
    <View style={styles.compositionPanel}>
      <View style={styles.compositionHeader}>
        <Text style={styles.compositionTitle}>Composition</Text>
        <TouchableOpacity onPress={() => onClearComposition(medicine.id)}>
          <Text style={styles.clearButton}>Clear</Text>
        </TouchableOpacity>
      </View>

      {compositionItems.map((compItem, itemIndex) => (
        <View key={compItem.id} style={styles.compositionItem}>
          {/* Medicine Name */}
          <Autocomplete
            placeholder="Medicine Name"
            value={compItem.name}
            onSelectItem={selected => handleSelectMedicine(selected, compItem)}
            endpoint="/setting/medicine"
            allowFreeText={true}
            minLength={1}
            zIndex={zIndexOffset - itemIndex}
          />

          {/* Type + Ratio */}
          <View style={styles.ratioRow}>
            <View style={[styles.flex1, {marginRight: scale(8)}]}>
              <FloatingDropdownApp
                data={medicineTypes || []}
                selectedValue={compItem.medicine_type_id}
                onValueChange={v =>
                  onUpdateCompositionItem(
                    medicine.id,
                    compItem.id,
                    'medicine_type_id',
                    v,
                  )
                }
                placeholder="Type"
                marginTop={16}
              />
            </View>
            <View style={styles.ratioField}>
              <FloatingInputApp
                placeholder="Ratio %"
                value={compItem.ratio}
                onChangeText={text =>
                  onUpdateCompositionItem(
                    medicine.id,
                    compItem.id,
                    'ratio',
                    text,
                  )
                }
                keyboardType="decimal-pad"
                marginTop={16}
              />
            </View>
          </View>

          {/* Company + Unit */}
          <View style={styles.compositionRow}>
            <View style={[styles.flex1, {marginRight: scale(8)}]}>
              <Autocomplete
                placeholder="Company"
                value={compItem.company_name}
                onSelectItem={selected => {
                  onUpdateCompositionItem(
                    medicine.id,
                    compItem.id,
                    'company_id',
                    selected.id,
                  );
                  onUpdateCompositionItem(
                    medicine.id,
                    compItem.id,
                    'company_name',
                    selected.name || selected,
                  );
                }}
                // onChangeText={text =>
                //   onUpdateCompositionItem(
                //     medicine.id,
                //     compItem.id,
                //     'company_name',
                //     text,
                //   )
                // }
                endpoint="/setting/company"
                allowFreeText={true}
                minLength={1}
                zIndex={zIndexOffset - itemIndex - 100}
              />
            </View>

            <View style={styles.ratioField}>
              <FloatingDropdownApp
                data={[
                  {id: 'ml', name: 'ml'},
                  {id: 'gm', name: 'gm'},
                  {id: 'Nos', name: 'Nos'},
                  {id: 'Tab', name: 'Tab'},
                  {id: 'Cap', name: 'Cap'},
                  {id: 'L', name: 'L'},
                  {id: 'mg', name: 'mg'},
                ]}
                selectedValue={compItem.unit}
                onValueChange={v =>
                  onUpdateCompositionItem(medicine.id, compItem.id, 'unit', v)
                }
                placeholder="Unit"
              />
            </View>
          </View>

          {/* Qty + Package */}
          <View style={styles.compositionRow}>
            <View style={[styles.flex1, {marginRight: scale(8)}]}>
              <FloatingDropdownApp
                data={[
                  {id: 'Strip', name: 'Strip'},
                  {id: 'Bottle', name: 'Bottle'},
                  {id: 'Jar', name: 'Jar'},
                  {id: 'Pack', name: 'Pack'},
                  {id: 'Box', name: 'Box'},
                  {id: 'Pouch', name: 'Pouch'},
                ]}
                selectedValue={compItem.package_type}
                onValueChange={v =>
                  onUpdateCompositionItem(
                    medicine.id,
                    compItem.id,
                    'package_type',
                    v,
                  )
                }
                placeholder="Packing"
              />
            </View>

            <View style={styles.ratioField}>
              <FloatingInputApp
                placeholder="Qty"
                value={compItem.qty}
                onChangeText={text =>
                  onUpdateCompositionItem(medicine.id, compItem.id, 'qty', text)
                }
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Delete Composition Row */}
          <View style={styles.compositionItemFooter}>
            <TouchableOpacity
              style={styles.deleteCompositionButton}
              onPress={() => onRemoveCompositionItem(medicine.id, compItem.id)}>
              <Feather name="trash-2" size={scale(16)} color="#ef4444" />
              <Text style={styles.deleteCompositionText}>Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {/* Add Medicine Button */}
      <TouchableOpacity
        style={styles.addMedicineButton}
        onPress={() => onAddCompositionItem(medicine.id)}>
        <Feather name="plus" size={scale(18)} color={Colors.LogoColor} />
        <Text style={styles.addMedicineButtonText}>Add Medicine</Text>
      </TouchableOpacity>
    </View>
  );
}

export default MedicinesSection;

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
  medicineCard: {
    backgroundColor: '#fff',
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: '#e0e0e0',
    padding: scale(12),
    marginBottom: scale(12),
  },
  medicineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: scale(12),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: scale(8),
    gap: scale(8),
  },
  medicineHeaderLeft: {
    flex: 1,
    marginRight: scale(4),
  },
  companyAutocomplete: {
    marginTop: scale(8),
  },
  medicineName: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: '#333',
  },
  compositionNameLabel: {
    fontSize: scale.font(12),
    color: '#666',
    marginBottom: scale(6),
    fontWeight: '600',
  },
  compositionNameInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: scale(6),
    paddingVertical: scale(8),
    paddingHorizontal: scale(10),
    fontSize: scale.font(14),
    color: '#333',
    backgroundColor: '#fff',
    height: scale(40),
  },
  compositionButton: {
    paddingHorizontal: scale(8),
    paddingVertical: scale(6),
    borderWidth: 1,
    borderColor: Colors.LogoColor,
    borderRadius: scale(6),
    justifyContent: 'center',
    alignItems: 'center',
  },
  compositionButtonText: {
    fontSize: scale.font(11),
    color: Colors.LogoColor,
    fontWeight: '600',
  },
  deleteMedicineButton: {
    padding: scale(4),
  },
  medicineRow: {
    flexDirection: 'row',
    marginBottom: scale(12),
    alignItems: 'flex-end',
  },
  doseContainer: {
    flex: 1,
  },
  doseInputs: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: scale(6),
    overflow: 'hidden',
  },
  doseBlock: {
    flex: 1,
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#ccc',
    paddingVertical: scale(4),
  },
  doseLabel: {
    fontSize: scale.font(10),
    color: '#666',
    marginBottom: scale(2),
  },
  doseInput: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: '#333',
    padding: 0,
    textAlign: 'center',
    width: '100%',
  },
  flex1: {
    flex: 1,
  },
  rowLabel: {
    fontSize: scale.font(12),
    color: '#666',
    marginBottom: scale(4),
  },
  commonInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: scale(6),
    paddingVertical: scale(8),
    paddingHorizontal: scale(8),
    fontSize: scale.font(14),
    color: '#333',
    textAlign: 'center',
    backgroundColor: '#fff',
  },
  staticInput: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: scale(6),
    paddingVertical: scale(8),
    paddingHorizontal: scale(8),
    backgroundColor: '#f9f9f9',
    alignItems: 'center',
    height: scale(38),
  },

  // Composition Styles
  compositionPanel: {
    backgroundColor: Colors.White,
    marginBottom: scale(12),
  },
  compositionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(12),
    paddingBottom: scale(8),
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  compositionTitle: {
    fontSize: scale.font(14),
    fontWeight: '700',
    color: '#333',
  },
  clearButton: {
    fontSize: scale.font(12),
    color: Colors.LogoColor,
    fontWeight: '600',
  },
  compositionItem: {
    backgroundColor: '#fff',
    borderRadius: scale(6),
    padding: scale(12),
    marginBottom: scale(14),
    borderWidth: 1,
    borderColor: '#ddd',
  },
  compositionBlock: {
    marginBottom: scale(8),
  },
  compositionRow: {
    flexDirection: 'row',
    marginBottom: scale(10),
    alignItems: 'flex-end',
  },
  compositionRowSpacing: {
    marginTop: scale(4),
  },
  compositionLabel: {
    fontSize: scale.font(12),
    color: '#666',
    marginBottom: scale(6),
    fontWeight: '500',
  },
  compositionInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: scale(6),
    paddingVertical: scale(8),
    paddingHorizontal: scale(10),
    fontSize: scale.font(13),
    color: '#333',
    backgroundColor: '#fff',
    height: scale(40),
  },
  ratioRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: scale(12),
  },
  ratioField: {
    width: scale(90),
  },
  compositionItemFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: scale(12),
    paddingTop: scale(8),
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  deleteCompositionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    gap: scale(4),
  },
  deleteCompositionText: {
    fontSize: scale.font(11),
    color: '#ef4444',
    fontWeight: '600',
  },
  addMedicineButton: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: Colors.LogoColor,
    borderRadius: scale(6),
    paddingVertical: scale(10),
    paddingHorizontal: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(8),
  },
  addMedicineButtonText: {
    fontSize: scale.font(13),
    color: Colors.LogoColor,
    fontWeight: '600',
  },
});
