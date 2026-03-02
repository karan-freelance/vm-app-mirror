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
  Switch,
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
} from '@utils/helper';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import {
  createPatientTherapy,
  getPatientTherapyById,
  updatePatientTherapy,
} from '@services/patientTherapy';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import paymentModes from '@configs/paymentModes';
import api from '@configs/api';
import {getMedicineDetailsByCompany} from '@services/inventoryService';

const validationSchema = Yup.object().shape({
  patient_name: Yup.string().required('Patient name is required'),
  date: Yup.string().required('Bill date is required'),
});

const AddEditBill = () => {
  const {setLoading, loading} = useLoading();
  const navigation = useNavigation();
  const {params} = useRoute();
  const {Id, editItems = {}, mode = 'add', type = 'Therapy'} = params || {};
  useCustomBack(Routes.BillList);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: `${
        mode === 'add' ? 'Add' : mode === 'edit' ? 'Update' : 'Convert to '
      } Bill`,
    });
  }, [navigation, mode]);
  // console.log('type', type);
  const [activeTab, setActiveTab] = useState(type);
  const [initialFormValues, setInitialFormValues] = useState({
    patient_name: '',
    patient_id: '',
    mobile_no: '',
    date: currentDate(),
    invoice_number: '',
    notes: '',
    status: 1,
    slots: [
      {
        id: 1,
        category: type,
        therapies: [],
        sittings: '1',
        rate: '0',
        discount: '',
        tax_gst: '',
        amount: '',
        // Medicine defaults (ignored for Therapy)
        is_loose: false,
        medicine_name: '',
        medicine_id: '',
        medicine_type: '',
        barcode: '',
        type: '',
        company_id: '',
        company_name: '',
        companies: [],
        batch_no: '',
        hsn_code: '',
        mrp: '',
        qty: '1',
        package_size: '',
        package_unit: '',
        package_type: '',
        prescribe_qty: '',
        stock: '',
        expiry: '',
      },
    ],
    amount: '0.00',
    discount_amount: '0.00',
    total_tax: '0',
    final_amount: '0.00',

    // ==== PAYMENT INITIAL VALUES ====
    payments: [
      {
        id: 1,
        mode_id: '1',
        mode_name: 'Cash',
        amount: '',
        ref_no: '',
      },
    ],
    paid_amount: '0.00',
    balance_amount: '0.00',
    // =================================
  });

  const tabs = ['Consulting', 'Medicine', 'Therapy', 'Food'];
  const disabledTabs = ['Consulting', 'Food'];
  const [taxPercentages, setTaxPercentage] = useState([]);
  const [billnoAuto, setbillnoAuto] = useState(true);

  // paymentModes imported from central config
  const [paymentModes] = useState([
    {id: '1', name: 'Cash'},
    {id: '2', name: 'Credit Card'},
    {id: '3', name: 'Debit Card'},
    {id: '4', name: 'UPI'},
    {id: '5', name: 'Net Banking'},
  ]);
  // =============================================

  const [medicineTypes, setMedicineTypes] = useState([]);

  const getMedicineTypeObj = useCallback(
    medTypeRef => {
      if (!medTypeRef) return null;
      const asNumber =
        typeof medTypeRef === 'string' && medTypeRef !== ''
          ? Number(medTypeRef)
          : medTypeRef;
      let mt = null;
      if (!Number.isNaN(asNumber)) {
        mt = medicineTypes.find(t => String(t.id) === String(asNumber));
        if (mt) return mt;
      }
      mt = medicineTypes.find(
        t => (t.name || '').toLowerCase() === String(medTypeRef).toLowerCase(),
      );
      return mt || null;
    },
    [medicineTypes],
  );

  const collectUnitData = useCallback(mt => {
    if (!mt || !Array.isArray(mt.package_types)) return [];
    const all = [];
    mt.package_types.forEach(pt => {
      if (Array.isArray(pt.unit_data)) {
        pt.unit_data.forEach(u => all.push(u));
      }
    });
    return all;
  }, []);

  const getPackTypeOptionsForType = useCallback(
    medTypeRef => {
      const mt = getMedicineTypeObj(medTypeRef);
      const unitData = collectUnitData(mt);
      const options = [];
      const seenLabels = new Set();
      unitData.forEach(u => {
        if (u && u.sub_type && !seenLabels.has(u.label)) {
          seenLabels.add(u.label);
          options.push({id: String(u.id), name: u.label});
        }
      });
      return options;
    },
    [getMedicineTypeObj, collectUnitData],
  );

  const getUnitOptionsForSelection = useCallback(
    (medTypeRef, selectedPackTypeId) => {
      const mt = getMedicineTypeObj(medTypeRef);
      const unitData = collectUnitData(mt);
      if (!selectedPackTypeId) return [];
      const packEntry = unitData.find(
        u => String(u.id) === String(selectedPackTypeId),
      );
      const subTypes = [];
      if (packEntry) {
        if (Array.isArray(packEntry.sub_type)) {
          packEntry.sub_type.forEach(s => subTypes.push(s));
        } else if (packEntry.sub_type) {
          subTypes.push(packEntry.sub_type);
        }
      }
      const options = [];
      const seen = new Set();
      subTypes.forEach(s => {
        if (s && !seen.has(s)) {
          seen.add(s);
          const unitEntry = unitData.find(
            u => !u.sub_type && String(u.label) === String(s),
          );
          const idVal = unitEntry ? String(unitEntry.id) : String(s);
          options.push({id: idVal, name: String(s)});
        }
      });
      return options;
    },
    [getMedicineTypeObj, collectUnitData],
  );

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

  const fetchMedicinePacks = async medicine_company_id => {
    try {
      setLoading(true);
      const response = await getMedicineDetailsByCompany(medicine_company_id);
      if (response.status === 200) {
        return response.data.data || [];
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

  useEffect(() => {
    const fetchMedicineTypes = async () => {
      try {
        const response = await api.get('setting/medicine-type');
        if (response.status === 200) {
          setMedicineTypes(response.data.data || []);
        }
      } catch (error) {
        console.error('Error fetching medicine types:', error);
      }
    };
    fetchMedicineTypes();
  }, []);

  const sumTherapyRates = useCallback(slot => {
    const list = Array.isArray(slot?.therapies) ? slot.therapies : [];
    const total = list.reduce((acc, t) => acc + (parseFloat(t.rate) || 0), 0);
    return total;
  }, []);

  // Subtotal calculator supporting Therapy and Medicine
  const getSlotSubtotal = useCallback(
    slot => {
      if (slot?.category === 'Medicine') {
        const rate = Number.parseFloat(slot.rate) || 0;
        const qty = Number.parseInt(slot.qty) || 0;
        return rate * qty;
      }
      const baseRate = sumTherapyRates(slot);
      const sittings = Number.parseInt(slot.sittings) || 1;
      return baseRate * sittings;
    },
    [sumTherapyRates],
  );

  const calculateSlotAmount = useCallback(
    slot => {
      const isMedicine = slot?.category === 'Medicine';
      const baseRate = isMedicine
        ? Number.parseFloat(slot.rate) || 0
        : sumTherapyRates(slot);
      const discount = slot.discount || 0;
      const taxGst = Number.parseFloat(slot.tax_gst) || 0;

      const subtotal = getSlotSubtotal(slot);
      const discountAmount = calculateDiscountAmount(subtotal, discount);
      const afterDiscount = subtotal - discountAmount;
      const taxAmount = (afterDiscount * taxGst) / 100;
      const total = afterDiscount + taxAmount;

      return {
        amount: total.toFixed(2),
        rate: String(baseRate),
      };
    },
    [sumTherapyRates, getSlotSubtotal],
  );

  const calculateTotals = useCallback(
    slots => {
      let subtotal = 0;
      let totalDiscount = 0;
      let totalTax = 0;

      slots.forEach(slot => {
        const discount = slot.discount || 0;
        const taxGst = Number.parseFloat(slot.tax_gst) || 0;

        const slotSubtotal = getSlotSubtotal(slot);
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
    [getSlotSubtotal],
  );

  const validateDiscount = (raw, slot) => {
    const str = String(raw ?? '').trim();
    const baseSubtotal = getSlotSubtotal(slot);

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
    else if (amt > baseSubtotal)
      error = `Discount (${baseSubtotal}) should not exceed subtotal`;

    return {value: str, error};
  };

  const handleSubmitForm = async (values, setFieldError) => {
    try {
      const totalReceived = (values.payments || []).reduce(
        (sum, p) => sum + (parseFloat(p.amount) || 0),
        0,
      );
      const billTotal = parseFloat(values.final_amount) || 0;

      if (totalReceived > billTotal) {
        AlertError(
          'Validation',
          'Received amount on bill cannot be more than total bill amount.',
        );
        return;
      }
      // ==============================================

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
          return;
        }
      }
      // console.log('Submitting bill payload:', payload);
      if (mode === 'edit' && editItems.invoiceable_id) {
        const response = await updatePatientTherapy(
          editItems.invoiceable_id,
          payload,
        );
        if (response.status === 200) {
          AlertSuccess('Success', 'Bill updated successfully');
        }
      } else if (mode === 'converttobillTherapy') {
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

        const baseRate = therapies.reduce(
          (a, t) => a + (parseFloat(t.rate) || 0),
          0,
        );
        const sittings = String(g.sitting ?? '1');
        const discount = String(g.discount ?? '');
        const tax_gst = String(g.tax_percent ?? '');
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

  const mapApiToPayments = useCallback(
    (paymentsFromApi = [], fallbackAmount = '') => {
      // Koi payment na hoy (old bills etc) → default single Cash row
      if (!Array.isArray(paymentsFromApi) || paymentsFromApi.length === 0) {
        return [
          {
            id: 1,
            mode_id: '1',
            mode_name: 'Cash',
            amount: '',
            ref_no: '',
          },
        ];
      }

      return paymentsFromApi.map(p => {
        const modeId = String(p.mode_of_payment ?? '1'); // e.g. 1 = Cash, 4 = UPI
        const mode = paymentModes.find(m => m.id === modeId);

        // transaction_no / card_no / cheque_no ma ref no hoy sake
        const refNo = p.transaction_no || '';

        return {
          id: p.id,
          mode_id: modeId,
          mode_name: mode ? mode.name : '',
          amount: p.amount ? String(p.amount) : '',
          ref_no: refNo,
        };
      });
    },
    [paymentModes],
  );

  useEffect(() => {
    const fetchEditDetails = async () => {
      if (mode === 'edit' && Object.keys(editItems).length > 0) {
        const editResponse = await getPatientTherapyById(
          editItems.invoiceable_id,
        );
        const editDetails = editResponse.data.data || {};
        const slots = mapApiToSlots(editDetails.group || []);
        const totals = calculateTotals(slots);
        const payments = mapApiToPayments(
          editItems.payments || [],
          totals.final_amount || editItems.net_amount || '0.00',
        );
        const totalReceived = payments.reduce(
          (sum, p) => sum + (parseFloat(p.amount) || 0),
          0,
        );

        const billTotal = parseFloat(
          totals.final_amount || editItems.net_amount || 0,
        );

        const balanceAmount = billTotal - totalReceived;
        setInitialFormValues(prev => ({
          ...prev,
          status: editDetails.status || 1,
          patient_id: editDetails.patient_id || '',
          patient_name: editItems.patient.full_name || '',
          mobile_no: editItems.patient.mobile_no || '',
          date: editItems.date || currentDate(),
          invoice_number: editItems.invoice_number || '',
          notes: editItems.notes || '',
          slots: slots.length ? slots : prev.slots,
          amount: totals.amount,
          discount_amount: totals.discount_amount || '0.00',
          total_tax: totals.total_tax || '0.00',
          final_amount: totals.final_amount || '0.00',
          payments,
          paid_amount: totalReceived.toFixed(2),
          balance_amount: balanceAmount.toFixed(2),
        }));
      } else if (mode === 'converttobillTherapy') {
        const editResponse = await getPatientTherapyById(editItems.id);
        const editDetails = editResponse.data.data || {};
        const slots = mapApiToSlots(editDetails.group || []);
        const totals = calculateTotals(slots);

        setInitialFormValues(prev => ({
          ...prev,
          status: 1,
          patient_id: editDetails.patient_id || '',
          patient_name: editItems.patient.full_name || '',
          mobile_no: editItems.patient.mobile_no || '',
          date: convertDateFormat(editItems.date) || currentDate(),
          invoice_number: '',
          notes: '',
          slots: slots.length ? slots : prev.slots,
          amount: totals.amount,
          discount_amount: totals.discount_amount || '0.00',
          total_tax: totals.total_tax || '0.00',
          final_amount: totals.final_amount || '0.00',
        }));
      }
    };
    fetchEditDetails();
  }, [mode, editItems, calculateTotals, mapApiToSlots]);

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
                // ===== Helpers for slots =====
                const syncSlotDerived = updatedSlots => {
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

                const addSlot = (category = activeTab) => {
                  const cat =
                    typeof category === 'string' ? category : activeTab;
                  const baseSlot = {
                    id: Date.now(),
                    category: cat,
                    rate: '0',
                    discount: '',
                    tax_gst: '',
                    amount: '',
                  };
                  const newSlot =
                    cat === 'Medicine'
                      ? {
                          ...baseSlot,
                          is_loose: false,
                          medicine_name: '',
                          medicine_id: '',
                          medicine_type: '',
                          barcode: '',
                          type: '',
                          company_id: '',
                          company_name: '',
                          companies: [],
                          batch_no: '',
                          hsn_code: '',
                          mrp: '',
                          qty: '1',
                          package_size: '',
                          package_unit: '',
                          package_type: '',
                          prescribe_qty: '',
                          stock: '',
                          expiry: '',
                        }
                      : {
                          ...baseSlot,
                          therapies: [],
                          sittings: '1',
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

                const patchSlotFields = (slotId, payload) => {
                  const updated = values.slots.map(slot =>
                    slot.id === slotId ? {...slot, ...payload} : slot,
                  );
                  syncSlotDerived(updated);
                };

                const handlePackageTypeChange = (
                  slotId,
                  medTypeRef,
                  packTypeId,
                ) => {
                  const unitOptions = getUnitOptionsForSelection(
                    medTypeRef,
                    packTypeId,
                  );
                  patchSlotFields(slotId, {
                    package_type: packTypeId,
                    package_unit: unitOptions[0]?.name || '',
                  });
                };

                const handleMedicineSelect = (
                  slotId,
                  selected,
                  options = {},
                ) => {
                  const slotRef = values.slots.find(s => s.id === slotId) || {};

                  if (selected?.id) {
                    // console.log('Selected medicine:', selected);
                    const medTypeRef =
                      selected.medicine_type_id ||
                      selected.medicine_type ||
                      slotRef.medicine_type ||
                      '';
                    const packOptions = getPackTypeOptionsForType(medTypeRef);
                    const defaultPackType = packOptions[0]?.id || '';
                    const unitOptions = getUnitOptionsForSelection(
                      medTypeRef,
                      defaultPackType,
                    );
                    const defaultUnit = unitOptions[0]?.name || '';

                    // Extract companies array and set first company as default
                    const companies = Array.isArray(selected.companies)
                      ? selected.companies
                      : [];
                    const firstCompany = companies[0] || {};

                    patchSlotFields(slotId, {
                      medicine_id: selected.id,
                      medicine_name: selected.name || '',
                      medicine_type: medTypeRef,
                      package_type: defaultPackType,
                      package_unit: defaultUnit,
                      package_size: options.keepPackageSize
                        ? slotRef.package_size || ''
                        : '',
                      barcode: options.isBarcode
                        ? selected.barcode_no ||
                          selected.barcode ||
                          selected.name ||
                          ''
                        : slotRef.barcode || '',
                      companies: companies,
                      company_id: firstCompany.id || '',
                      company_name: firstCompany.name || '',
                    });
                  } else {
                    if (slotRef.medicine_id) return;
                    AlertError('Error', 'Please Select a medicine');
                  }
                };

                const addTherapyToSlot = (slotId, therapy) => {
                  const updated = values.slots.map(slot => {
                    if (slot.id !== slotId) return slot;
                    const exists = (slot.therapies || []).some(
                      t => String(t.id) === String(therapy.id),
                    );
                    if (exists) return slot;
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

                // ===== PAYMENT HELPERS =====
                const syncPayments = updated => {
                  setFieldValue('payments', updated);
                  const totalReceived = updated.reduce(
                    (sum, p) => sum + (parseFloat(p.amount) || 0),
                    0,
                  );
                  const billTotal = parseFloat(values.final_amount) || 0;
                  const balance = billTotal - totalReceived;

                  setFieldValue('paid_amount', totalReceived.toFixed(2));
                  setFieldValue('balance_amount', balance.toFixed(2));
                };

                const addPaymentRow = () => {
                  const newRow = {
                    id: Date.now(),
                    mode_id: '1',
                    mode_name: 'Cash',
                    amount: '',
                    ref_no: '',
                  };
                  syncPayments([...(values.payments || []), newRow]);
                };

                const removePaymentRow = id => {
                  const filtered = (values.payments || []).filter(
                    p => p.id !== id,
                  );
                  syncPayments(filtered);
                };

                const updatePaymentField = (id, field, value) => {
                  const updated = (values.payments || []).map(p => {
                    if (p.id !== id) return p;
                    if (field === 'mode_id') {
                      const mode = paymentModes.find(m => m.id === value);
                      return {
                        ...p,
                        mode_id: value,
                        mode_name: mode ? mode.name : '',
                      };
                    }
                    return {...p, [field]: value};
                  });
                  syncPayments(updated);
                };

                const isOverPaid =
                  parseFloat(values.paid_amount || '0') >
                  parseFloat(values.final_amount || '0');

                // ===========================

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
                              onPress={() => {
                                if (isDisabled) return;
                                setActiveTab(tab);
                                const hasSlot = (values.slots || []).some(
                                  s => s.category === tab,
                                );
                                if (!hasSlot) {
                                  addSlot(tab);
                                }
                              }}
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
                        if (patient?.id) {
                          setFieldValue('patient_name', patient.full_name);
                          setFieldValue('mobile_no', patient.mobile_no || '');
                          setFieldValue('patient_id', patient.id);
                          // console.log('Selected patient ID:', patient.id);
                        } else {
                          const name =
                            patient?.full_name || patient?.name || patient;
                          if (values.patient_name != name) {
                            setFieldValue('patient_name', name);
                            setFieldValue('patient_id', ''); // walk-in
                            // console.log('Selected walk-in patient:', name);
                          } else {
                            setFieldValue('patient_name', values.patient_name);
                            // console.log('Selected patient name unchanged.');
                          }
                        }
                      }}
                      zIndex={2000}
                      endpoint="/patient/search"
                      clearInput={false}
                      errorMessage={touched.patient_name && errors.patient_name}
                      allowFreeText={true}
                    />

                    <FloatingInputApp
                      placeholder="Mobile Number"
                      value={values.mobile_no}
                      onChangeText={handleChange('mobile_no')}
                      keyboardType="phone-pad"
                      errorMessage={touched.mobile_no && errors.mobile_no}
                      marginTop={scale(16)}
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

                    {/* Slots - show only active tab category */}
                    {values.slots
                      .filter(s => s.category === activeTab)
                      .map((slot, index) => (
                        <View key={slot.id} style={styles.slotContainer}>
                          <View style={styles.slotHeader}>
                            <Text style={[styles.slotTitle, {flex: 1}]}>
                              Slot {index + 1}
                            </Text>
                            {slot.category === 'Medicine' && (
                              <View
                                style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  marginRight: scale(8),
                                }}>
                                <Text style={{marginRight: scale(8)}}>
                                  Is Loose
                                </Text>
                                <Switch
                                  value={!!slot.is_loose}
                                  onValueChange={v =>
                                    updateSlotField(slot.id, 'is_loose', v)
                                  }
                                />
                              </View>
                            )}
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

                          {slot.category === 'Therapy' ? (
                            <>
                              {/* Multi-therapy selector */}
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
                                      updateSlotField(
                                        slot.id,
                                        'sittings',
                                        value,
                                      )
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
                                      updateSlotField(
                                        slot.id,
                                        'discount',
                                        value,
                                      )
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
                                    errorMessage={
                                      touched.tax_gst && errors.tax_gst
                                    }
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
                            </>
                          ) : (
                            <>
                              {/* Medicine fields in two-column layout */}
                              <View style={styles.row}>
                                <View style={styles.flex}>
                                  <Autocomplete
                                    placeholder="By Medicine"
                                    searchKey="name"
                                    value={slot.medicine_name || ''}
                                    onSelectItem={item =>
                                      handleMedicineSelect(slot.id, item)
                                    }
                                    zIndex={2000}
                                    endpoint="/setting/medicine"
                                    clearInput={false}
                                  />
                                </View>
                                <View style={styles.flex}>
                                  <Autocomplete
                                    placeholder="By Barcode"
                                    searchKey="name"
                                    value={slot.barcode || ''}
                                    onSelectItem={item =>
                                      handleMedicineSelect(slot.id, item, {
                                        isBarcode: true,
                                      })
                                    }
                                    zIndex={2000}
                                    endpoint="/setting/medicine"
                                    clearInput={false}
                                  />
                                </View>
                              </View>

                              <View style={styles.row}>
                                <View style={styles.flex}>
                                  <FloatingInputApp
                                    placeholder="Type"
                                    value={slot.type}
                                    onChangeText={value =>
                                      updateSlotField(slot.id, 'type', value)
                                    }
                                  />
                                </View>
                                <View style={styles.flex}>
                                  <FloatingDropdownApp
                                    placeholder="Company"
                                    data={
                                      Array.isArray(slot.companies)
                                        ? slot.companies.map(c => ({
                                            id: String(c.id),
                                            name: c.name,
                                          }))
                                        : []
                                    }
                                    selectedValue={slot.company_id}
                                    onValueChange={value => {
                                      const selectedCompany =
                                        slot.companies?.find(
                                          c => String(c.id) === String(value),
                                        );
                                      patchSlotFields(slot.id, {
                                        company_id: value,
                                        company_name:
                                          selectedCompany?.name || '',
                                      });
                                    }}
                                  />
                                </View>
                              </View>
                              <View style={styles.row}>
                                <View style={styles.flex}>
                                  <View style={styles.unitInputWrapper}>
                                    <FloatingInputApp
                                      placeholder="Pack Size"
                                      value={slot.package_size}
                                      onChangeText={value =>
                                        updateSlotField(
                                          slot.id,
                                          'package_size',
                                          value,
                                        )
                                      }
                                      keyboardType="numeric"
                                    />
                                    {slot.package_unit ? (
                                      <View style={styles.unitBadge}>
                                        <Text style={styles.unitBadgeText}>
                                          {slot.package_unit}
                                        </Text>
                                      </View>
                                    ) : null}
                                  </View>
                                </View>
                                <View style={styles.flex}>
                                  <FloatingDropdownApp
                                    placeholder="Pack Type"
                                    data={getPackTypeOptionsForType(
                                      slot.medicine_type || slot.type,
                                    )}
                                    selectedValue={slot.package_type}
                                    onValueChange={value =>
                                      handlePackageTypeChange(
                                        slot.id,
                                        slot.medicine_type || slot.type,
                                        value,
                                      )
                                    }
                                  />
                                </View>
                              </View>

                              <View style={styles.row}>
                                <View style={styles.flex}>
                                  <FloatingInputApp
                                    placeholder="Batch No"
                                    value={slot.batch_no}
                                    onChangeText={value =>
                                      updateSlotField(
                                        slot.id,
                                        'batch_no',
                                        value,
                                      )
                                    }
                                  />
                                </View>
                                <View style={styles.flex}>
                                  <FloatingInputApp
                                    placeholder="HSN Code"
                                    value={slot.hsn_code}
                                    onChangeText={value =>
                                      updateSlotField(
                                        slot.id,
                                        'hsn_code',
                                        value,
                                      )
                                    }
                                  />
                                </View>
                              </View>

                              <View style={styles.row}>
                                <View style={styles.flex}>
                                  <FloatingInputApp
                                    placeholder="Rate"
                                    value={slot.rate}
                                    onChangeText={value =>
                                      updateSlotField(slot.id, 'rate', value)
                                    }
                                    keyboardType="numeric"
                                  />
                                </View>
                                <View style={styles.flex}>
                                  <FloatingDropdownApp
                                    placeholder="GST"
                                    data={taxPercentages}
                                    selectedValue={slot.tax_gst}
                                    onValueChange={value =>
                                      updateSlotField(slot.id, 'tax_gst', value)
                                    }
                                  />
                                </View>
                              </View>

                              <View style={styles.row}>
                                <View style={styles.flex}>
                                  <FloatingInputApp
                                    placeholder="MRP"
                                    value={slot.mrp}
                                    onChangeText={value =>
                                      updateSlotField(slot.id, 'mrp', value)
                                    }
                                    keyboardType="numeric"
                                  />
                                </View>
                                <View style={styles.flex}>
                                  <FloatingInputApp
                                    placeholder="Discount"
                                    value={slot.discount}
                                    onChangeText={value =>
                                      updateSlotField(
                                        slot.id,
                                        'discount',
                                        value,
                                      )
                                    }
                                    keyboardType="numeric"
                                    errorMessage={slot.discount_error}
                                  />
                                </View>
                              </View>

                              <View style={styles.row}>
                                <View style={styles.flex}>
                                  <FloatingInputApp
                                    placeholder="Qty"
                                    value={slot.qty}
                                    onChangeText={value =>
                                      updateSlotField(slot.id, 'qty', value)
                                    }
                                    keyboardType="numeric"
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

                              <View style={styles.row}>
                                <View style={styles.flex}>
                                  <FloatingInputApp
                                    placeholder="Prescribe Qty"
                                    value={slot.prescribe_qty}
                                    onChangeText={value =>
                                      updateSlotField(
                                        slot.id,
                                        'prescribe_qty',
                                        value,
                                      )
                                    }
                                    keyboardType="numeric"
                                  />
                                </View>
                                <View style={styles.flex}>
                                  <FloatingInputApp
                                    placeholder="Stock"
                                    value={slot.stock}
                                    onChangeText={value =>
                                      updateSlotField(slot.id, 'stock', value)
                                    }
                                    keyboardType="numeric"
                                  />
                                </View>
                              </View>

                              <View style={styles.row}>
                                <View style={styles.flex}>
                                  <FloatingDatePickerApp
                                    value={slot.expiry || ''}
                                    onChangeDate={newDate =>
                                      updateSlotField(
                                        slot.id,
                                        'expiry',
                                        newDate,
                                      )
                                    }
                                    placeholder="Expiry"
                                  />
                                </View>
                              </View>
                            </>
                          )}
                        </View>
                      ))}

                    {/* Add Slot Button */}
                    <TouchableOpacity
                      style={styles.addSlotButton}
                      onPress={() => addSlot(activeTab)}>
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

                    {/* ==== PAYMENT SECTION (screenshot style) ==== */}
                    <View style={styles.paymentContainer}>
                      <View style={styles.paymentHeaderRow}>
                        <Text style={styles.paymentTitle}>Payment Details</Text>
                      </View>

                      {(values.payments || []).map(p => (
                        <View key={p.id} style={styles.paymentBlock}>
                          {/* TOP ROW: Payment Mode + Amount + Delete icon */}
                          <View style={styles.paymentRowTop}>
                            <View
                              style={[styles.flex, {marginRight: scale(8)}]}>
                              <FloatingDropdownApp
                                placeholder="Payment Mode"
                                data={paymentModes}
                                selectedValue={p.mode_id}
                                onValueChange={value =>
                                  updatePaymentField(p.id, 'mode_id', value)
                                }
                              />
                            </View>

                            <View
                              style={[styles.flex, {marginRight: scale(8)}]}>
                              <FloatingInputApp
                                placeholder="Amount"
                                value={p.amount}
                                onChangeText={val =>
                                  updatePaymentField(p.id, 'amount', val)
                                }
                                keyboardType="numeric"
                              />
                            </View>

                            {(values.payments || []).length > 1 && (
                              <TouchableOpacity
                                onPress={() => removePaymentRow(p.id)}
                                style={styles.paymentDeleteBtn}>
                                <Feather
                                  name="trash-2"
                                  size={16}
                                  color="#ff5252"
                                />
                              </TouchableOpacity>
                            )}
                          </View>

                          {/* BOTTOM ROW: Ref. No – only when NOT Cash */}
                          {p.mode_id !== '1' && (
                            <View style={styles.paymentRefRow}>
                              <View style={styles.flex}>
                                <FloatingInputApp
                                  placeholder="Ref. No"
                                  value={p.ref_no}
                                  onChangeText={val =>
                                    updatePaymentField(p.id, 'ref_no', val)
                                  }
                                  marginTop={scale(16)}
                                />
                              </View>
                            </View>
                          )}
                        </View>
                      ))}

                      <TouchableOpacity
                        style={styles.paymentAddBtn}
                        onPress={addPaymentRow}>
                        <Feather
                          name="plus-circle"
                          size={18}
                          color={Colors.LogoColor}
                        />
                        <Text style={styles.paymentAddText}>
                          Add Payment Type
                        </Text>
                      </TouchableOpacity>

                      <View style={styles.paymentSummaryRow}>
                        <Text style={styles.paymentSummaryLabel}>Received</Text>
                        <Text style={styles.paymentSummaryValue}>
                          ₹ {values.paid_amount} / ₹ {values.final_amount}
                        </Text>
                      </View>
                      <View style={styles.paymentSummaryRow}>
                        <Text style={styles.paymentSummaryLabel}>Balance</Text>
                        <Text style={styles.paymentSummaryValue}>
                          ₹ {values.balance_amount}
                        </Text>
                      </View>

                      {isOverPaid && (
                        <View style={styles.paymentErrorBar}>
                          <Feather
                            name="alert-triangle"
                            size={16}
                            color="#fff"
                            style={{marginRight: 6}}
                          />
                          <Text style={styles.paymentErrorText}>
                            Received amount on bill cannot be more than total
                            bill amount.
                          </Text>
                        </View>
                      )}
                    </View>
                    {/* ========================================== */}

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
                      onPress={handleSubmit}
                      white
                      disabled={loading || isOverPaid}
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
  unitInputWrapper: {position: 'relative'},
  unitBadge: {
    position: 'absolute',
    right: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
    top: scale(14),
    paddingHorizontal: scale(8),
    paddingVertical: scale(3),
    borderRadius: scale(4),
  },
  unitBadgeText: {
    color: Colors.LogoColor,
    fontSize: scale.font(13),
    fontWeight: '600',
  },

  // ==== PAYMENT STYLES ====
  paymentContainer: {
    backgroundColor: Colors.White,
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: scale(20),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: scale(2)},
    shadowOpacity: 0.08,
    shadowRadius: scale(4),
    elevation: 2,
  },
  paymentHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(8),
  },
  paymentTitle: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: Colors.LogoColor,
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: scale(12),
  },
  paymentDeleteBtn: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    backgroundColor: '#fff0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  paymentAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: scale(16),
  },
  paymentAddText: {
    marginLeft: scale(6),
    fontSize: scale.font(14),
    color: Colors.LogoColor,
    fontWeight: '600',
  },
  paymentSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: scale(10),
  },
  paymentSummaryLabel: {
    fontSize: scale.font(13),
    color: Colors.Gray,
  },
  paymentSummaryValue: {
    fontSize: scale.font(14),
    fontWeight: '500',
    color: Colors.Black,
  },
  paymentErrorBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ff5252',
    paddingHorizontal: scale(10),
    paddingVertical: scale(8),
    borderRadius: scale(8),
    marginTop: scale(14),
  },
  paymentErrorText: {
    flex: 1,
    color: '#fff',
    fontSize: scale.font(12),
  },
  paymentBlock: {
    marginTop: scale(16),
  },
  paymentRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentRefRow: {
    marginTop: scale(8),
  },
  paymentDeleteBtn: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    backgroundColor: '#fff0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
