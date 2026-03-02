'use client';

import React from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
  Modal,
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
import Icon from '@components/Icon';
import MedicineSelectModal from '@components/Autocomplete/MedicineSelectModal';
import DoseTimeField from '@components/FormFields/DoseTimeField';
import DaysQtyField from '@components/FormFields/DaysQtyField';

// ---- Dynamic Options Helpers ----
const getUnitOptions = (medicineTypes, medicineTypeId) => {
  if (!medicineTypeId) return []; // Or default options if needed
  const type = medicineTypes?.find(t => t.id === medicineTypeId);
  if (!type || !type.selling_types) return [];

  // Extract sell_unit_name arrays from selling_types
  const allUnits = type.selling_types.flatMap(st => st.sell_unit_name || []);
  // Unique values
  const uniqueUnits = [...new Set(allUnits)];
  return uniqueUnits.map(u => ({id: u, name: u}));
};

const getPackingOptions = (medicineTypes, medicineTypeId) => {
  if (!medicineTypeId) return [];
  const type = medicineTypes?.find(t => t.id === medicineTypeId);
  if (!type || !type.package_types) return [];

  // Extract unit_data from package_types
  // unit_data: [{id, label, ...}]
  const allPacking = type.package_types.flatMap(pt => pt.unit_data || []);

  // Map to {id, name} for dropdown (using label as name)
  const uniquePacking = new Map();
  allPacking.forEach(p => {
    if (p.id) uniquePacking.set(p.id, {id: p.id, name: p.label || p.name});
  });
  return Array.from(uniquePacking.values());
};

const ANUPAN_SLOTS = [
  {key: 'morning', label: 'Morning'},
  {key: 'noon', label: 'Noon'},
  {key: 'evening', label: 'Evening'},
  {key: 'night', label: 'Night'},
];

const createEmptyAnupanSlots = () => ({
  morning: [],
  noon: [],
  evening: [],
  night: [],
});

