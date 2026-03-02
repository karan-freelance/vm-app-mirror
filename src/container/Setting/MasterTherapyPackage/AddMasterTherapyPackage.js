import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import {RichEditor, RichToolbar, actions} from 'react-native-pell-rich-editor';
import Container from '@components/Layout/Container';
import FloatingInputApp from '@components/FloatingInputApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import Colors from '@configs/Colors';
import Feather from 'react-native-vector-icons/Feather';
import scale from '@utils/scale';
import Text from '@components/Text';
import useCustomBack from '@hooks/useCustomBack';
import Routes from '@configs/Routes';
import {
  createTherapyPackage,
  updateTherapyPackage,
} from '@services/masterTherapyPackage';
import {formValidationhandler} from '@utils/validation/formValidationhandler';
import {useLoading} from '@context/LoadingContext';
import {useNavigation, useRoute} from '@react-navigation/native';
import {AlertError, AlertSuccess} from '@configs/alert';
import Theme from '@style/Theme';

const validationSchema = Yup.object().shape({
  name: Yup.string().required('Package name is required'),
  amount: Yup.string().required('Amount is required'),
  // validity_days: Yup.string().required('Validity is required'),
});

const AddMasterTherapyPackage = () => {
  const {setLoading, loading} = useLoading();
  const navigation = useNavigation();
  const {params} = useRoute();
  const {Id, editItems = {}, mode = 'add'} = params || {};

  const richText = useRef();
  useCustomBack(Routes.setting.masterTherapyPackage);
  const [selectedTherapies, setSelectedTherapies] = useState([]);
  const [slots, setSlots] = useState([
    {therapies: [], sittings: '1', remarks: ''},
  ]);
  const [initialFormValues, setInitialFormValues] = useState({
    name: '',
    amount: '',
    validity_days: '',
    share_with_others: false,
    terms_and_condition: '',
    slots: [],
  });
  const handleSubmitForm = async (values, setFieldError) => {
    try {
      const isEdit = mode === 'edit' && Id;
      setLoading(true);
      const formData = new FormData();
      Object.entries(values).forEach(([key, val]) => {
        if (key === 'share_with_others') {
          val = val ? 1 : 0;
        }
        if (val !== undefined && val !== null) {
          formData.append(key, val);
        }
      });
      if (slots?.length > 0) {
        slots.forEach((slot, slotIndex) => {
          if (slot.therapies?.length > 0) {
            formData.append(`slots[${slotIndex}][sittings]`, slot.sittings);
            formData.append(`slots[${slotIndex}][remarks]`, slot.remarks);
            if (slot.id) {
              formData.append(`slots[${slotIndex}][id]`, slot.id);
            }
            slot.therapies.forEach((therapy, therapyIndex) => {
              formData.append(
                `slots[${slotIndex}][therapies][${therapyIndex}][id]`,
                therapy.id,
              );
              if (therapy.item_id) {
                formData.append(
                  `slots[${slotIndex}][therapies][${therapyIndex}][item_id]`,
                  therapy.item_id,
                );
              }
            });
          }
        });
      }
      if (
        isEdit &&
        Array.isArray(deletedTherapyItemIds) &&
        deletedTherapyItemIds.length > 0
      ) {
        formData.append(
          'deletedTherapyItemIds',
          JSON.stringify(deletedTherapyItemIds),
        );
      }
      if (
        isEdit &&
        Array.isArray(deletedSlotIds) &&
        deletedSlotIds.length > 0
      ) {
        formData.append('deletedSlotIds', JSON.stringify(deletedSlotIds));
      }
      const payload = formData;
      if (mode === 'edit' && Id) {
        await updateTherapyPackage(Id, payload);
        AlertSuccess('Success', 'Package updated successfully');
      } else {
        await createTherapyPackage(payload);
        AlertSuccess('Success', 'Package saved successfully');
      }
      navigation.navigate(Routes.setting.masterTherapyPackage);
    } catch (error) {
      // console.error('Error saving Therapy :', error);
      const isHandled = formValidationhandler(error, setFieldError, false);
      if (!isHandled) {
        AlertError('Error', 'Something went wrong ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };
  const [deletedTherapyItemIds, setDeletedTherapyItemIds] = useState([]);
  const [deletedSlotIds, setDeletedSlotIds] = useState([]);
  useEffect(() => {
    if (mode === 'edit' && Object.keys(editItems).length > 0) {
      const transformedSlots = editItems.packageinfo.map(groupItem => ({
        id: groupItem.id,
        sittings: groupItem.sitting?.toString() || '',
        remarks: groupItem.remarks?.toString() || '',
        therapies: Array.isArray(groupItem.items)
          ? groupItem.items.map(it => ({
              item_id: it?.id,
              id: it?.therapy_id,
              name: it?.therapy?.name,
            }))
          : groupItem.items
          ? [
              {
                item_id: groupItem.items?.id,
                id: groupItem.items.therapy_id,
                name: groupItem.items.therapy?.name,
              },
            ]
          : [],
      }));
      setSlots(transformedSlots.length > 0 ? transformedSlots : []);
      setInitialFormValues({
        name: editItems.name || '',
        validity_days: String(editItems.validity_days) || '',
        amount: String(editItems.amount || ''),
        share_with_others: editItems.share_with_others == 1 ? true : false,
        terms_and_condition: editItems.terms_and_condition,
      });
      setTimeout(() => {
        richText.current?.setContentHTML(editItems.terms_and_condition);
      }, 200);
    }
  }, [mode, editItems]);

  const addSlot = useCallback(() => {
    setSlots(prevSlots => [
      ...prevSlots,
      {therapies: [], sittings: '1', remarks: ''},
    ]);
  }, []);

  const removeSlot = useCallback(idx => {
    setSlots(prevSlots => {
      const slotToRemove = prevSlots[idx];
      if (slotToRemove?.id) {
        setDeletedSlotIds(prev => [...new Set([...prev, slotToRemove.id])]);
      }
      return prevSlots.filter((_, i) => i !== idx);
    });
  }, []);

  // Add therapy to slot (improved version)
  const addTherapyToSlot = useCallback((idx, therapy) => {
    setSlots(prevSlots => {
      const newSlots = [...prevSlots];
      const targetSlot = {...newSlots[idx]};

      // Check if therapy already exists
      const therapyExists = targetSlot.therapies.some(t => t.id === therapy.id);

      if (!therapyExists) {
        targetSlot.therapies = [...targetSlot.therapies, {...therapy}];
        newSlots[idx] = targetSlot;
        return newSlots;
      }

      return prevSlots; // Return previous state if no change
    });
  }, []);

  const removeTherapyFromSlot = useCallback((idx, therapyId) => {
    setSlots(prevSlots =>
      prevSlots.map((slot, i) => {
        if (i !== idx) return slot;

        const slotTherapies = slot.therapies || [];

        const removed = slotTherapies.find(t => t.id === therapyId);
        // console.log(`Removing therapy ${therapyId} from slot ${idx}`, removed);
        if (removed?.item_id) {
          setDeletedTherapyItemIds(prev => [
            ...new Set([...prev, removed.item_id]),
          ]);
        }

        return {
          ...slot,
          therapies: slotTherapies.filter(t => t.id !== therapyId),
        };
      }),
    );
  }, []);

  // Update sittings for slot
  const updateSlotSittings = useCallback((slotIdx, val) => {
    setSlots(prevSlots =>
      prevSlots.map((slot, i) =>
        i === slotIdx ? {...slot, sittings: val} : slot,
      ),
    );
  }, []);

  const updateSlotRemarks = useCallback((slotIdx, val) => {
    setSlots(prevSlots =>
      prevSlots.map((slot, i) =>
        i === slotIdx ? {...slot, remarks: val} : slot,
      ),
    );
  }, []);

  const renderSlot = useCallback(
    ({item, index}) => {
      // Calculate z-index: higher for items that appear first
      const slotZIndex = 1000 - index;

      return (
        <View style={[styles.slotCard, {zIndex: slotZIndex}]}>
          <View style={styles.rowBetween}>
            <Text style={styles.slotTitle}>Slot {index + 1}</Text>
            {slots.length > 1 && (
              <TouchableOpacity onPress={() => removeSlot(index)}>
                <Feather name="trash-2" size={18} color="#FF5A5F" />
              </TouchableOpacity>
            )}
          </View>
          <View style={{marginVertical: scale(8)}}>
            <View style={styles.rowBetween}>
              <View style={styles.flex8}>
                <Autocomplete
                  placeholder="Add Therapy"
                  endpoint="/setting/therapy"
                  searchKey="name"
                  onSelectItem={therapy => addTherapyToSlot(index, therapy)}
                  zIndex={slotZIndex}
                  style={styles.chipAutocomplete}
                  clearInput={true}
                />
              </View>
              <View style={styles.flex2}>
                <FloatingInputApp
                  value={item.sittings}
                  onChangeText={val => updateSlotSittings(index, val)}
                  keyboardType="numeric"
                  placeholder="Days"
                />
              </View>
            </View>
            <View style={styles.chipWrap}>
              {item.therapies.map(t => (
                <View key={t.id} style={styles.chip}>
                  <Text style={styles.chipText}>{t.name}</Text>
                  <TouchableOpacity
                    onPress={() => removeTherapyFromSlot(index, t.id)}
                    style={styles.chipClose}>
                    <Feather name="x" size={scale.font(14)} color="#fff" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
            <FloatingInputApp
              value={item.remarks}
              onChangeText={val => updateSlotRemarks(index, val)}
              placeholder="Remarks"
              marginTop={scale(12)}
            />
          </View>
        </View>
      );
    },
    [
      slots.length,
      addTherapyToSlot,
      updateSlotSittings,
      removeTherapyFromSlot,
      updateSlotRemarks,
      removeSlot,
    ],
  );

  return (
    <Container style={styles.container}>
      <ScrollView keyboardShouldPersistTaps="handled">
        <Formik
          enableReinitialize={true}
          initialValues={initialFormValues}
          validationSchema={validationSchema}
          onSubmit={(values, {setFieldError}) => {
            richText.current?.getContentHtml().then(content => {
              values.terms_and_condition = content;
              handleSubmitForm(values, setFieldError);
            });
          }}>
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            setFieldValue,
            values,
            errors,
            touched,
          }) => {
            return (
              <>
                {/* Package Name & Amount */}
                <FloatingInputApp
                  placeholder="Package Name"
                  value={values.name}
                  onChangeText={handleChange('name')}
                  onBlur={handleBlur('name')}
                  marginTop={scale(10)}
                  errorMessage={touched.name && errors.name}
                />
                <View style={styles.row}>
                  <View style={styles.flex}>
                    <FloatingInputApp
                      placeholder="Amount"
                      value={values.amount}
                      onChangeText={handleChange('amount')}
                      onBlur={handleBlur('amount')}
                      keyboardType="numeric"
                      errorMessage={touched.amount && errors.amount}
                    />
                  </View>
                  <View style={styles.flex}>
                    <FloatingInputApp
                      placeholder="Validity In Days"
                      value={values.validity_days}
                      onChangeText={handleChange('validity_days')}
                      onBlur={handleBlur('validity_days')}
                      keyboardType="numeric"
                      errorMessage={
                        touched.validity_days && errors.validity_days
                      }
                    />
                  </View>
                </View>

                {/* Validity & Switch */}
                <View style={styles.row}>
                  <View style={styles.flex}>
                    <Text size={15}>Share with Others</Text>
                  </View>
                  <View style={styles.switchRow}>
                    <Switch
                      value={values.share_with_others}
                      onValueChange={val =>
                        setFieldValue('share_with_others', val)
                      }
                    />
                  </View>
                </View>

                {/* Autocomplete */}
                {/* <Autocomplete
                  marginTop={15}
                  placeholder="Search therapy"
                  onSelectItem={handleSelectTherapy}
                  endpoint="/setting/therapy"
                  clearInput={true}
                /> */}

                {/* Selected Therapies */}
                {/* <View style={styles.selectedTherapiesContainer}>
                  {values.therapies.map(therapy => (
                    <View key={therapy.id} style={styles.therapyTag}>
                      <Text size={15} style={styles.therapyTagText}>
                        {therapy.name}
                      </Text>

                      <View style={styles.daysContainer}>
                        <Text style={styles.daysLabel}>Sittings:</Text>
                        <TextInput
                          style={styles.daysInput}
                          value={therapy.sitting}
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
                </View> */}

                <FlatList
                  data={slots}
                  keyExtractor={(_, i) => String(i)}
                  renderItem={renderSlot}
                  ListFooterComponent={
                    <TouchableOpacity
                      style={styles.addSlotBtn}
                      onPress={addSlot}>
                      <Feather
                        name="plus-circle"
                        size={20}
                        color={Colors.primary}
                      />
                      <Text style={styles.addSlotText}>Add Slot</Text>
                    </TouchableOpacity>
                  }
                  contentContainerStyle={{
                    paddingBottom: 40,
                    marginTop: scale(10),
                  }}
                  keyboardShouldPersistTaps="handled"
                  nestedScrollEnabled={true}
                />

                {/* Terms & Conditions */}
                <Text style={styles.sectionTitle}>Terms & Conditions</Text>

                <RichEditor
                  ref={richText}
                  placeholder="Enter terms here..."
                  style={styles.richEditor}
                  initialHeight={160}
                  initialContentHTML={values.terms_and_condition}
                />
                <RichToolbar
                  editor={richText}
                  actions={[
                    actions.setBold,
                    actions.setItalic,
                    actions.setUnderline,
                    actions.insertBulletsList,
                    actions.insertOrderedList,
                  ]}
                />
                {/* Save Button */}
                <ButtonLinear
                  title="Save"
                  style={styles.saveButton}
                  onPress={handleSubmit}
                  white
                />
              </>
            );
          }}
        </Formik>
      </ScrollView>
    </Container>
  );
};

export default AddMasterTherapyPackage;

const styles = StyleSheet.create({
  container: {
    padding: scale(16),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: scale(12),
    marginTop: scale(16),
  },
  flex: {
    flex: 1,
  },
  switchRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderColor: '#ccc',
    paddingHorizontal: scale(10),
    paddingVertical: scale(0),
    borderRadius: scale(8),
  },
  label: {
    fontSize: scale.font(15),
  },
  sectionTitle: {
    fontSize: scale.font(16),
    fontWeight: 'bold',
    marginTop: scale(15),
    marginBottom: scale(12),
  },
  therapyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: scale(12),
  },
  settingsInput: {
    borderBottomWidth: 1,
    borderColor: '#aaa',
    paddingVertical: scale(4),
    width: scale(60),
    textAlign: 'center',
  },
  richEditor: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: scale(8),
    marginBottom: scale(12),
  },
  selectedTherapiesContainer: {
    marginVertical: scale(12),
  },
  therapyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.White,
    borderRadius: scale(8),
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    marginBottom: scale(8),
    borderLeftWidth: 1,
    borderLeftColor: Colors.Gray,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: scale(1)},
    shadowOpacity: 0.1,
    shadowRadius: scale(2),
    elevation: 2,
  },
  therapyIconContainer: {
    backgroundColor: '#e8f5ee',
    borderRadius: scale(20),
    width: scale(36),
    height: scale(36),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(12),
  },
  therapyInitials: {
    color: '#0a7d3e',
    fontSize: scale.font(14),
    fontWeight: 'bold',
  },
  therapyTagText: {
    color: '#333',
    // fontSize: scale.font(15),
    flex: 1,
    fontWeight: '500',
  },
  daysContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: scale(8),
    backgroundColor: '#eef8f2',
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    borderRadius: scale(4),
  },
  daysLabel: {
    color: '#0a7d3e',
    fontSize: scale.font(12),
    marginRight: scale(4),
  },
  daysInput: {
    backgroundColor: 'white',
    borderRadius: scale(4),
    borderWidth: 1,
    borderColor: '#ddd',
    width: scale(40),
    height: scale(28),
    textAlign: 'center',
    padding: 0,
    color: '#0a7d3e',
    fontWeight: 'bold',
  },
  deleteTherapyButton: {
    padding: scale(8),
    backgroundColor: '#fff0f0',
    borderRadius: scale(20),
    width: scale(36),
    height: scale(36),
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButton: {
    marginTop: scale(40),
  },
  slotCard: {
    ...Theme.therapyformBox,
    marginBottom: scale(16),
    overflow: 'visible',
    position: 'relative',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: scale(0),
    gap: scale(8),
  },
  flex: {flex: 1},
  flex8: {flex: 8},
  flex2: {flex: 2},
  slotTitle: {
    fontWeight: 'bold',
    fontSize: scale.font(16),
    color: Colors.primary,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
    alignItems: 'center',
    marginVertical: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 12,
    marginRight: 7,
    marginBottom: 7,
    minHeight: 28,
  },
  chipText: {
    color: Colors.White,
    fontSize: scale.font(14),
    fontWeight: '500',
    marginRight: 2,
  },
  chipClose: {
    marginLeft: 6,
    padding: 2,
  },
  addSlotBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: scale(10),
    padding: scale(10),
    borderRadius: 10,
    backgroundColor: '#eaf8f2',
    alignSelf: 'center',
  },
  addSlotText: {
    marginLeft: 7,
    color: Colors.Primary,
    fontWeight: 'bold',
    fontSize: scale.font(16),
  },
});
