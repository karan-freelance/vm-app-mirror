'use client';

import {
  useEffect,
  useMemo,
  useState,
  useCallback,
  useLayoutEffect,
} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import Container from '@components/Layout/Container';
import FloatingInputApp from '@components/FloatingInputApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Colors from '@configs/Colors';
import Feather from 'react-native-vector-icons/Feather';
import scale from '@utils/scale';
import Text from '@components/Text';
import useCustomBack from '@hooks/useCustomBack';
import Routes from '@configs/Routes';
import {formValidationhandler} from '@utils/validation/formValidationhandler';
import {useLoading} from '@context/LoadingContext';
import {useNavigation, useRoute} from '@react-navigation/native';
import {AlertError, AlertSuccess} from '@configs/alert';
import {getBillPageSetting} from '@services/billService';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import {
  calculateDiscountAmount,
  convertDateFormat,
  currentDate,
  formatDate,
} from '@utils/helper';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import {
  createPatientTherapy,
  getPatientTherapyById,
  updatePatientTherapy,
} from '@services/patientTherapy';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';

const validationSchema = Yup.object().shape({
  patient_name: Yup.string().required('Patient name is required'),
  date: Yup.string().required('Bill date is required'),
});

const AddEditBill = () => {
  const {setLoading} = useLoading();
  const navigation = useNavigation();
  const {params} = useRoute();
  const {Id, editItems = {}, mode = 'add'} = params || {};
  useCustomBack(Routes.BillList);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: `${
        mode === 'add' ? 'Add' : mode === 'edit' ? 'Update' : 'Convert to '
      } Bill`,
    });
  }, [navigation, mode]);

  const [activeTab, setActiveTab] = useState('Therapy');
  const [initialFormValues, setInitialFormValues] = useState({
    patient_name: '',
    patient_id: '',
    date: currentDate(),
    invoice_number: '',
    notes: '',
    status: 1,
    slots: [
      {
        id: 1,
        category: 'Therapy',
        therapies: [],
        sittings: '1',
        rate: '0',
        discount: '',
        tax_gst: '',
        amount: '',
      },
    ],
    amount: '0.00',
    discount_amount: '0.00',
    total_tax: '0',
    final_amount: '0.00',
  });

  const tabs = ['Consulting', 'Medicine', 'Therapy', 'Food'];
  const disabledTabs = ['Consulting', 'Medicine', 'Food'];
  const [taxPercentages, setTaxPercentage] = useState([]);
  const [billnoAuto, setbillnoAuto] = useState(true);

  const fetchPageSettings = async () => {
    try {
      setLoading(true);
      const response = await getBillPageSetting();
      if (response.status === 200) {
        setTaxPercentage(response.data.data.tax_percentage);
        setbillnoAuto(response.data.data.bill_no_auto);
      }
    } catch (error) {
      console.error('Error fetching bill settings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPageSettings();
  }, []);

  const sumTherapyRates = useCallback(slot => {
    const list = Array.isArray(slot?.therapies) ? slot.therapies : [];
    const total = list.reduce((acc, t) => acc + (parseFloat(t.rate) || 0), 0);
    return total;
  }, []);

  const calculateSlotAmount = useCallback(
    slot => {
      const baseRate = sumTherapyRates(slot); // ← SUM of all therapies in slot
      const sittings = Number.parseInt(slot.sittings) || 1;
      const discount = slot.discount || 0; // can be % or flat handled by helper
      const taxGst = Number.parseFloat(slot.tax_gst) || 0;

      const subtotal = baseRate * sittings;
      const discountAmount = calculateDiscountAmount(subtotal, discount);
      const afterDiscount = subtotal - discountAmount;
      const taxAmount = (afterDiscount * taxGst) / 100;
      const total = afterDiscount + taxAmount;

      return {
        amount: total.toFixed(2),
        rate: String(baseRate),
      };
    },
    [sumTherapyRates],
  );

  const calculateTotals = useCallback(
    slots => {
      let subtotal = 0;
      let totalDiscount = 0;
      let totalTax = 0;

      slots.forEach(slot => {
        const baseRate = sumTherapyRates(slot);
        const sittings = Number.parseInt(slot.sittings) || 1;
        const discount = slot.discount || 0;
        const taxGst = Number.parseFloat(slot.tax_gst) || 0;

        const slotSubtotal = baseRate * sittings;
        const discountAmount = calculateDiscountAmount(slotSubtotal, discount);
        const afterDiscount = slotSubtotal - discountAmount;
        const taxAmount = (afterDiscount * taxGst) / 100;

        subtotal += slotSubtotal;
        totalDiscount += discountAmount;
        totalTax += taxAmount;
      });

      const totalAmount = subtotal - totalDiscount + totalTax;

      return {
        amount: subtotal.toFixed(2),
        discount_amount: totalDiscount.toFixed(2),
        total_tax: totalTax.toFixed(2),
        final_amount: totalAmount.toFixed(2),
      };
    },
    [sumTherapyRates],
  );

  const handleSubmitForm = async (values, setFieldError) => {
    try {
      setLoading(true);
      const totals = calculateTotals(values.slots);
      const payload = {
        ...values,
        ...totals,
      };
      for (let i = 0; i < values.slots.length; i++) {
        const s = values.slots[i];
        const {error} = validateDiscount(s.discount, s);
        if (error) {
          AlertError('Validation', `Slot ${i + 1}: ${error}`);
          return; // stop submit
        }
      }
      // console.log('Submitting Payload:', payload);
      if (mode === 'edit' && editItems.invoiceable_id) {
        const response = await updatePatientTherapy(
          editItems.invoiceable_id,
          payload,
        );
        if (response.status === 200) {
          AlertSuccess('Success', 'Bill updated successfully');
        }
      } else if (mode == 'converttobillTherapy') {
        const response = await updatePatientTherapy(editItems.id, payload);
        if (response.status === 200) {
          AlertSuccess('Success', 'Bill updated successfully');
        }
      } else {
        const response = await createPatientTherapy(payload);
        if (response.status === 200) {
          AlertSuccess('Success', 'Bill saved successfully');
        }
      }
      navigation.navigate(Routes.BillList);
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

  const mapApiToSlots = useCallback(
    (groups = []) => {
      return groups.map((g, i) => {
        const therapies = (Array.isArray(g.item) ? g.item : []).map(it => ({
          id: it.therapy_id,
          name: it.therapy_name ?? it.therapy?.name ?? '',
          rate: String(it.therapy?.rate ?? 0),
          tax_percentage: Number(it.therapy?.tax_percentage ?? 0),
        }));

        // base rate (sum of therapy rates)
        const baseRate = therapies.reduce(
          (a, t) => a + (parseFloat(t.rate) || 0),
          0,
        );
        const sittings = String(g.sitting ?? '1'); // ← singular from API
        const discount = String(g.discount ?? '');
        const tax_gst = String(g.tax_percent ?? ''); // ← tax_percent → tax_gst
        // Prefer server-calculated amount if present, else derive
        const amount = String(
          g.net_amount ??
            (() => {
              const subtotal = baseRate * (parseInt(sittings, 10) || 1);
              const d = calculateDiscountAmount(subtotal, discount);
              const after = subtotal - d;
              const tAmt = (after * (parseFloat(tax_gst) || 0)) / 100;
              return (after + tAmt).toFixed(2);
            })(),
        );

        return {
          id: g.id ?? i + 1,
          category: 'Therapy',
          therapies,
          sittings,
          rate: String(baseRate),
          discount,
          tax_gst,
          amount,
        };
      });
    },
    [calculateDiscountAmount],
  );

  useEffect(() => {
    const fetchEditDetails = async () => {
      if (mode === 'edit' && Object.keys(editItems).length > 0) {
        // If you need to use editDetails, you can use it here
        const editResponse = await getPatientTherapyById(
          editItems.invoiceable_id,
        );
        const editDetails = editResponse.data.data || {};
        const slots = mapApiToSlots(editDetails.group || []);
        // console.log('Mapped Slots for Edit:', editDetails.group);
        const totals = calculateTotals(slots);

        setInitialFormValues({
          status: editDetails.status || 1,
          patient_id: editDetails.patient_id || '',
          patient_name: editItems.patient.full_name || '',
          date: editItems.date || currentDate(),
          invoice_number: editItems.invoice_number || '',
          notes: editItems.notes || '',
          slots: slots.length ? slots : initialFormValues.slots,
          amount: totals.amount,
          discount_amount: totals.discount_amount || '0.00',
          total_tax: totals.total_tax || '0.00',
          final_amount: totals.final_amount || '0.00',
        });
      } else if (mode == 'converttobillTherapy') {
        const editResponse = await getPatientTherapyById(editItems.id);
        const editDetails = editResponse.data.data || {};
        const slots = mapApiToSlots(editDetails.group || []);
        const totals = calculateTotals(slots);

        setInitialFormValues({
          status: 1,
          patient_id: editDetails.patient_id || '',
          patient_name: editItems.patient.full_name || '',
          date: convertDateFormat(editItems.date) || currentDate(),
          invoice_number: '',
          notes: '',
          slots: slots.length ? slots : initialFormValues.slots,
          amount: totals.amount,
          discount_amount: totals.discount_amount || '0.00',
          total_tax: totals.total_tax || '0.00',
          final_amount: totals.final_amount || '0.00',
        });
      }
    };
    fetchEditDetails();
  }, [mode, editItems]);

  const validateDiscount = (raw, slot) => {
    const str = String(raw ?? '').trim();
    const baseRate = sumTherapyRates(slot);

    let error = '';

    if (!str) return {value: '', error};

    if (str.endsWith('%')) {
      const p = parseFloat(str.replace('%', '')) || 0;
      if (p < 0) error = 'Discount % should be positive';
      else if (p > 100) error = 'Discount % cannot exceed 100';
      return {value: str, error};
    }

    const amt = parseFloat(str);
    if (Number.isNaN(amt)) return {value: str, error: 'Invalid number'};
    if (amt < 0) error = 'Discount should be positive';
    else if (amt > baseRate)
      error = `Discount Rate (${baseRate}) should not exceed base rate`;

    return {value: str, error};
  };

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#fff'}}>
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        <Container style={styles.container}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets={true}
            contentInsetAdjustmentBehavior="automatic"
            nestedScrollEnabled={true}
            contentContainerStyle={{paddingBottom: 50}}>
            <Formik
              enableReinitialize={true}
              initialValues={initialFormValues}
              validationSchema={validationSchema}
              onSubmit={(values, {setFieldError}) =>
                handleSubmitForm(values, setFieldError)
              }>
              {({
                handleChange,
                handleBlur,
                handleSubmit,
                setFieldValue,
                values,
                errors,
                touched,
              }) => {
                // Helpers for slot state updates
                const syncSlotDerived = updatedSlots => {
                  // Recompute per-slot amount & rate, then totals
                  const next = updatedSlots.map(s => {
                    const {amount, rate} = calculateSlotAmount(s);
                    return {...s, amount, rate};
                  });
                  setFieldValue('slots', next);
                  const totals = calculateTotals(next);
                  Object.keys(totals).forEach(key =>
                    setFieldValue(key, totals[key]),
                  );
                };

                const addSlot = () => {
                  const newSlot = {
                    id: Date.now(),
                    category: activeTab,
                    therapies: [],
                    sittings: '1',
                    rate: '0',
                    discount: '',
                    tax_gst: '',
                    amount: '',
                  };
                  const updated = [...values.slots, newSlot];
                  syncSlotDerived(updated);
                };

                const removeSlot = slotId => {
                  const filtered = values.slots.filter(
                    slot => slot.id !== slotId,
                  );
                  syncSlotDerived(filtered);
                };

                const updateSlotField = (slotId, field, value) => {
                  // const updated = values.slots.map(slot =>
                  //   slot.id === slotId ? {...slot, [field]: value} : slot,
                  // );
                  const updated = values.slots.map(slot => {
                    if (slot.id !== slotId) return slot;

                    if (field === 'discount') {
                      const {value: nextVal, error} = validateDiscount(
                        value,
                        slot,
                      );
                      return {
                        ...slot,
                        discount: nextVal,
                        discount_error: error,
                      };
                    }

                    return {...slot, [field]: value};
                  });
                  syncSlotDerived(updated);
                };

                const addTherapyToSlot = (slotId, therapy) => {
                  const updated = values.slots.map(slot => {
                    if (slot.id !== slotId) return slot;
                    const exists = (slot.therapies || []).some(
                      t => String(t.id) === String(therapy.id),
                    );
                    if (exists) return slot; // avoid duplicates
                    const nextTherapies = [
                      ...(slot.therapies || []),
                      {
                        id: therapy.id,
                        name: therapy.name,
                        rate: therapy.rate,
                        tax_percentage: therapy.tax_percentage,
                      },
                    ];
                    return {...slot, therapies: nextTherapies};
                  });
                  syncSlotDerived(updated);
                };

                const removeTherapyFromSlot = (slotId, therapyId) => {
                  const updated = values.slots.map(slot => {
                    if (slot.id !== slotId) return slot;
                    const nextTherapies = (slot.therapies || []).filter(
                      t => String(t.id) !== String(therapyId),
                    );
                    return {...slot, therapies: nextTherapies};
                  });
                  syncSlotDerived(updated);
                };

                return (
                  <>
                    {/* Category Tabs */}
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.tabScrollContainer}
                      style={styles.tabScrollView}>
                      <View style={styles.tabContainer}>
                        {tabs.map(tab => {
                          const isDisabled = disabledTabs.includes(tab);
                          return (
                            <TouchableOpacity
                              key={tab}
                              style={[
                                styles.tab,
                                activeTab === tab && styles.activeTab,
                                isDisabled && styles.disabledTab,
                              ]}
                              onPress={() => !isDisabled && setActiveTab(tab)}
                              disabled={isDisabled}>
                              <Text
                                style={[
                                  styles.tabText,
                                  activeTab === tab && styles.activeTabText,
                                  isDisabled && styles.disabledTabText,
                                ]}>
                                {tab}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </ScrollView>

                    {/* Patient Info */}
                    <Autocomplete
                      placeholder="Patient Name"
                      searchKey="full_name"
                      value={values.patient_name}
                      onSelectItem={patient => {
                        setFieldValue('patient_name', patient.full_name);
                        setFieldValue('patient_id', patient.id);
                      }}
                      zIndex={2000}
                      endpoint="/patient/search"
                      clearInput={true}
                      errorMessage={touched.patient_name && errors.patient_name}
                    />

                    <View style={[styles.row, {marginBottom: scale(16)}]}>
                      <View style={styles.flex}>
                        <FloatingDatePickerApp
                          value={values.date}
                          onChangeDate={newDate =>
                            setFieldValue('date', newDate)
                          }
                          placeholder="Bill Date"
                          errorMessage={touched.date && errors.date}
                          marginTop={16}
                        />
                      </View>
                      {!billnoAuto && (
                        <View style={styles.flex}>
                          <FloatingInputApp
                            placeholder="Bill Number"
                            value={values.invoice_number}
                            onChangeText={handleChange('invoice_number')}
                            onBlur={handleBlur('invoice_number')}
                            marginTop={16}
                          />
                        </View>
                      )}
                    </View>

                    {/* Slots */}
                    {values.slots.map((slot, index) => (
                      <View key={slot.id} style={styles.slotContainer}>
                        <View style={styles.slotHeader}>
                          <Text style={styles.slotTitle}>Slot {index + 1}</Text>
                          {values.slots.length > 1 && (
                            <TouchableOpacity
                              onPress={() => removeSlot(slot.id)}
                              style={styles.removeSlotButton}>
                              <Feather
                                name="trash-2"
                                size={16}
                                color="#ff5252"
                              />
                            </TouchableOpacity>
                          )}
                        </View>

                        {/* Multi‑therapy selector (chips) */}
                        <Autocomplete
                          placeholder="Add Therapy"
                          searchKey="name"
                          onSelectItem={therapy =>
                            addTherapyToSlot(slot.id, therapy)
                          }
                          zIndex={2000}
                          endpoint="/setting/therapy"
                          value=""
                          clearInput={true}
                        />

                        {/* Chips */}
                        <View style={styles.chipWrap}>
                          {(slot.therapies || []).map(t => (
                            <View key={t.id} style={styles.chip}>
                              <Text style={styles.chipText}>
                                {t.name} · ₹{t.rate}
                              </Text>
                              <TouchableOpacity
                                onPress={() =>
                                  removeTherapyFromSlot(slot.id, t.id)
                                }
                                style={styles.chipClose}>
                                <Feather
                                  name="x"
                                  size={scale.font(14)}
                                  color="#fff"
                                />
                              </TouchableOpacity>
                            </View>
                          ))}
                        </View>

                        <View style={styles.row}>
                          <View style={styles.flex}>
                            <FloatingInputApp
                              placeholder="Sittings"
                              value={slot.sittings}
                              onChangeText={value =>
                                updateSlotField(slot.id, 'sittings', value)
                              }
                              keyboardType="numeric"
                            />
                          </View>
                        </View>

                        <View style={styles.row}>
                          <View style={styles.flex}>
                            <FloatingInputApp
                              placeholder="Rate"
                              value={String(sumTherapyRates(slot))}
                              editable={false}
                              style={styles.disabledInput}
                            />
                          </View>
                          <View style={styles.flex}>
                            <FloatingInputApp
                              placeholder="Discount"
                              value={slot.discount}
                              onChangeText={value =>
                                updateSlotField(slot.id, 'discount', value)
                              }
                              keyboardType="numeric"
                              errorMessage={slot.discount_error}
                            />
                          </View>
                        </View>

                        <View style={styles.row}>
                          <View style={styles.flex}>
                            <FloatingDropdownApp
                              placeholder="GST"
                              data={taxPercentages}
                              selectedValue={slot.tax_gst}
                              onValueChange={value =>
                                updateSlotField(slot.id, 'tax_gst', value)
                              }
                              errorMessage={touched.tax_gst && errors.tax_gst}
                            />
                          </View>
                          <View style={styles.flex}>
                            <FloatingInputApp
                              placeholder="Amount"
                              value={slot.amount}
                              editable={false}
                              style={styles.disabledInput}
                            />
                          </View>
                        </View>
                      </View>
                    ))}

                    {/* Add Slot Button */}
                    <TouchableOpacity
                      style={styles.addSlotButton}
                      onPress={addSlot}>
                      <Feather name="plus" size={20} color={Colors.LogoColor} />
                      <Text style={styles.addSlotText}>Add Slot</Text>
                    </TouchableOpacity>

                    {/* Totals */}
                    <View style={styles.totalsContainer}>
                      <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Subtotal:</Text>
                        <Text style={styles.totalValue}>₹ {values.amount}</Text>
                      </View>
                      <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Discount:</Text>
                        <Text style={styles.totalValue}>
                          ₹ {values.discount_amount}
                        </Text>
                      </View>
                      <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Tax:</Text>
                        <Text style={styles.totalValue}>
                          ₹ {values.total_tax}
                        </Text>
                      </View>
                      <View style={[styles.totalRow, styles.grandTotalRow]}>
                        <Text style={styles.grandTotalLabel}>
                          Total Amount:
                        </Text>
                        <Text style={styles.grandTotalValue}>
                          ₹ {values.final_amount}
                        </Text>
                      </View>
                    </View>

                    {/* Notes */}
                    <FloatingInputApp
                      placeholder="Notes (Optional)"
                      value={values.notes}
                      onChangeText={handleChange('notes')}
                      onBlur={handleBlur('notes')}
                      multiline
                      numberOfLines={3}
                      marginTop={scale(16)}
                    />

                    {/* Save Button */}
                    <ButtonLinear
                      title={mode === 'edit' ? 'Update Bill' : 'Save Bill'}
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
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddEditBill;

const styles = StyleSheet.create({
  container: {padding: scale(16)},
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: scale(12),
    marginTop: scale(16),
  },
  flex: {flex: 1},
  tabScrollView: {marginTop: scale(5), marginBottom: scale(16)},
  tabScrollContainer: {paddingHorizontal: scale(5)},
  tabContainer: {flexDirection: 'row', gap: scale(8)},
  tab: {
    paddingVertical: scale(8),
    paddingHorizontal: scale(16),
    borderRadius: scale(20),
    backgroundColor: Colors.GrayWhite,
    borderWidth: 1,
    borderColor: Colors.GrayWhite,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: scale(80),
  },
  activeTab: {
    backgroundColor: Colors.LogoColor,
    borderColor: Colors.LogoColor,
    shadowColor: Colors.LogoColor,
    shadowOffset: {width: 0, height: scale(2)},
    shadowOpacity: 0.2,
    shadowRadius: scale(4),
    elevation: 3,
  },
  disabledTab: {
    backgroundColor: '#f5f5f5',
    borderColor: '#e0e0e0',
    opacity: 0.6,
  },
  tabText: {
    fontSize: scale.font(13),
    color: Colors.LogoColor,
    fontWeight: '500',
  },
  activeTabText: {color: Colors.White, fontWeight: '600'},
  disabledTabText: {color: '#9e9e9e', fontWeight: '400'},
  slotContainer: {
    backgroundColor: Colors.White,
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: scale(16),
    borderLeftWidth: scale(4),
    borderLeftColor: Colors.LogoColor,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: scale(2)},
    shadowOpacity: 0.1,
    shadowRadius: scale(4),
    elevation: 2,
  },
  slotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(16),
  },
  slotTitle: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: Colors.LogoColor,
  },
  removeSlotButton: {
    padding: scale(8),
    backgroundColor: '#fff0f0',
    borderRadius: scale(20),
    width: scale(36),
    height: scale(36),
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
    alignItems: 'center',
    marginTop: scale(8),
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary || Colors.LogoColor,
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
  chipClose: {marginLeft: 6, padding: 2},
  addSlotButton: {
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
  totalsContainer: {
    backgroundColor: Colors.White,
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: scale(20),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: scale(2)},
    shadowOpacity: 0.1,
    shadowRadius: scale(4),
    elevation: 2,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: scale(8),
  },
  grandTotalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.GrayWhite,
    marginTop: scale(8),
    paddingTop: scale(12),
  },
  totalLabel: {fontSize: scale.font(14), color: Colors.Gray},
  totalValue: {
    fontSize: scale.font(14),
    fontWeight: '500',
    color: Colors.Black,
  },
  grandTotalLabel: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: Colors.LogoColor,
  },
  grandTotalValue: {
    fontSize: scale.font(18),
    fontWeight: 'bold',
    color: Colors.LogoColor,
  },
  disabledInput: {backgroundColor: Colors.GrayWhite, color: Colors.Gray},
  saveButton: {marginTop: scale(20), marginBottom: scale(40)},
});