const MedicinesSection = ({
  medicines,
  setMedicines,
  deletedMedicineIds,
  setDeletedMedicineIds,
  medicineTypes,
  anupanOptions = [],
  isEdit,
  inputRefs,
  onAddMedicine, // (now only used by composition/modal; OK to keep)
  onOpenNewMedicineModal,
  scrollRef,
  medicineErrors = {},
}) => {
  const [expandedCompositionId, setExpandedCompositionId] =
    React.useState(null);

  // ---- Dose+Time single-box picker (two versions: modal or dropdown) ----
  const [timePickerState, setTimePickerState] = React.useState({
    visible: false,
    medicineId: null,
    doseType: null,
    options: [],
    selected: '',
  });

  const [anupanModal, setAnupanModal] = React.useState({
    visible: false,
    medicineId: null,
    slotKey: null,
    selectedNames: [],
  });

  const openTimePicker = (medicineId, {doseType, options, selected}) => {
    setTimePickerState({
      visible: true,
      medicineId,
      doseType,
      options: options || [],
      selected: selected || '',
    });
  };

  const closeTimePicker = () => {
    setTimePickerState(prev => ({...prev, visible: false}));
  };

  const selectTimeFromPicker = value => {
    if (!timePickerState.medicineId || !timePickerState.doseType) {
      closeTimePicker();
      return;
    }
    updateMedicine(
      timePickerState.medicineId,
      `doseTime.${timePickerState.doseType}_time`,
      value,
    );
    closeTimePicker();
  };

  const calculateQty = (dose, days) => {
    const totalDaily =
      (Number(dose.morning) || 0) +
      (Number(dose.noon) || 0) +
      (Number(dose.evening) || 0) +
      (Number(dose.night) || 0);
    return (totalDaily * (Number(days) || 0)).toString();
  };

  // ==== NEW: Add blank medicine row (button upar mate) ====
  const addEmptyMedicineRow = () => {
    setMedicines(prev => {
      // Get days from first medicine if exists
      const firstMedicine = prev[0];
      const daysFromFirst = firstMedicine?.days || '1';

      const newMed = {
        id: Date.now() + Math.random(),
        medicine_id: null,
        name: '',
        composition_name: '',
        medicine_type_id: '',
        package_type: '',
        dose: {morning: '', noon: '', evening: '', night: ''},
        doseTime: {
          morning_time: '6',
          noon_time: '12',
          evening_time: '18',
          night_time: '21',
        },
        doseTiming: {
          morning_timing: 'Before Meal',
          noon_timing: 'Before Meal',
          evening_timing: 'Before Meal',
          night_timing: 'Before Meal',
        },
        days: daysFromFirst,
        qty: '',
        unit: 'Nos',
        mode: 'Oral',
        anupanSlots: createEmptyAnupanSlots(),
        anupan: '',
        instructions: '',
        company_id: null,
        company_name: null,
        isComposition: false,
        compositionItems: [],
      };
      newMed.qty = calculateQty(newMed.dose, newMed.days);

      return [...prev, newMed];
    });
    setTimeout(() => {
      scrollRef?.current?.scrollToEnd({animated: true});
    }, 150);
  };

  const updateMedicine = (id, field, value) => {
    setMedicines(prev => {
      // Find the index of the medicine being updated
      const currentIndex = prev.findIndex(med => med.id === id);
      const isFirstMedicine = currentIndex === 0;

      return prev.map((med, index) => {
        // Update the current medicine
        if (med.id === id) {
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

          if (field === 'days' || field.startsWith('dose')) {
            updatedMed.qty = calculateQty(updatedMed.dose, updatedMed.days);
          }

          return updatedMed;
        }

        // Auto-fill days from first medicine to all other medicines
        if (isFirstMedicine && field === 'days' && index > 0) {
          const updatedMed = {...med, days: value};
          updatedMed.qty = calculateQty(updatedMed.dose, value);
          return updatedMed;
        }

        return med;
      });
    });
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

  const enableCompositionFromMainMedicine = medicine => {
    if (!medicine) return;

    setMedicines(prev =>
      prev.map(med => {
        if (med.id !== medicine.id) return med;

        const hasItems = (med.compositionItems?.length || 0) > 0;

        if (med.isComposition || hasItems) {
          return {...med, isComposition: true};
        }

        const baseItem = {
          id: Date.now() + Math.random(),
          medicine_id: med.medicine_id || null,
          name: med.name || '',
          medicine_type_id: med.medicine_type_id || null,
          medicine_type_name: '',
          company_id: med.company_id || null,
          company_name: med.company_name || '',
          unit: medicine.unit || '',
          qty: medicine.qty || '',
          package_type: medicine.package_type || '',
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

  // ==== NEW: select medicine inside card autocomplete ====
  const handleSelectMedicineForRow = (rowId, selectedItem, medicine) => {
    if (medicine?.medicine_id) {
      if (selectedItem.id === null && selectedItem.name === medicine.name) {
        return;
      }
      if (selectedItem.id === medicine.medicine_id) {
        return;
      }
    }
    // console.log('handleSelectMedicineForRow', selectedItem, medicine, rowId);
    if (selectedItem.is_composition) {
      setMedicines(prev =>
        prev.map(med => {
          if (med.id !== rowId) return med;

          const compositionName =
            selectedItem.name || med.composition_name || med.name || '';

          // selectedItem.medicines mathी composition rows बनाववु
          const compositionItems = Array.isArray(selectedItem.medicines)
            ? selectedItem.medicines.map(comp => {
                const innerMed = comp.medicine || {};
                const innerCompany = comp.company || {};

                return {
                  id: Date.now() + Math.random(),
                  medicine_id: comp.medicine_id || innerMed.id || null,
                  name: innerMed.name || '',
                  medicine_type_id:
                    comp.medicine_type_id || innerMed?.medicine_type_id || null,
                  medicine_type_name: '',

                  company_id: comp.company_id || innerCompany?.id || null,
                  company_name: innerCompany?.name || '',

                  unit: comp.unit || '',
                  qty: comp.quantity || '',
                  package_type: comp.package_type || '',
                  ratio: comp.ratio || '0',
                };
              })
            : [];

          return {
            ...med,
            isComposition: true,
            composition_name: compositionName,
            name: compositionName, // main line પર pan same देखाडवु
            compositionItems,
          };
        }),
      );

      return;
    }
    onAddMedicine(selectedItem, rowId);

    /*if (!selectedItem) return;
    if (medicine.medicine_id) return;

    const id = selectedItem.id || null;
    const name = selectedItem.name || '';
    if (!id) {
      onAddMedicine(selectedItem, rowId);
    }
    if (id) {
      const exists = medicines.some(
        m => m.id !== rowId && m.medicine_id === id,
      );
      if (exists) {
        Alert.alert(
          'Medicine Already Added',
          `${name} is already added to this prescription.`,
        );
        return;
      }
    }
    // console.log('Selected medicine for row:', selectedItem);

    // set medicine_id & name
    updateMedicine(rowId, 'medicine_id', id);
    updateMedicine(rowId, 'name', name);
    updateMedicine(
      rowId,
      'medicine_type_id',
      selectedItem.medicine_type_id || null,
    );

    // auto-company from first company (if present)
    if (selectedItem.companies && selectedItem.companies.length > 0) {
      const c = selectedItem.companies[0];
      updateMedicine(rowId, 'company_id', c.id || null);
      updateMedicine(rowId, 'company_name', c.name || '');
    }*/
  };
  const DOSE_ORDER = ['morning', 'noon', 'evening', 'night'];
  const applyTimingForward = (medicineId, fromDoseType, value) => {
    const startIndex = DOSE_ORDER.indexOf(fromDoseType);
    if (startIndex < 0) return;

    setMedicines(prev =>
      prev.map(med => {
        if (med.id !== medicineId) return med;

        const nextDoseTiming = {...(med.doseTiming || {})};

        for (let i = startIndex; i < DOSE_ORDER.length; i++) {
          const t = DOSE_ORDER[i];
          nextDoseTiming[`${t}_timing`] = value;
        }

        return {
          ...med,
          doseTiming: nextDoseTiming,
        };
      }),
    );
  };

  const applyAnupanForward = (medicineId, fromSlotKey, anupanValue) => {
    const startIndex = DOSE_ORDER.indexOf(fromSlotKey);
    if (startIndex < 0) return;

    setMedicines(prev =>
      prev.map(med => {
        if (med.id !== medicineId) return med;

        const slots = ensureAnupanSlots(med.anupanSlots);

        // Copy anupan forward to all remaining slots
        for (let i = startIndex; i < DOSE_ORDER.length; i++) {
          const slotKey = DOSE_ORDER[i];
          slots[slotKey] = anupanValue ? [{name: anupanValue}] : [];
        }

        return {
          ...med,
          anupanSlots: slots,
          anupan: collectAllAnupanNames(slots),
        };
      }),
    );
  };

  const ensureAnupanSlots = slots => ({
    ...createEmptyAnupanSlots(),
    ...(slots || {}),
  });

  const collectAllAnupanNames = slots => {
    const names = [];
    ANUPAN_SLOTS.forEach(({key}) => {
      (slots?.[key] || []).forEach(item => {
        const name =
          typeof item === 'string'
            ? item
            : item?.name || item?.anupan || item?.label || '';
        if (name && !names.includes(name)) {
          names.push(name);
        }
      });
    });
    return names.join(', ');
  };

  const addAnupanToSlot = (medicineId, slotKey, item) => {
    if (!slotKey || !item) return;
    const rawName =
      item.name ||
      item.anupan ||
      item.label ||
      (typeof item === 'string' ? item : '');
    const name = typeof rawName === 'string' ? rawName.trim() : rawName;
    if (!name) return;

    // Apply anupan forward to current medicine's remaining slots
    applyAnupanForward(medicineId, slotKey, name);

    // Find the index of the medicine being updated
    const currentIndex = medicines.findIndex(med => med.id === medicineId);
    const isFirstMedicine = currentIndex === 0;

    // If it's the first medicine, also copy to other medicines
    if (isFirstMedicine) {
      setMedicines(prev =>
        prev.map((med, index) => {
          if (index === 0 || med.id === medicineId) return med;

          const slots = ensureAnupanSlots(med.anupanSlots);
          slots[slotKey] = [{name}];

          return {
            ...med,
            anupanSlots: slots,
            anupan: collectAllAnupanNames(slots),
          };
        }),
      );
    }
  };

  const removeAnupanFromSlot = (medicineId, slotKey, targetIndex) => {
    setMedicines(prev => {
      // Find the index of the medicine being updated
      const currentIndex = prev.findIndex(med => med.id === medicineId);
      const isFirstMedicine = currentIndex === 0;

      return prev.map((med, index) => {
        // Update the current medicine or auto-clear from first medicine
        if (med.id === medicineId || (isFirstMedicine && index > 0)) {
          const slots = ensureAnupanSlots(med.anupanSlots);
          const current = slots[slotKey] || [];

          slots[slotKey] = current.filter((_, idx) => idx !== targetIndex);

          return {
            ...med,
            anupanSlots: slots,
            anupan: collectAllAnupanNames(slots),
          };
        }

        return med;
      });
    });
  };

  const openAnupanModal = (medicineId, slotKey) => {
    const med = medicines.find(m => m.id === medicineId);
    const slots = ensureAnupanSlots(med?.anupanSlots);
    const preselectedNames = (slots[slotKey] || [])
      .map(item => {
        const raw =
          item?.name ||
          item?.anupan ||
          item?.label ||
          (typeof item === 'string' ? item : '');
        return typeof raw === 'string' ? raw.trim() : raw;
      })
      .filter(Boolean);

    setAnupanModal({
      visible: true,
      medicineId,
      slotKey,
      selectedNames: preselectedNames,
    });
  };

  const closeAnupanModal = () =>
    setAnupanModal(prev => ({
      ...prev,
      visible: false,
      slotKey: null,
      medicineId: null,
      selectedNames: [],
    }));

  const toggleAnupanSelection = name => {
    setAnupanModal(prev => {
      const cleaned = typeof name === 'string' ? name.trim() : name;
      if (!cleaned) return prev;
      const already = prev.selectedNames.includes(cleaned);
      return {
        ...prev,
        selectedNames: already
          ? prev.selectedNames.filter(v => v !== cleaned)
          : [...prev.selectedNames, cleaned],
      };
    });
  };

  const applyAnupanSelection = () => {
    const {medicineId, slotKey, selectedNames} = anupanModal;
    if (!medicineId || !slotKey) {
      closeAnupanModal();
      return;
    }

    const optionNameSet = new Set(
      (anupanOptions || []).map(opt => {
        const raw = opt?.name || opt?.anupan || opt?.label || '';
        return raw.toLowerCase();
      }),
    );

    // Get the final anupan value to apply
    const anupanValue =
      selectedNames && selectedNames.length > 0 ? selectedNames[0] : '';

    // Apply anupan forward to current medicine's remaining slots
    if (anupanValue) {
      applyAnupanForward(medicineId, slotKey, anupanValue);
    }

    // Find the index of the medicine being updated
    const currentIndex = medicines.findIndex(med => med.id === medicineId);
    const isFirstMedicine = currentIndex === 0;

    // If it's the first medicine, also copy to other medicines
    if (isFirstMedicine) {
      setMedicines(prev =>
        prev.map((med, index) => {
          if (index === 0 || med.id === medicineId) return med;

          const slots = ensureAnupanSlots(med.anupanSlots);

          if (anupanValue) {
            slots[slotKey] = [{name: anupanValue}];
          }

          return {
            ...med,
            anupanSlots: slots,
            anupan: collectAllAnupanNames(slots),
          };
        }),
      );
    }

    setAnupanModal({
      visible: false,
      medicineId: null,
      slotKey: null,
      selectedNames: [],
    });
  };

  return (
    <Layout style={[styles.card, {zIndex: 10000}]}>
      <Text size={20} lineHeight={24} bold marginBottom={16}>
        Medicines
      </Text>
      {/* Medicine List */}

      {medicines.map((medicine, index) => (
        <View key={medicine.id} style={styles.medicineCard}>
          {/* Header: Search Medicine + Composition Button + Delete */}
          <View style={styles.medicineHeader}>
            <Text style={styles.MedicineHeaderLabel} bold>
              Medicine {index + 1}{' '}
              {medicine.isComposition ? '(Composition)' : ''}:
            </Text>

            <TouchableOpacity
              style={styles.compositionButton}
              onPress={() => {
                const hasItems = (medicine.compositionItems?.length || 0) > 0;
                if (!medicine.isComposition && !hasItems) {
                  enableCompositionFromMainMedicine(medicine);
                  return;
                }
                if (!medicine.isComposition && hasItems) {
                  updateMedicine(medicine.id, 'isComposition', true);
                  toggleComposition(medicine.id);
                } else {
                  addCompositionItem(medicine.id);
                }
              }}>
              <Icon
                iconType="Feather"
                name="plus"
                size={scale(16)}
                color={Colors.LogoColor}
              />
              <Text style={styles.compositionButtonText}>
                {medicine.isComposition
                  ? 'Add In Composition'
                  : 'Create Composition'}
              </Text>
            </TouchableOpacity>

            {/* Delete Card = "Del" button in design */}
            <TouchableOpacity
              style={styles.deleteMedicineButton}
              onPress={() => removeMedicine(medicine.id)}>
              <Feather name="trash-2" size={scale(16)} color="#ef4444" />
            </TouchableOpacity>
          </View>

          <View style={styles.medicineHeaderLeft}>
            {medicine.isComposition ? (
              <></>
            ) : (
              <>
                {/* NEW: Autocomplete instead of plain Text */}
                <View style={styles.medicineSearchRow}>
                  <View style={styles.medicineSearchWrapper}>
                    <MedicineSelectModal
                      placeholder="Search Medicine"
                      value={medicine.name}
                      onSelectItem={item =>
                        handleSelectMedicineForRow(medicine.id, item, medicine)
                      }
                      allowFreeText={true}
                    />
                  </View>
                </View>
              </>
            )}
          </View>

          {/* Composition Panel */}
          {medicine.isComposition && medicine.compositionItems.length > 0 && (
            <>
              <CompositionPanel
                medicine={medicine}
                medicineIndex={index}
                medicineErrors={medicineErrors}
                medicineTypes={medicineTypes}
                onUpdateCompositionItem={updateCompositionItem}
                onRemoveCompositionItem={removeCompositionItem}
                onAddCompositionItem={addCompositionItem}
                onClearComposition={clearComposition}
                openNewMedicineModal={onOpenNewMedicineModal}
                zIndexOffset={9000 - index}
              />
              <View>
                <FloatingInputApp
                  placeholder="Composition Name"
                  value={medicine.composition_name || ''}
                  onChangeText={text => {
                    updateMedicine(medicine.id, 'composition_name', text);
                    updateMedicine(medicine.id, 'name', text);
                  }}
                  marginBottom={scale(8)}
                />
              </View>
            </>
          )}
          {!medicine.isComposition && (
            <>
              <View style={styles.medicineRow}>
                <View style={[styles.flex1, {marginRight: scale(8)}]}>
                  <FloatingDropdownApp
                    data={medicineTypes || []}
                    selectedValue={medicine.medicine_type_id}
                    onValueChange={v => {
                      const units = getUnitOptions(medicineTypes, v);
                      const packs = getPackingOptions(medicineTypes, v);
                      const selectedType = medicineTypes?.find(t => t.id === v);
                      const modeOfDose = selectedType?.mode_of_dose || 'Oral';

                      setMedicines(prev =>
                        prev.map(med => {
                          if (med.id !== medicine.id) return med;
                          return {
                            ...med,
                            medicine_type_id: v,
                            unit: units.length > 0 ? units[0].id : '',
                            package_type: packs.length > 0 ? packs[0].id : '',
                            mode: modeOfDose,
                          };
                        }),
                      );
                    }}
                    placeholder="Type"
                    marginTop={16}
                  />
                </View>
                <View style={[styles.flex1]}>
                  <Autocomplete
                    placeholder="Company "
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
                    zIndex={8900 - index}
                    marginTop={10}
                  />
                  {medicineErrors[`medicines[${index}].company_name`] ? (
                    <Text style={styles.fieldError} marginTop={4}>
                      {medicineErrors[`medicines[${index}].company_name`]}
                    </Text>
                  ) : null}
                </View>
              </View>
            </>
          )}
          {DOSE_ORDER.map((doseType, i) => {
            const slot = ANUPAN_SLOTS.find(s => s.key === doseType);
            const slotItems = ensureAnupanSlots(medicine.anupanSlots)[doseType];
            const selectedType = medicineTypes?.find(
              t => t.id === medicine.medicine_type_id,
            );
            const doseValueLength =
              parseInt(selectedType?.dose_value_length) || 0;

            return (
              <View key={doseType} style={{marginBottom: scale(12)}}>
                <View style={styles.medicineRow}>
                  <DoseTimeField
                    doseType={doseType}
                    doseValue={medicine.dose[doseType]}
                    timeValue={medicine.doseTime?.[`${doseType}_time`]}
                    maxLength={doseValueLength > 0 ? doseValueLength : 3}
                    onDoseChange={text => {
                      updateMedicine(medicine.id, `dose.${doseType}`, text);

                      // Auto-jump to next dose field when dose_value_length is reached
                      if (
                        doseValueLength > 0 &&
                        text.length >= doseValueLength
                      ) {
                        const currentIndex = DOSE_ORDER.indexOf(doseType);
                        if (
                          currentIndex >= 0 &&
                          currentIndex < DOSE_ORDER.length - 1
                        ) {
                          const nextDoseType = DOSE_ORDER[currentIndex + 1];
                          const nextRef =
                            inputRefs.current[`${medicine.id}_${nextDoseType}`];
                          if (nextRef) {
                            setTimeout(() => {
                              nextRef.focus();
                            }, 100);
                          }
                        }
                      }
                    }}
                    onTimeChange={value =>
                      updateMedicine(
                        medicine.id,
                        `doseTime.${doseType}_time`,
                        value,
                      )
                    }
                    onTimePress={params => openTimePicker(medicine.id, params)}
                    inputRef={el =>
                      (inputRefs.current[`${medicine.id}_${doseType}`] = el)
                    }
                  />

                  <View style={[styles.timingColumn]}>
                    <FloatingDropdownApp
                      data={[
                        {id: 'Before Meal', name: 'Before Meal'},
                        {id: 'After Meal', name: 'After Meal'},
                        {id: 'Empty Stomach', name: 'Empty Stomach'},
                      ]}
                      selectedValue={
                        medicine.doseTiming?.[`${doseType}_timing`] ||
                        'Before Meal'
                      }
                      onValueChange={value =>
                        applyTimingForward(medicine.id, doseType, value)
                      }
                      placeholder="Timing"
                      marginTop={16}
                    />
                  </View>
                </View>

                {/* Inline slot-wise anupan just after this dose row */}
                <View style={styles.anupanRow}>
                  <View style={styles.anupanControls}>
                    <View style={styles.anupanSearchWrapper}>
                      <Autocomplete
                        placeholder={`Add ${slot?.label} Anupan`}
                        value={
                          slotItems?.[0]?.name ||
                          slotItems?.[0]?.anupan ||
                          (typeof slotItems?.[0] === 'string'
                            ? slotItems?.[0]
                            : '') ||
                          ''
                        }
                        data={anupanOptions || []}
                        onSelectItem={item =>
                          addAnupanToSlot(medicine.id, doseType, item)
                        }
                        allowFreeText={true}
                        minLength={1}
                        zIndex={8700 - index - i}
                        marginTop={scale(6)}
                      />
                    </View>
                  </View>
                </View>
              </View>
            );
          })}

          {/* Row 2: Days, Qty, Mode */}
          <View style={styles.medicineRow}>
            <View style={[styles.timingColumn]}>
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
                marginTop={scale(10)}
              />
            </View>
          </View>
          <View style={styles.medicineRow}>
            <DaysQtyField
              daysValue={medicine.days}
              qtyValue={medicine.qty}
              onDaysChange={text => updateMedicine(medicine.id, 'days', text)}
              inputRef={el => (inputRefs.current[`${medicine.id}_days`] = el)}
            />
            <View style={[styles.flex1, {marginRight: scale(8)}]}>
              <FloatingDropdownApp
                ref={el => (inputRefs.current[`${medicine.id}_unit`] = el)}
                data={getUnitOptions(medicineTypes, medicine.medicine_type_id)}
                selectedValue={medicine.unit}
                onValueChange={v => updateMedicine(medicine.id, 'unit', v)}
                placeholder="Unit"
              />
            </View>

            {/* <View style={[styles.flex1]}>
                  <FloatingDropdownApp
                    data={getPackingOptions(
                      medicineTypes,
                      medicine.medicine_type_id,
                    )}
                    selectedValue={medicine.package_type}
                    onValueChange={v =>
                      updateMedicine(medicine.id, 'package_type', v)
                    }
                    placeholder="Packing"
                  />
                </View> */}
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.addSlotBtn} onPress={addEmptyMedicineRow}>
        <Feather name="plus-circle" size={20} color={Colors.primary} />
        <Text style={styles.addSlotText}>Add Medicine</Text>
      </TouchableOpacity>

      <Modal
        visible={timePickerState.visible}
        transparent
        animationType="fade"
        onRequestClose={closeTimePicker}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={closeTimePicker}
          style={styles.timeModalBackdrop}>
          <View style={styles.timeModalCard}>
            <Text style={styles.timeModalTitle}>Select Time</Text>

            <ScrollView style={styles.timeModalList}>
              {(timePickerState.options || []).map(opt => {
                const isSelected =
                  String(opt.id) === String(timePickerState.selected);
                return (
                  <TouchableOpacity
                    key={String(opt.id)}
                    style={[
                      styles.timeModalItem,
                      isSelected && styles.timeModalItemSelected,
                    ]}
                    onPress={() => selectTimeFromPicker(opt.id)}>
                    <Text
                      style={[
                        styles.timeModalItemText,
                        isSelected && styles.timeModalItemTextSelected,
                      ]}>
                      {opt.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TouchableOpacity
              style={styles.timeModalCloseBtn}
              onPress={closeTimePicker}>
              <Text style={styles.timeModalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal
        visible={anupanModal.visible}
        transparent
        animationType="slide"
        onRequestClose={closeAnupanModal}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={closeAnupanModal}
          style={styles.anupanModalOverlay}>
          <TouchableOpacity
            activeOpacity={1}
            onPress={e => e.stopPropagation()}
            style={styles.anupanModalCard}>
            <Text style={styles.anupanModalTitle}>
              {`Select ${
                ANUPAN_SLOTS.find(s => s.key === anupanModal.slotKey)?.label ||
                'Anupan'
              }`}
            </Text>

            <ScrollView style={styles.anupanModalList}>
              {(anupanOptions || []).map((opt, idx) => {
                const optionName = opt?.name || opt?.anupan || opt?.label || '';
                const isSelected =
                  anupanModal.selectedNames.includes(optionName);
                return (
                  <TouchableOpacity
                    key={optionName || `anupan-${idx}`}
                    style={styles.anupanModalItem}
                    onPress={() => toggleAnupanSelection(optionName)}>
                    <View style={styles.anupanModalItemLeft}>
                      <View
                        style={[
                          styles.anupanCheckbox,
                          isSelected && styles.anupanCheckboxSelected,
                        ]}>
                        {isSelected && (
                          <Feather
                            name="check"
                            size={scale(14)}
                            color={Colors.White}
                          />
                        )}
                      </View>
                      <Text style={styles.anupanModalItemText}>
                        {optionName}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}

              {(anupanOptions || []).length === 0 && (
                <Text style={styles.anupanPlaceholder}>No anupan found</Text>
              )}
            </ScrollView>

            <View style={styles.anupanModalActions}>
              <TouchableOpacity
                style={styles.anupanCancelBtn}
                onPress={closeAnupanModal}>
                <Text style={styles.anupanCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.anupanApplyBtn}
                onPress={applyAnupanSelection}>
                <Text style={styles.anupanApplyText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </Layout>
  );
};

// Composition Panel Subcomponent
function CompositionPanel({
  medicine,
  medicineIndex,
  medicineErrors = {},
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
                onValueChange={v => {
                  const units = getUnitOptions(medicineTypes, v);
                  const packs = getPackingOptions(medicineTypes, v);

                  // Update type
                  onUpdateCompositionItem(
                    medicine.id,
                    compItem.id,
                    'medicine_type_id',
                    v,
                  );
                  // Auto-select unit
                  if (units.length > 0) {
                    onUpdateCompositionItem(
                      medicine.id,
                      compItem.id,
                      'unit',
                      units[0].id,
                    );
                  } else {
                    onUpdateCompositionItem(
                      medicine.id,
                      compItem.id,
                      'unit',
                      '',
                    );
                  }
                  // Auto-select packing
                  if (packs.length > 0) {
                    onUpdateCompositionItem(
                      medicine.id,
                      compItem.id,
                      'package_type',
                      packs[0].id,
                    );
                  } else {
                    onUpdateCompositionItem(
                      medicine.id,
                      compItem.id,
                      'package_type',
                      '',
                    );
                  }
                }}
                placeholder="Type"
                marginTop={scale(16)}
              />
            </View>
            <View style={[styles.flex1, {marginRight: scale(8)}]}>
              <Autocomplete
                placeholder="Company *"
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
                endpoint="/setting/company"
                allowFreeText={true}
                minLength={1}
                zIndex={zIndexOffset - itemIndex - 100}
                marginTop={scale(16)}
              />
              {medicineErrors[
                `medicines[${medicineIndex}].composition[${itemIndex}].company_name`
              ] ? (
                <Text style={styles.fieldError} marginTop={4}>
                  {
                    medicineErrors[
                      `medicines[${medicineIndex}].composition[${itemIndex}].company_name`
                    ]
                  }
                </Text>
              ) : null}
            </View>
          </View>

          <View style={styles.compositionRow}>
            <View style={[styles.ratioField, {marginRight: scale(8)}]}>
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
            <View style={[styles.ratioField, {marginRight: scale(8)}]}>
              <FloatingDropdownApp
                data={getUnitOptions(medicineTypes, compItem.medicine_type_id)}
                selectedValue={compItem.unit}
                onValueChange={v =>
                  onUpdateCompositionItem(medicine.id, compItem.id, 'unit', v)
                }
                placeholder="Unit"
              />
            </View>
            <View style={[styles.ratioField, {width: scale(70)}]}>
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

          {/* Qty + Package */}
          <View style={styles.compositionRow}>
            {/* <View style={[styles.flex1, {marginRight: scale(8)}]}>
              <FloatingDropdownApp
                data={getPackingOptions(
                  medicineTypes,
                  compItem.medicine_type_id,
                )}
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
            </View> */}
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
      {/* <TouchableOpacity
        style={styles.addSlotBtn}
        onPress={() => onAddCompositionItem(medicine.id)}>
        <Feather name="plus" size={scale(18)} color={Colors.LogoColor} />
        <Text style={styles.addSlotText}>Add Medicine</Text>
      </TouchableOpacity> */}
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
  MedicineHeaderLabel: {
    fontSize: scale.font(12),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(4),
    width: scale(100),
    flex: 1,
    marginRight: scale(4),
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(8),
    paddingVertical: scale(6),
    borderWidth: 1,
    borderColor: Colors.LogoColor,
    borderRadius: scale(6),
    borderStyle: 'dashed',
  },
  compositionButtonText: {
    marginLeft: scale(8),
    fontSize: scale.font(11),
    color: Colors.LogoColor,
    fontWeight: '600',
  },
  deleteMedicineButton: {
    paddingHorizontal: scale(8),
    paddingVertical: scale(6),
    borderWidth: 1,
    borderColor: Colors.Red,
    borderRadius: scale(6),
    justifyContent: 'center',
    alignItems: 'center',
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
  doseColumn: {
    flex: 0.5,
    marginRight: scale(8),
  },
  daysColumn: {
    flex: 0.8,
    marginRight: scale(8),
  },
  timeColumn: {
    flex: 0.7,
    marginRight: scale(8),
  },
  QtyColumn: {
    flex: 0.8,
    marginRight: scale(8),
  },
  timingColumn: {
    flex: 1.3,
    flexShrink: 1,
  },

  // Time Modal
  timeModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    padding: scale(16),
  },
  timeModalCard: {
    backgroundColor: '#fff',
    borderRadius: scale(12),
    padding: scale(14),
    maxHeight: '70%',
  },
  timeModalTitle: {
    fontSize: scale.font(16),
    fontWeight: '700',
    marginBottom: scale(10),
  },
  timeModalList: {
    marginBottom: scale(12),
  },
  timeModalItem: {
    paddingVertical: scale(10),
    paddingHorizontal: scale(10),
    borderRadius: scale(8),
  },
  timeModalItemSelected: {
    backgroundColor: '#f2f2f2',
  },
  timeModalItemText: {
    fontSize: scale.font(14),
    color: '#111',
  },
  timeModalItemTextSelected: {
    fontWeight: '700',
  },
  timeModalCloseBtn: {
    alignSelf: 'flex-end',
    paddingVertical: scale(8),
    paddingHorizontal: scale(12),
  },
  timeModalCloseText: {
    color: Colors.LogoColor,
    fontWeight: '700',
  },

  // Composition Styles
  compositionPanel: {
    backgroundColor: Colors.White,
    marginBottom: scale(12),
    marginTop: scale(12),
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
  fieldError: {
    fontSize: scale.font(12),
    color: '#ef4444',
    marginTop: scale(4),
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
  addSlotBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.White,
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: scale(20),
    borderWidth: 2,
    borderColor: Colors.LogoColor,
    borderStyle: 'dashed',
  },
  addSlotText: {
    marginLeft: scale(8),
    fontSize: scale.font(16),
    color: Colors.LogoColor,
    fontWeight: '600',
  },
  medicineSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  medicineSearchWrapper: {
    flex: 1,
  },
  anupanSection: {
    marginTop: scale(8),
  },
  anupanTitle: {
    fontSize: scale.font(13),
    fontWeight: '700',
    color: Colors.Black,
    marginBottom: scale(8),
  },
  anupanRow: {
    marginBottom: scale(0),
  },
  anupanSlotLabel: {
    fontSize: scale.font(12),
    fontWeight: '600',
    color: '#555',
    marginBottom: scale(6),
  },
  anupanControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  anupanSearchWrapper: {
    flex: 1,
  },
  anupanListButton: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.White,
  },
  anupanChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(6),
    marginTop: scale(8),
  },
  anupanChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: scale(14),
    paddingHorizontal: scale(10),
    paddingVertical: scale(6),
    gap: scale(6),
  },
  anupanChipText: {
    color: Colors.White,
    fontSize: scale.font(12),
    fontWeight: '600',
  },
  anupanPlaceholder: {
    fontSize: scale.font(12),
    color: '#777',
  },
  anupanModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  anupanModalCard: {
    backgroundColor: Colors.White,
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    padding: scale(16),
    maxHeight: '75%',
  },
  anupanModalTitle: {
    fontSize: scale.font(16),
    fontWeight: '700',
    marginBottom: scale(10),
  },
  anupanModalList: {
    maxHeight: scale(320),
  },
  anupanModalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scale(12),
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  anupanModalItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
  },
  anupanCheckbox: {
    width: scale(20),
    height: scale(20),
    borderRadius: scale(4),
    borderWidth: 1,
    borderColor: '#bbb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  anupanCheckboxSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  anupanModalItemText: {
    fontSize: scale.font(14),
    color: Colors.Black,
  },
  anupanModalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: scale(10),
    marginTop: scale(12),
    paddingBottom: scale(40),
  },
  anupanCancelBtn: {
    paddingVertical: scale(10),
    paddingHorizontal: scale(14),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: '#bbb',
    backgroundColor: Colors.White,
  },
  anupanCancelText: {
    color: '#555',
    fontWeight: '600',
  },
  anupanApplyBtn: {
    paddingVertical: scale(10),
    paddingHorizontal: scale(14),
    borderRadius: scale(8),
    backgroundColor: Colors.primary,
  },
  anupanApplyText: {
    color: Colors.White,
    fontWeight: '700',
  },
});
