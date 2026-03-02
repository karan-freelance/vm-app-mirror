'use client';

import {
  useEffect,
  useMemo,
  useState,
  useCallback,
  useLayoutEffect,
  useRef,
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
import {createBill, getBillPageSetting} from '@services/billService';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import {
  calculateDiscountAmount,
  convertDateFormat,
  currentDate,
} from '@utils/helper';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import {RadioButtonGroup} from '@components/RadioButtonGroup';
import {
  createPatientTherapy,
  getPatientTherapyById,
  updatePatientTherapy,
} from '@services/patientTherapy';
import {
  createPatientMedicineBill,
  updatePatientMedicineBill,
} from '@services/patientMedicineBill';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import paymentModes from '@configs/paymentModes';
import api from '@configs/api';
import {getMedicineDetailsByCompany} from '@services/inventoryService';
import {getVisitById, getVisitDetail} from '@services/patientVisit';
import CityAutocomplete from '@components/Autocomplete/CityAutocomplete';
import useFormDirtyTracker from '@hooks/useFormDirtyTracker';
import useUnsavedChangesGuard from '@hooks/useUnsavedChangesGuard';

const validationSchema = Yup.object().shape({
  patient_name: Yup.string().required('Patient name is required'),
  date: Yup.string().required('Bill date is required'),
});

const AddEditBill = () => {
  const {setLoading, loading} = useLoading();
  const navigation = useNavigation();
  const {params} = useRoute();
  const formRef = useRef(null);
  const {
    Id,
    editItems = {},
    mode = 'add',
    type = 'Medicine',
    appointmentId,
  } = params || {};
  const {dirtyRef, markFormDirty} = useFormDirtyTracker();
  // useCustomBack(Routes.BillList);

  useLayoutEffect(() => {
    let title = 'Add Bill';
    if (mode === 'edit') title = 'Update Bill';
    else if (mode === 'converttobillTherapy') title = 'Convert to Bill';
    else if (mode === 'completeAppointment') title = 'Create Bill';
    navigation.setOptions({title});
  }, [navigation, mode]);
  // console.log('type', type);
  const [activeTab, setActiveTab] = useState(type);
  const loadedPrescriptionRef = useRef(null);
  const loadedAppointmentIdRef = useRef(null);
  const [initialFormValues, setInitialFormValues] = useState({
    patient_name: '',
    patient_id: '',
    doctor_id: '',
    visit_id: '',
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
        packing_id: '',
        packing_name: '',
        packings: [],
        batch_id: '',
        batch_no: '',
        batches: [],
        hsn_code: '',
        mrp: '',
        qty: '1',
        prescribe_qty: '',
        stock: '',
        expiry: '',
        // Composition fields
        is_composition: false,
        composition_name: '',
        composition_items: [],
        prescription_medicine_id: '',
      },
    ],
    amount: '0.00',
    discount_amount: '0.00',
    total_tax: '0',
    final_amount: '0.00',

    // ==== BILLING ADDRESS & GST (for Medicine bills) ====
    billing_address_line1: '',
    billing_address_line2: '',
    billing_city: '',
    billing_city_id: '',
    billing_state: '',
    billing_state_id: '',
    billing_country: '',
    billing_country_id: '',

    // GST header
    gst_company_name: '',
    gst_type: '1', // '1' = SGST/CGST, '2' = IGST
    gst_number: '',

    // Courier & Delivery
    is_courier_enabled: false,
    courier_same_as_billing: true,
    courier_address_line1: '',
    courier_address_line2: '',
    courier_city: '',
    courier_city_id: '',
    courier_state: '',
    courier_state_id: '',
    courier_country: '',
    courier_country_id: '',
    courier_charge: '',
    courier_gst: '',
    courier_amount: '0.00',
    // ====================================================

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
  const disabledTabs =
    mode === 'completeAppointment' && type === 'Consulting'
      ? ['Food']
      : ['Consulting', 'Food'];
  const [taxPercentages, setTaxPercentage] = useState([]);
  const [billnoAuto, setbillnoAuto] = useState(true);
  const [existingBills, setExistingBills] = useState([]); // Track bills already created from prescription

  // paymentModes imported from central config
  const [paymentModes] = useState([
    {id: '1', name: 'Cash'},
    {id: '2', name: 'Credit Card'},
    {id: '3', name: 'Debit Card'},
    {id: '4', name: 'UPI'},
    {id: '5', name: 'Net Banking'},
    {id: '6', name: 'Wallet'},
    {id: '7', name: 'Cheque'},
    {id: '8', name: 'Google Pay'},
    {id: '9', name: 'Amazon Pay'},
    {id: '10', name: 'PhonePe'},
    {id: '11', name: 'Paytm'},
    {id: '12', name: 'Other'},
  ]);
  // =============================================

  // =============================================
  const [countries, setCountries] = useState([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(false);
  const [showNewSupplierModal, setShowNewSupplierModal] = useState(false);
  const [billingStates, setBillingStates] = useState([]);
  const [courierStates, setCourierStates] = useState([]);

  const [medicineTypes, setMedicineTypes] = useState([]);

  // ---- Helpers for On-the-fly Packing ----
  const getMedicineTypeObj = useCallback(
    medTypeRef => {
      if (!medTypeRef) return null;
      const asNumber =
        typeof medTypeRef === 'string' && medTypeRef !== ''
          ? Number(medTypeRef)
          : medTypeRef;
      let mt = null;
      if (!isNaN(asNumber)) {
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
        if (u && u.id && u.sub_type && !seenLabels.has(u.label)) {
          seenLabels.add(u.label);
          options.push({id: String(u.id), name: u.label}); // ID is Label for Packing Type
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
        u => String(u.label) === String(selectedPackTypeId), // Match by label for packing type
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
  // ----------------------------------------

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

  const fetchMedicinePacks = async (medicine_company_id, medicine_id) => {
    try {
      setLoading(true);
      const response = await getMedicineDetailsByCompany(
        medicine_company_id,
        medicine_id,
      );
      if (response.status === 200) {
        return response.data.data || [];
      }
      return [];
    } catch (error) {
      console.error('Error fetching medicine packs:', error);
      return [];
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPageSettings();
  }, []);

  useEffect(() => {
    const fetchCommonData = async () => {
      try {
        const [medTypeRes] = await Promise.all([
          api.get('setting/medicine-type'),
        ]);
        if (medTypeRes.status === 200)
          setMedicineTypes(medTypeRes.data.data || []);
      } catch (error) {
        console.error('Error fetching common data:', error);
      }
    };
    fetchCommonData();
  }, []);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await api.get('patient/form-settings');
        if (response.status === 200 && response.data.data?.country) {
          setCountries(response.data.data.country);
        }
      } catch (error) {
        console.error('Error fetching countries:', error);
      }
    };
    fetchCountries();
  }, []);

  const fetchStates = useCallback(async (countryId, type = 'billing') => {
    if (!countryId) return;
    try {
      const response = await api.state(countryId);
      if (response.status === 200) {
        if (type === 'billing') setBillingStates(response.data.data);
        else if (type === 'courier') setCourierStates(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching states:', error);
    }
  }, []);

  const handleCitySelect = async (city, type, setFieldValue) => {
    if (!city) return;
    const prefix = type === 'billing' ? 'billing' : 'courier';

    setFieldValue(`${prefix}_city`, city.name);
    setFieldValue(`${prefix}_city_id`, city.id);

    try {
      const locationData = await api.fetchLocationByCity(city.id);
      if (locationData && locationData.data && locationData.data.data) {
        const {state_id, country_id} = locationData.data.data;

        setFieldValue(`${prefix}_country_id`, country_id);
        await fetchStates(country_id, type);

        setFieldValue(`${prefix}_state_id`, state_id);
      }
    } catch (error) {
      console.error('Error fetching location by city:', error);
    }
  };

  const sumTherapyRates = useCallback(slot => {
    const list = Array.isArray(slot?.therapies) ? slot.therapies : [];
    const total = list.reduce((acc, t) => acc + (parseFloat(t.rate) || 0), 0);
    return total;
  }, []);

  // Subtotal calculator supporting Therapy, Medicine and Consulting
  const getSlotSubtotal = useCallback(
    slot => {
      if (slot?.category === 'Medicine') {
        // For composition, use the pre-calculated amount
        if (slot.is_composition) {
          return Number.parseFloat(slot.amount) || 0;
        }

        const rate = Number.parseFloat(slot.rate) || 0;
        const qty = Number.parseInt(slot.qty) || 0;
        const taxGst = Number.parseFloat(slot.tax_gst) || 0;

        // Calculate GST amount on rate
        const gstAmount = (rate * taxGst) / 100;
        // MRP = Rate + GST Amount
        const mrp = rate + gstAmount;
        // Amount = QTY * MRP
        return mrp * qty;
      }
      if (slot?.category === 'Consulting') {
        return Number.parseFloat(slot.amount) || 0;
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

      // For composition, use pre-calculated values
      if (isMedicine && slot.is_composition) {
        return {
          amount: slot.amount || '0.00',
          rate: slot.rate || '0.00',
          mrp: slot.mrp || '0.00',
        };
      }

      const baseRate = isMedicine
        ? Number.parseFloat(slot.rate) || 0
        : sumTherapyRates(slot);
      const discount = slot.discount || 0;
      const taxGst = Number.parseFloat(slot.tax_gst) || 0;

      let calculatedMrp = baseRate;
      let total = 0;

      if (isMedicine) {
        const qty = Number.parseInt(slot.qty) || 0;
        // Calculate GST amount on rate
        const gstAmount = (baseRate * taxGst) / 100;
        // MRP = Rate + GST Amount
        calculatedMrp = baseRate + gstAmount;
        // Amount = QTY * MRP
        const subtotal = calculatedMrp * qty;
        const discountAmount = calculateDiscountAmount(subtotal, discount);
        total = subtotal - discountAmount;
      } else {
        const subtotal = getSlotSubtotal(slot);
        const discountAmount = calculateDiscountAmount(subtotal, discount);
        const afterDiscount = subtotal - discountAmount;
        const taxAmount = (afterDiscount * taxGst) / 100;
        total = afterDiscount + taxAmount;
      }

      return {
        amount: total.toFixed(2),
        rate: String(baseRate),
        mrp: calculatedMrp.toFixed(2),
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
        const isMedicine = slot?.category === 'Medicine';

        const slotSubtotal = getSlotSubtotal(slot);
        const discountAmount = calculateDiscountAmount(slotSubtotal, discount);
        const afterDiscount = slotSubtotal - discountAmount;

        let taxAmount = 0;
        // Only apply additional tax for non-medicine items
        if (!isMedicine) {
          taxAmount = (afterDiscount * taxGst) / 100;
        }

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

  // Calculate totals from composition items
  const calculateCompositionTotals = useCallback(compositionItems => {
    if (!Array.isArray(compositionItems) || compositionItems.length === 0) {
      return {
        totalRate: '0.00',
        totalDiscount: '0.00',
        totalGstAmount: '0.00',
        totalMrp: '0.00',
        totalAmount: '0.00',
      };
    }

    let totalRate = 0;
    let totalDiscount = 0;
    let totalGstAmount = 0;
    let totalMrp = 0;
    let totalAmount = 0;

    compositionItems.forEach(item => {
      const rate = parseFloat(item.rate) || 0;
      const qty = parseFloat(item.qty) || 0;
      const discount = parseFloat(item.discount) || 0;
      const taxGst = parseFloat(item.tax_gst) || 0;
      const mrp = parseFloat(item.mrp) || 0;

      // For each item: calculate based on qty
      const itemTotalRate = rate * qty;
      const itemTotalMrp = mrp * qty;

      // GST amount is already included in MRP, so calculate from rate
      const gstAmountPerUnit = (rate * taxGst) / 100;
      const itemTotalGst = gstAmountPerUnit * qty;

      // Amount should be MRP * Qty (MRP already has GST)
      const itemAmount = itemTotalMrp;

      totalRate += itemTotalRate;
      totalDiscount += discount; // discount is already total if entered
      totalGstAmount += itemTotalGst;
      totalMrp += itemTotalMrp;
      totalAmount += itemAmount;
    });

    return {
      totalRate: totalRate.toFixed(2),
      totalDiscount: totalDiscount.toFixed(2),
      totalGstAmount: totalGstAmount.toFixed(2),
      totalMrp: totalMrp.toFixed(2),
      totalAmount: totalAmount.toFixed(2),
    };
  }, []);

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

      // Add courier amount to final_amount
      const courierAmt = values.is_courier_enabled
        ? parseFloat(values.courier_amount || '0') || 0
        : 0;
      const finalTotalWithCourier =
        (parseFloat(totals.final_amount) || 0) + courierAmt;

      const payload = {
        ...values,
        ...totals,
        final_amount: finalTotalWithCourier.toFixed(2),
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
        if (
          payload.slots.length > 0 &&
          payload.slots[0].category === 'Medicine'
        ) {
          const response = await updatePatientMedicineBill(
            editItems.invoiceable_id,
            payload,
          );
          if (response.status === 200) {
            await formRef.current?.resetForm?.({values});
            dirtyRef.current = false;
            await new Promise(resolve => setTimeout(resolve, 100));
            AlertSuccess('Success', 'Medicine bill updated successfully');
          }
        } else {
          const response = await updatePatientTherapy(
            editItems.invoiceable_id,
            payload,
          );
          if (response.status === 200) {
            await formRef.current?.resetForm?.({values});
            dirtyRef.current = false;
            await new Promise(resolve => setTimeout(resolve, 100));
            AlertSuccess('Success', 'Bill updated successfully');
          }
        }
      } else if (mode === 'converttobillTherapy') {
        const response = await updatePatientTherapy(editItems.id, payload);
        if (response.status === 200) {
          await formRef.current?.resetForm?.({values});
          dirtyRef.current = false;
          await new Promise(resolve => setTimeout(resolve, 100));
          AlertSuccess('Success', 'Bill updated successfully');
        }
      } else if (mode === 'completeAppointment') {
        const isConsulting =
          type === 'Consulting' ||
          (payload.slots?.length > 0 &&
            payload.slots[0].category === 'Consulting');

        if (isConsulting) {
          const consultingSlot =
            payload.slots?.find(s => s.category === 'Consulting') ||
            payload.slots?.[0];
          const amount = parseFloat(consultingSlot?.amount || 0) || 0;
          const totalReceived = (values.payments || []).reduce(
            (sum, p) => sum + (parseFloat(p.amount) || 0),
            0,
          );
          const invoicePayload = {
            bill_category: 'consulting',
            invoice_date: values.date,
            patient_id: values.patient_id || undefined,
            patient_name: values.patient_name || '',
            mobile_no: values.mobile_no || '',
            doctor_id: values.doctor_id || undefined,
            net_amount: payload.final_amount || amount.toFixed(2),
            paid_amount: totalReceived.toFixed(2),
            items: [
              {
                title: 'Consulting',
                description: '',
                quantity: 1,
                unit_price: amount.toFixed(2),
                net_amount: amount.toFixed(2),
              },
            ],
            payments: (values.payments || [])
              .filter(p => parseFloat(p.amount) > 0)
              .map(p => ({
                mode_id: p.mode_id,
                amount: parseFloat(p.amount) || 0,
                ref_no: p.ref_no || p.transaction_no || undefined,
              })),
          };
          const response = await createBill(invoicePayload);
          if (response.status === 200) {
            let appointmentMarkedComplete = false;
            if (appointmentId) {
              try {
                const completeRes = await api.post(
                  `appointments/${appointmentId}/complete`,
                );
                appointmentMarkedComplete = completeRes.status === 200;
              } catch (e) {
                console.warn('Could not mark appointment complete:', e);
              }
            }
            await formRef.current?.resetForm?.({values});
            dirtyRef.current = false;
            await new Promise(resolve => setTimeout(resolve, 100));
            AlertSuccess(
              'Success',
              appointmentMarkedComplete
                ? 'Bill saved successfully. Appointment marked as complete.'
                : 'Consulting bill saved successfully.',
            );
            if (appointmentId && !appointmentMarkedComplete) {
              AlertError(
                'Warning',
                'Appointment could not be marked as complete. You may update it from the calendar.',
              );
            }
          }
        } else {
          const response = await createPatientTherapy(payload);
          if (response.status === 200) {
            let appointmentMarkedComplete = false;
            if (appointmentId) {
              try {
                const completeRes = await api.post(
                  `appointments/${appointmentId}/complete`,
                );
                appointmentMarkedComplete = completeRes.status === 200;
              } catch (e) {
                console.warn('Could not mark appointment complete:', e);
              }
            }
            await formRef.current?.resetForm?.({values});
            dirtyRef.current = false;
            await new Promise(resolve => setTimeout(resolve, 100));
            AlertSuccess(
              'Success',
              appointmentMarkedComplete
                ? 'Bill saved successfully. Appointment marked as complete.'
                : 'Bill saved successfully.',
            );
            if (appointmentId && !appointmentMarkedComplete) {
              AlertError(
                'Warning',
                'Appointment could not be marked as complete. You may update it from the calendar.',
              );
            }
          }
        }
      } else {
        // Create Mode
        if (payload.slots.length > 0 && activeTab === 'Medicine') {
          const response = await createPatientMedicineBill(payload);
          if (response.status === 200) {
            await formRef.current?.resetForm?.({values});
            dirtyRef.current = false;
            await new Promise(resolve => setTimeout(resolve, 100));
            AlertSuccess('Success', 'Medicine bill saved successfully');
          }
        } else {
          const response = await createPatientTherapy(payload);
          if (response.status === 200) {
            await formRef.current?.resetForm?.({values});
            dirtyRef.current = false;
            await new Promise(resolve => setTimeout(resolve, 100));
            AlertSuccess('Success', 'Bill saved successfully');
          }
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

  useUnsavedChangesGuard({
    targetRoute: Routes.BillList,
    isDirtyRef: dirtyRef,
  });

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
      // Koi payment na hoy (old bills etc) â†’ default single Cash row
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

  // Step 3: Mapper function to convert prescription medicines to bill slots
  const mapPrescriptionMedicinesToSlots = useCallback(prescription => {
    const medicines = Array.isArray(prescription.medicines)
      ? prescription.medicines
      : [];
    // console.log('medicines', medicines);
    return medicines.map(medicine => {
      const isComposition = !!medicine.is_composition;

      // Extract company from prescription data for single medicine
      const companyObj = medicine.company || null;
      const companies = companyObj
        ? [
            {
              id: String(companyObj.id),
              name: companyObj.name,
            },
          ]
        : [];

      const baseSlot = {
        id: Date.now() + Math.random(),
        category: 'Medicine',
        // basic medicine data
        medicine_id: medicine.medicine_id ? String(medicine.medicine_id) : '',
        medicine_name: medicine.medicine_name || '',
        medicine_type: medicine.medicine_type_id || '',
        type: medicine.package_type || '',
        company_id: medicine.company_id ? String(medicine.company_id) : '',
        company_name: medicine.company_name || '',
        // qty handling
        prescribe_qty: String(medicine.qty || '0'),
        qty: String(medicine.qty || '0'), // default bill qty = prescribed qty
        // billing fields - will be filled later by user / pack & batch selection
        rate: '',
        discount: '',
        tax_gst: '',
        mrp: '',
        amount: '',
        is_loose: false,
        barcode: '',
        companies: companies,
        packing_id: medicine.package_type ? String(medicine.package_type) : '',
        packing_name: medicine.package_type_name || '',
        packings: [],
        batch_id: '',
        batch_no: '',
        batches: [],
        hsn_code: '',
        stock: '',
        expiry: '',
        sittings: '1',
        therapies: [],
        // composition extension
        is_composition: isComposition,
        composition_name: isComposition ? medicine.composition_name || '' : '',
        composition_items: [],
        prescription_medicine_id: medicine.id,
        _needsDataLoad: true,
      };

      if (isComposition && Array.isArray(medicine.compositions)) {
        baseSlot.composition_items = medicine.compositions.map(item => {
          // Extract company from item if available
          const companyObj = item.company || null;
          const companies = companyObj
            ? [
                {
                  id: String(companyObj.id),
                  name: companyObj.name,
                },
              ]
            : [];

          return {
            id: item.id || Date.now() + Math.random(),
            medicine_id: item.medicine_id ? String(item.medicine_id) : '',
            name: item.medicine_name || '',
            medicine_type_id: item.medicine_type_id || '',
            medicine_type_name: item.medicine_type_name || '',
            company_id: item.company_id ? String(item.company_id) : '',
            company_name: item.company_name || '',
            unit: item.unit || '',
            qty: String(item.quantity || ''),
            package_type: item.package_type || '',
            ratio: item.ratio || '',
            // Add arrays needed for dropdowns
            companies: companies,
            packings: [],
            batches: [],
            packing_id: item.package_type ? String(item.package_type) : '',
            packing_name: item.package_type_name || '',
            batch_id: '',
            batch_no: '',
            // New Fields for On-the-fly
            received_packing_type: item.package_type || '',
            received_packing_size: '',
            rate: '',
            mrp: '',
            tax_gst: '',
            discount: '',
            amount: '',
            hsn_code: '',
            stock: '',
            expiry: '',
            prescribe_qty: String(item.quantity || ''),
            // Store medicine object for fetching companies if needed
            _medicine: item.medicine || null,
            _needsDataLoad: true, // Flag to trigger data loading
          };
        });
      }

      return baseSlot;
    });
  }, []);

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

        if (editDetails.billing_country_id) {
          fetchStates(editDetails.billing_country_id, 'billing');
        }
        if (editDetails.courier_country_id) {
          fetchStates(editDetails.courier_country_id, 'courier');
        }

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
          billing_address_line1: editDetails.billing_address_line1 || '',
          billing_address_line2: editDetails.billing_address_line2 || '',
          billing_city: editDetails.billing_city || '',
          billing_city_id: editDetails.billing_city_id || '',
          billing_state: editDetails.billing_state || '',
          billing_state_id: editDetails.billing_state_id || '',
          billing_country: editDetails.billing_country || '',
          billing_country_id: editDetails.billing_country_id || '',
          gst_company_name: editDetails.gst_company_name || '',
          gst_type: editDetails.gst_type ? String(editDetails.gst_type) : '1',
          gst_number: editDetails.gst_number || '',
          is_courier_enabled: !!editDetails.is_courier_enabled,
          courier_same_as_billing: !!editDetails.courier_same_as_billing,
          courier_address_line1: editDetails.courier_address_line1 || '',
          courier_address_line2: editDetails.courier_address_line2 || '',
          courier_city: editDetails.courier_city || '',
          courier_city_id: editDetails.courier_city_id || '',
          courier_state: editDetails.courier_state || '',
          courier_state_id: editDetails.courier_state_id || '',
          courier_country: editDetails.courier_country || '',
          courier_country_id: editDetails.courier_country_id || '',
          courier_charge: editDetails.courier_charge || '',
          courier_gst: editDetails.courier_gst || '',
          courier_amount: editDetails.courier_amount || '0.00',
        }));
      } else if (mode === 'converttobillTherapy') {
        const editResponse = await getPatientTherapyById(editItems.id);
        const editDetails = editResponse.data.data || {};
        const slots = mapApiToSlots(editDetails.group || []);
        const totals = calculateTotals(slots);

        if (editDetails.billing_country_id) {
          fetchStates(editDetails.billing_country_id, 'billing');
        }
        if (editDetails.courier_country_id) {
          fetchStates(editDetails.courier_country_id, 'courier');
        }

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
          billing_address_line1: editDetails.billing_address_line1 || '',
          billing_address_line2: editDetails.billing_address_line2 || '',
          billing_city: editDetails.billing_city || '',
          billing_city_id: editDetails.billing_city_id || '',
          billing_state: editDetails.billing_state || '',
          billing_state_id: editDetails.billing_state_id || '',
          billing_country: editDetails.billing_country || '',
          billing_country_id: editDetails.billing_country_id || '',
          gst_company_name: editDetails.gst_company_name || '',
          gst_type: editDetails.gst_type ? String(editDetails.gst_type) : '1',
          gst_number: editDetails.gst_number || '',
          is_courier_enabled: !!editDetails.is_courier_enabled,
          courier_same_as_billing: !!editDetails.courier_same_as_billing,
          courier_address_line1: editDetails.courier_address_line1 || '',
          courier_address_line2: editDetails.courier_address_line2 || '',
          courier_city: editDetails.courier_city || '',
          courier_city_id: editDetails.courier_city_id || '',
          courier_state: editDetails.courier_state || '',
          courier_state_id: editDetails.courier_state_id || '',
          courier_country: editDetails.courier_country || '',
          courier_country_id: editDetails.courier_country_id || '',
          courier_charge: editDetails.courier_charge || '',
          courier_gst: editDetails.courier_gst || '',
          courier_amount: editDetails.courier_amount || '0.00',
        }));
      } else if (mode === 'completeAppointment' && appointmentId) {
        if (loadedAppointmentIdRef.current === appointmentId) {
          return;
        }
        loadedAppointmentIdRef.current = appointmentId;
        try {
          setLoading(true);
          const res = await api.get(`appointments/${appointmentId}`);
          const apt = res.data?.data || res.data || {};
          // console.log('apt', apt);
          const patientId = apt.patient_id ?? '';
          // console.log('patientId', patientId);
          const patientName = apt.patient_name || '';
          const mobileNo = apt.mobile_no || '';
          // Billing date = appointment date (API returns Y-m-d / YYYY-MM-DD)
          const dateStr = apt.date ? String(apt.date) : currentDate();

          if (type === 'Therapy') {
            const therapyList = Array.isArray(apt.therapies)
              ? apt.therapies
              : [];
            const therapies = therapyList.map(t => ({
              id: t.therapy_id,
              name: t.therapy_name || '',
              rate: String(t.rate ?? 0),
              tax_percentage: Number(t.tax_percentage ?? 0),
            }));
            const baseRate = therapies.reduce(
              (a, t) => a + (parseFloat(t.rate) || 0),
              0,
            );
            const slot = {
              id: 1,
              category: 'Therapy',
              therapies,
              sittings: '1',
              rate: String(baseRate),
              discount: '',
              tax_gst: '',
              amount: baseRate > 0 ? baseRate.toFixed(2) : '',
              is_loose: false,
              medicine_name: '',
              medicine_id: '',
              medicine_type: '',
              barcode: '',
              type: '',
              company_id: '',
              company_name: '',
              companies: [],
              packing_id: '',
              packing_name: '',
              packings: [],
              batch_id: '',
              batch_no: '',
              batches: [],
              hsn_code: '',
              mrp: '',
              qty: '1',
              prescribe_qty: '',
              stock: '',
              expiry: '',
              is_composition: false,
              composition_name: '',
              composition_items: [],
              prescription_medicine_id: '',
            };
            const slots = [slot];
            const totals = calculateTotals(slots);
            setInitialFormValues(prev => ({
              ...prev,
              status: 1,
              patient_id: String(patientId),
              patient_name: patientName,
              mobile_no: mobileNo,
              date: dateStr,
              invoice_number: '',
              notes: '',
              slots,
              amount: totals.amount,
              discount_amount: totals.discount_amount || '0.00',
              total_tax: totals.total_tax || '0.00',
              final_amount: totals.final_amount || '0.00',
            }));
          } else {
            let consultingAmount = '';
            const doctorId =
              (Array.isArray(apt.doctorIds) && apt.doctorIds[0]) ||
              apt.doctor_id ||
              null;
            if (doctorId) {
              try {
                const consultationRes = await api.get(
                  '/setting/consultation-settings',
                  {params: {id: doctorId}},
                );
                const consultationData =
                  consultationRes.data?.data || consultationRes.data || {};
                const fee = consultationData.consultation_fees;
                if (fee != null && fee !== '') {
                  consultingAmount = String(fee);
                }
              } catch (e) {
                console.warn(
                  'Could not fetch consulting amount for doctor:',
                  e,
                );
              }
            }
            const consultingSlot = {
              id: 1,
              category: 'Consulting',
              therapies: [],
              sittings: '1',
              rate: '0',
              discount: '',
              tax_gst: '',
              amount: consultingAmount,
              is_loose: false,
              medicine_name: '',
              medicine_id: '',
              medicine_type: '',
              barcode: '',
              type: '',
              company_id: '',
              company_name: '',
              companies: [],
              packing_id: '',
              packing_name: '',
              packings: [],
              batch_id: '',
              batch_no: '',
              batches: [],
              hsn_code: '',
              mrp: '',
              qty: '1',
              prescribe_qty: '',
              stock: '',
              expiry: '',
              is_composition: false,
              composition_name: '',
              composition_items: [],
              prescription_medicine_id: '',
            };
            const slots = [consultingSlot];
            const totals = calculateTotals(slots);
            setInitialFormValues(prev => ({
              ...prev,
              status: 1,
              patient_id: String(patientId),
              patient_name: patientName,
              mobile_no: mobileNo,
              doctor_id: doctorId != null ? String(doctorId) : '',
              date: dateStr,
              invoice_number: '',
              notes: '',
              slots,
              amount: totals.amount,
              discount_amount: totals.discount_amount || '0.00',
              total_tax: totals.total_tax || '0.00',
              final_amount: totals.final_amount || '0.00',
            }));
          }
        } catch (err) {
          console.error('Error loading appointment for bill:', err);
          AlertError('Error', 'Failed to load appointment details');
        } finally {
          setLoading(false);
        }
      } else if (mode === 'add' && type === 'Medicine' && Id) {
        // Step 4: Load prescription to build medicine bill
        // Prevent loading the same prescription multiple times
        if (loadedPrescriptionRef.current === Id) {
          return;
        }
        try {
          setLoading(true);
          loadedPrescriptionRef.current = Id;
          const response = await getVisitDetail(Id);
          const data = response.data;
          if (data.status === 200) {
            const prescription = data.data.data || {};

            // Track existing bills if any
            if (
              prescription.bills &&
              Array.isArray(prescription.bills) &&
              prescription.bills.length > 0
            ) {
              setExistingBills(prescription.bills);
            }

            // Map prescription.medicines to bill slots
            const slots = mapPrescriptionMedicinesToSlots(prescription);
            const totals = calculateTotals(slots);

            // Patient details
            const patient = prescription.patient || {};

            setInitialFormValues(prev => ({
              ...prev,
              status: 1,
              visit_id: prescription.id || '',
              patient_id: prescription.patient_id || '',
              patient_name: patient.full_name || patient.name || '',
              mobile_no: patient.mobile_no || '',
              date: currentDate(),
              invoice_number: '',
              notes: '',
              slots: slots.length ? slots : prev.slots,
              amount: totals.amount,
              discount_amount: totals.discount_amount || '0.00',
              total_tax: totals.total_tax || '0.00',
              final_amount: totals.final_amount || '0.00',
              // keep payments + balance as default "0" for new bill
              paid_amount: '0.00',
              balance_amount: totals.final_amount || '0.00',
            }));
          }
        } catch (error) {
          console.error(
            'Error fetching prescription for medicine bill:',
            error,
          );
        } finally {
          setLoading(false);
        }
      }
    };
    fetchEditDetails();
  }, [mode, type, Id, editItems, appointmentId]);

  useEffect(() => {
    const loadMedicineData = async () => {
      if (!initialFormValues.slots?.length) return;

      const slotsNeedingUpdate = [];
      const compItemsNeedingUpdate = [];

      for (const slot of initialFormValues.slots) {
        // Handle single medicines
        if (
          !slot.is_composition &&
          slot.category === 'Medicine' &&
          slot.medicine_id &&
          slot.company_id &&
          (slot._needsDataLoad || (!slot.rate && !slot.mrp && !slot.amount))
        ) {
          slotsNeedingUpdate.push({
            slotId: slot.id,
            medicineId: slot.medicine_id,
            companyId: slot.company_id,
          });
        }
        // console.log('Checking slot for data load:', slotsNeedingUpdate);

        // Handle composition items
        if (
          slot.is_composition &&
          Array.isArray(slot.composition_items) &&
          slot.composition_items.length > 0
        ) {
          // console.log(
          //   'Checking slot for composition items:',
          //   slot.composition_items,
          // );
          for (const compItem of slot.composition_items) {
            if (
              compItem._needsDataLoad &&
              compItem.medicine_id &&
              compItem.company_id
            ) {
              compItemsNeedingUpdate.push({
                slotId: slot.id,
                compItemId: compItem.id,
                medicineId: compItem.medicine_id,
                companyId: compItem.company_id,
              });
            }
          }
        }
      }
      // console.log('Slots needing composition data load:', slotsNeedingUpdate);
      if (
        slotsNeedingUpdate.length === 0 &&
        compItemsNeedingUpdate.length === 0
      )
        return;

      try {
        setLoading(true);

        // Load data for single medicines
        for (const item of slotsNeedingUpdate) {
          try {
            const packs = await getMedicineDetailsByCompany(
              item.companyId,
              item.medicineId,
            );
            const packsData = packs.data?.data || [];
            const firstPack = packsData[0] || {};
            const batches = Array.isArray(firstPack.batch)
              ? firstPack.batch
              : [];
            const firstBatch = batches[0] || {};

            // Update the specific slot
            setInitialFormValues(prev => {
              const updatedSlots = prev.slots.map(slot => {
                if (slot.id !== item.slotId) return slot;

                const rate = firstBatch.mrp || '';
                const taxGst =
                  firstBatch.gst_percentage !== undefined
                    ? String(firstBatch.gst_percentage)
                    : '';

                // Calculate MRP (Rate + GST Amount)
                const rateNum = parseFloat(rate) || 0;
                const taxGstNum = parseFloat(taxGst) || 0;
                const gstAmount = (rateNum * taxGstNum) / 100;
                const mrp = rateNum + gstAmount;

                // Calculate Amount (MRP * Qty)
                const qty = parseInt(slot.qty) || 0;
                const amount = (mrp * qty).toFixed(2);

                return {
                  ...slot,
                  packings: packsData,
                  packing_id: firstPack.id ? String(firstPack.id) : '',
                  packing_name: firstPack.name || '',
                  batches: batches,
                  batch_id: firstBatch.id ? String(firstBatch.id) : '',
                  batch_no: firstBatch.batch_no || '',
                  rate: rate,
                  mrp: mrp.toFixed(2),
                  tax_gst: taxGst,
                  stock: firstBatch.stock || '',
                  expiry: convertDateFormat(firstBatch.exp_date) || '',
                  hsn_code: firstPack.hsn_code || '',
                  amount: amount,
                  _needsDataLoad: false,
                };
              });

              // Calculate totals after updating slots
              const totals = calculateTotals(updatedSlots);

              return {
                ...prev,
                slots: updatedSlots,
                amount: totals.amount,
                discount_amount: totals.discount_amount,
                total_tax: totals.total_tax,
                final_amount: totals.final_amount,
              };
            });
          } catch (err) {
            console.error(`Error loading data for slot ${item.slotId}:`, err);
          }
        }

        // Load data for composition items
        for (const item of compItemsNeedingUpdate) {
          try {
            const packs = await getMedicineDetailsByCompany(
              item.companyId,
              item.medicineId,
            );
            const packsData = packs.data?.data || [];
            // console.log(packsData);
            const firstPack = packsData[0] || {};
            const batches = Array.isArray(firstPack.batch)
              ? firstPack.batch
              : [];
            const firstBatch = batches[0] || {};

            // Update the specific composition item
            setInitialFormValues(prev => {
              const updatedSlots = prev.slots.map(slot => {
                if (slot.id !== item.slotId) return slot;

                const updatedCompItems = (slot.composition_items || []).map(
                  compItem => {
                    if (compItem.id !== item.compItemId) return compItem;

                    const rate = firstBatch.mrp || '';
                    const taxGst =
                      firstBatch.gst_percentage !== undefined
                        ? String(firstBatch.gst_percentage)
                        : '';

                    // Calculate MRP (Rate + GST Amount)
                    const rateNum = parseFloat(rate) || 0;
                    const taxGstNum = parseFloat(taxGst) || 0;
                    const gstAmount = (rateNum * taxGstNum) / 100;
                    const mrp = rateNum + gstAmount;

                    // Calculate Amount (MRP * Qty)
                    const qty = parseFloat(compItem.qty) || 0;
                    const amount = (mrp * qty).toFixed(2);

                    return {
                      ...compItem,
                      packings: packsData,
                      packing_id: firstPack.id ? String(firstPack.id) : '',
                      packing_name: firstPack.name || '',
                      batches: batches,
                      batch_id: firstBatch.id ? String(firstBatch.id) : '',
                      batch_no: firstBatch.batch_no || '',
                      rate: rate,
                      mrp: mrp.toFixed(2),
                      tax_gst: taxGst,
                      stock: firstBatch.stock || '',
                      expiry: convertDateFormat(firstBatch.exp_date) || '',
                      hsn_code: firstPack.hsn_code || '',
                      amount: amount,
                      _needsDataLoad: false,
                    };
                  },
                );

                // Calculate composition totals and update slot-level fields
                const totals = calculateCompositionTotals(updatedCompItems);
                return {
                  ...slot,
                  composition_items: updatedCompItems,
                  rate: totals.totalRate,
                  discount: totals.totalDiscount,
                  tax_gst: totals.totalGstAmount,
                  mrp: totals.totalMrp,
                  amount: totals.totalAmount,
                };
              });

              return {...prev, slots: updatedSlots};
            });
          } catch (err) {
            console.error(
              `Error loading data for composition item ${item.compItemId}:`,
              err,
            );
          }
        }

        // After all composition items are loaded, recalculate totals for all composition slots
        if (compItemsNeedingUpdate.length > 0) {
          setInitialFormValues(prev => {
            const updatedSlots = prev.slots.map(slot => {
              if (
                slot.is_composition &&
                Array.isArray(slot.composition_items)
              ) {
                const totals = calculateCompositionTotals(
                  slot.composition_items,
                );
                return {
                  ...slot,
                  rate: totals.totalRate,
                  discount: totals.totalDiscount,
                  tax_gst: totals.totalGstAmount,
                  mrp: totals.totalMrp,
                  amount: totals.totalAmount,
                };
              }
              return slot;
            });

            // Calculate bill totals after updating composition slots
            const billTotals = calculateTotals(updatedSlots);
            return {
              ...prev,
              slots: updatedSlots,
              amount: billTotals.amount,
              discount_amount: billTotals.discount_amount,
              total_tax: billTotals.total_tax,
              final_amount: billTotals.final_amount,
            };
          });
        }

        // Also recalculate totals if single medicines were updated
        if (slotsNeedingUpdate.length > 0) {
          setInitialFormValues(prev => {
            const billTotals = calculateTotals(prev.slots);
            return {
              ...prev,
              amount: billTotals.amount,
              discount_amount: billTotals.discount_amount,
              total_tax: billTotals.total_tax,
              final_amount: billTotals.final_amount,
            };
          });
        }
      } catch (error) {
        console.error('Error in loadMedicineData:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMedicineData();
  }, [initialFormValues.slots, calculateTotals, calculateCompositionTotals]);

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
              innerRef={formRef}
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
                dirty,
              }) => {
                markFormDirty(dirty);
                // ===== Helpers for slots =====
                const syncSlotDerived = updatedSlots => {
                  const next = updatedSlots.map(s => {
                    const {amount, rate, mrp} = calculateSlotAmount(s);
                    return {...s, amount, rate, mrp};
                  });
                  setFieldValue('slots', next);
                  const totals = calculateTotals(next);

                  // Add courier amount to final_amount if enabled
                  const courierAmt = values.is_courier_enabled
                    ? parseFloat(values.courier_amount || '0') || 0
                    : 0;
                  const finalTotalWithCourier =
                    (parseFloat(totals.final_amount) || 0) + courierAmt;

                  Object.keys(totals).forEach(key => {
                    if (key === 'final_amount') {
                      setFieldValue(key, finalTotalWithCourier.toFixed(2));
                    } else {
                      setFieldValue(key, totals[key]);
                    }
                  });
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
                          packing_id: '',
                          packing_name: '',
                          packings: [],
                          batch_id: '',
                          batch_no: '',
                          batches: [],
                          hsn_code: '',
                          mrp: '',
                          qty: '1',
                          prescribe_qty: '',
                          stock: '',
                          expiry: '',
                          // Composition fields
                          is_composition: false,
                          composition_name: '',
                          composition_items: [],
                          prescription_medicine_id: '',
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

                    const updatedSlot = {...slot, [field]: value};

                    // Handle is_loose toggle - update rate based on loose_rate or regular rate
                    if (field === 'is_loose' && slot?.category === 'Medicine') {
                      const selectedBatch = slot.batches?.find(
                        b => String(b.id) === String(slot.batch_id),
                      );
                      if (selectedBatch) {
                        const rateValue = value
                          ? selectedBatch.loose_rate
                          : selectedBatch.mrp || 0;
                        // console.log('rateValue', rateValue);
                        const newRate = Number.parseFloat(rateValue) || 0;
                        updatedSlot.rate = String(newRate);
                      }
                    }

                    if (
                      (field === 'rate' || field === 'tax_gst') &&
                      slot?.category === 'Medicine'
                    ) {
                      const rate =
                        field === 'rate'
                          ? Number.parseFloat(value) || 0
                          : Number.parseFloat(slot.rate) || 0;
                      const taxGst =
                        field === 'tax_gst'
                          ? Number.parseFloat(value) || 0
                          : Number.parseFloat(slot.tax_gst) || 0;

                      // Calculate GST amount on rate
                      const gstAmount = (rate * taxGst) / 100;
                      // MRP = Rate + GST Amount
                      const mrp = rate + gstAmount;
                      updatedSlot.mrp = mrp.toFixed(2);
                    }
                    return updatedSlot;
                  });
                  syncSlotDerived(updated);
                };

                const patchSlotFields = (slotId, payload) => {
                  const updated = values.slots.map(slot => {
                    if (slot.id !== slotId) return slot;

                    const updatedSlot = {...slot, ...payload};

                    // Auto-calculate MRP when rate or tax_gst changes for medicines
                    if (
                      (payload.rate || payload.tax_gst) &&
                      slot?.category === 'Medicine'
                    ) {
                      const rate =
                        payload.rate !== undefined
                          ? Number.parseFloat(payload.rate) || 0
                          : Number.parseFloat(slot.rate) || 0;
                      const taxGst =
                        payload.tax_gst !== undefined
                          ? Number.parseFloat(payload.tax_gst) || 0
                          : Number.parseFloat(slot.tax_gst) || 0;

                      // Calculate GST amount on rate
                      const gstAmount = (rate * taxGst) / 100;
                      // MRP = Rate + GST Amount
                      const mrp = rate + gstAmount;
                      updatedSlot.mrp = mrp.toFixed(2);
                    }

                    return updatedSlot;
                  });
                  syncSlotDerived(updated);
                };

                const getTaxGstId = gstPercentage => {
                  if (!gstPercentage && gstPercentage !== 0) return '';
                  const found = taxPercentages.find(
                    t =>
                      parseFloat(t.id) === parseFloat(gstPercentage) ||
                      parseFloat(t.name) === parseFloat(gstPercentage),
                  );
                  return found ? found.id : gstPercentage;
                };

                const handleMedicineSelect = async (
                  slotId,
                  selected,
                  options = {},
                ) => {
                  const slotRef = values.slots.find(s => s.id === slotId) || {};
                  if (slotRef.medicine_id && !selected?.id) return;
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
                    // console.log('companies', companies);
                    const firstCompany = companies[0] || {};

                    // Fetch packs for first company if available
                    let packsData = {
                      packing_id: '',
                      packing_name: '',
                      packings: [],
                      batch_id: '',
                      batch_no: '',
                      batches: [],
                      rate: '',
                      mrp: '',
                      tax_gst: '',
                      stock: '',
                      expiry: '',
                      hsn_code: '',
                    };

                    if (firstCompany.id) {
                      const packs = await fetchMedicinePacks(
                        firstCompany.id,
                        selected.id,
                      );
                      const firstPack = packs[0] || {};
                      const batches = Array.isArray(firstPack.batch)
                        ? firstPack.batch
                        : [];
                      const firstBatch = batches[0] || {};

                      packsData = {
                        packings: packs,
                        packing_id: firstPack.id ? String(firstPack.id) : '',
                        packing_name: firstPack.name || '',
                        batches: batches,
                        batch_id: firstBatch.id ? String(firstBatch.id) : '',
                        batch_no: firstBatch.batch_no || '',
                        rate: firstBatch.mrp || '',
                        mrp: firstBatch.mrp || '',
                        tax_gst: getTaxGstId(firstBatch.gst_percentage),
                        stock: firstBatch.stock || '',
                        expiry: convertDateFormat(firstBatch.exp_date) || '',
                        hsn_code: firstPack.hsn_code || '',
                      };
                    }

                    patchSlotFields(slotId, {
                      medicine_id: selected.id,
                      medicine_name: selected.name || '',
                      medicine_type: medTypeRef,
                      barcode: options.isBarcode
                        ? selected.barcode_no ||
                          selected.barcode ||
                          selected.name ||
                          ''
                        : slotRef.barcode || '',
                      companies: companies,
                      company_id: firstCompany.id
                        ? String(firstCompany.id)
                        : '',
                      company_name: firstCompany.name || '',
                      ...packsData,
                    });
                  } else {
                    if (slotRef.medicine_id) return;
                    AlertError('Error', 'Please Select a medicine');
                  }
                };

                const handleCompanyChange = async (slotId, companyId) => {
                  if (!companyId) {
                    patchSlotFields(slotId, {
                      packings: [],
                      packing_id: '',
                      packing_name: '',
                      batches: [],
                      batch_id: '',
                      batch_no: '',
                    });
                    return;
                  }
                  const slotRef = values.slots.find(s => s.id === slotId) || {};
                  const packs = await fetchMedicinePacks(
                    companyId,
                    slotRef.medicine_id,
                  );
                  const firstPack = packs[0] || {};
                  const batches = Array.isArray(firstPack.batch)
                    ? firstPack.batch
                    : [];
                  const firstBatch = batches[0] || {};

                  const rate = firstBatch.mrp || '';
                  const taxGst = getTaxGstId(firstBatch.gst_percentage);

                  // Calculate MRP and Amount
                  const rateNum = parseFloat(rate) || 0;
                  const taxGstNum = parseFloat(taxGst) || 0;
                  const gstAmount = (rateNum * taxGstNum) / 100;
                  const mrp = rateNum + gstAmount;
                  const qty = parseInt(slotRef.qty) || 0;
                  const amount = (mrp * qty).toFixed(2);

                  patchSlotFields(slotId, {
                    packings: packs,
                    packing_id: firstPack.id ? String(firstPack.id) : '',
                    packing_name: firstPack.name || '',
                    hsn_code: firstPack.hsn_code || '',
                    batches: batches,
                    batch_id: firstBatch.id ? String(firstBatch.id) : '',
                    batch_no: firstBatch.batch_no || '',
                    rate: rate,
                    mrp: mrp.toFixed(2),
                    tax_gst: taxGst,
                    stock: firstBatch.stock || '',
                    expiry: convertDateFormat(firstBatch.exp_date) || '',
                    amount: amount,
                  });
                };

                const handlePackingChange = (slotId, packingId) => {
                  const slot = values.slots.find(s => s.id === slotId);
                  if (!slot) return;

                  const selectedPack = slot.packings?.find(
                    p => String(p.id) === String(packingId),
                  );
                  if (!selectedPack) return;

                  const batches = Array.isArray(selectedPack.batch)
                    ? selectedPack.batch
                    : [];
                  const firstBatch = batches[0] || {};
                  const isBatchLoosed = firstBatch?.is_loosed || false;

                  patchSlotFields(slotId, {
                    packing_id: packingId,
                    packing_name: selectedPack.name || '',
                    batches: batches,
                    batch_id: firstBatch.id ? String(firstBatch.id) : '',
                    batch_no: firstBatch.batch_no || '',
                    rate: firstBatch.mrp || '',
                    mrp: firstBatch.mrp || '',
                    tax_gst: getTaxGstId(firstBatch.gst_percentage),
                    stock: firstBatch.stock || '',
                    expiry: convertDateFormat(firstBatch.exp_date) || '',
                    is_loose: isBatchLoosed ? true : false,
                  });
                };

                const handleBatchChange = (slotId, batchId) => {
                  const slot = values.slots.find(s => s.id === slotId);
                  if (!slot) return;

                  const selectedBatch = slot.batches?.find(
                    b => String(b.id) === String(batchId),
                  );
                  if (!selectedBatch) return;

                  const isBatchLoosed = selectedBatch?.is_loosed || false;

                  patchSlotFields(slotId, {
                    batch_id: batchId,
                    batch_no: selectedBatch.batch_no || '',
                    rate: selectedBatch.mrp || '',
                    mrp: selectedBatch.mrp || '',
                    tax_gst: getTaxGstId(selectedBatch.gst_percentage),
                    stock: selectedBatch.stock || '',
                    expiry: convertDateFormat(selectedBatch.exp_date) || '',
                    is_loose: isBatchLoosed ? true : false,
                  });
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

                const updateCompositionItem = (
                  slotId,
                  compItemId,
                  field,
                  value,
                ) => {
                  const updated = values.slots.map(slot => {
                    if (slot.id !== slotId) return slot;

                    const nextItems = (slot.composition_items || []).map(
                      item => {
                        if (item.id !== compItemId) return item;

                        const updatedItem = {...item, [field]: value};

                        // Calculate MRP and Amount when rate, tax_gst, or qty changes
                        if (
                          field === 'rate' ||
                          field === 'tax_gst' ||
                          field === 'qty'
                        ) {
                          const rate =
                            parseFloat(field === 'rate' ? value : item.rate) ||
                            0;
                          const taxGst =
                            parseFloat(
                              field === 'tax_gst' ? value : item.tax_gst,
                            ) || 0;
                          const qty =
                            parseFloat(field === 'qty' ? value : item.qty) || 0;

                          // Calculate MRP = Rate + (Rate * GST%)
                          const gstAmount = (rate * taxGst) / 100;
                          const mrp = rate + gstAmount;
                          updatedItem.mrp = mrp.toFixed(2);

                          // Calculate Amount = MRP * Qty
                          const amount = mrp * qty;
                          updatedItem.amount = amount.toFixed(2);
                        }

                        return updatedItem;
                      },
                    );

                    // Calculate composition totals and update slot-level fields
                    const totals = calculateCompositionTotals(nextItems);
                    return {
                      ...slot,
                      composition_items: nextItems,
                      rate: totals.totalRate,
                      discount: totals.totalDiscount,
                      tax_gst: totals.totalGstAmount,
                      mrp: totals.totalMrp,
                      amount: totals.totalAmount,
                    };
                  });
                  setFieldValue('slots', updated);

                  // Recalculate bill totals after updating composition items
                  const billTotals = calculateTotals(updated);
                  const courierAmt = values.is_courier_enabled
                    ? parseFloat(values.courier_amount || '0') || 0
                    : 0;
                  const finalTotalWithCourier =
                    (parseFloat(billTotals.final_amount) || 0) + courierAmt;

                  setFieldValue('amount', billTotals.amount);
                  setFieldValue('discount_amount', billTotals.discount_amount);
                  setFieldValue('total_tax', billTotals.total_tax);
                  setFieldValue(
                    'final_amount',
                    finalTotalWithCourier.toFixed(2),
                  );
                };

                const patchCompositionItemFields = (
                  slotId,
                  compItemId,
                  updates,
                ) => {
                  const updated = values.slots.map(slot => {
                    if (slot.id !== slotId) return slot;

                    const nextItems = (slot.composition_items || []).map(
                      item => {
                        if (item.id !== compItemId) return item;

                        const updatedItem = {...item, ...updates};

                        // Calculate MRP and Amount when rate or tax_gst is in updates
                        if (
                          updates.rate !== undefined ||
                          updates.tax_gst !== undefined
                        ) {
                          const rate = parseFloat(updatedItem.rate) || 0;
                          const taxGst = parseFloat(updatedItem.tax_gst) || 0;
                          const qty = parseFloat(updatedItem.qty) || 0;

                          // Calculate MRP = Rate + (Rate * GST%)
                          const gstAmount = (rate * taxGst) / 100;
                          const mrp = rate + gstAmount;
                          updatedItem.mrp = mrp.toFixed(2);

                          // Calculate Amount = MRP * Qty
                          const amount = mrp * qty;
                          updatedItem.amount = amount.toFixed(2);
                        }

                        return updatedItem;
                      },
                    );

                    // Calculate composition totals and update slot-level fields
                    const totals = calculateCompositionTotals(nextItems);
                    return {
                      ...slot,
                      composition_items: nextItems,
                      rate: totals.totalRate,
                      discount: totals.totalDiscount,
                      tax_gst: totals.totalGstAmount,
                      mrp: totals.totalMrp,
                      amount: totals.totalAmount,
                    };
                  });
                  setFieldValue('slots', updated);

                  // Recalculate bill totals after updating composition items
                  const billTotals = calculateTotals(updated);
                  const courierAmt = values.is_courier_enabled
                    ? parseFloat(values.courier_amount || '0') || 0
                    : 0;
                  const finalTotalWithCourier =
                    (parseFloat(billTotals.final_amount) || 0) + courierAmt;

                  setFieldValue('amount', billTotals.amount);
                  setFieldValue('discount_amount', billTotals.discount_amount);
                  setFieldValue('total_tax', billTotals.total_tax);
                  setFieldValue(
                    'final_amount',
                    finalTotalWithCourier.toFixed(2),
                  );
                };

                const handleCompositionMedicineSelect = async (
                  slotId,
                  compItemId,
                  selected,
                  options = {},
                ) => {
                  const slotRef = values.slots.find(s => s.id === slotId) || {};
                  const compItem =
                    (slotRef.composition_items || []).find(
                      c => c.id === compItemId,
                    ) || {};

                  if (selected?.id) {
                    const companies = Array.isArray(selected.companies)
                      ? selected.companies
                      : [];
                    const firstCompany = companies[0] || {};

                    let packsData = {
                      packing_id: '',
                      packing_name: '',
                      packings: [],
                      batch_id: '',
                      batch_no: '',
                      batches: [],
                      rate: '',
                      mrp: '',
                      tax_gst: '',
                      stock: '',
                      expiry: '',
                      hsn_code: '',
                    };

                    if (firstCompany.id) {
                      const packs = await fetchMedicinePacks(
                        firstCompany.id,
                        selected.id,
                      );
                      const firstPack = packs[0] || {};
                      const batches = Array.isArray(firstPack.batch)
                        ? firstPack.batch
                        : [];
                      const firstBatch = batches[0] || {};

                      packsData = {
                        packings: packs,
                        packing_id: firstPack.id ? String(firstPack.id) : '',
                        packing_name: firstPack.name || '',
                        batches: batches,
                        batch_id: firstBatch.id ? String(firstBatch.id) : '',
                        batch_no: firstBatch.batch_no || '',
                        rate: firstBatch.mrp || '',
                        mrp: firstBatch.mrp || '',
                        tax_gst: getTaxGstId(firstBatch.gst_percentage),
                        stock: firstBatch.stock || '',
                        expiry: convertDateFormat(firstBatch.exp_date) || '',
                        hsn_code: firstPack.hsn_code || '',
                      };
                    }

                    patchCompositionItemFields(slotId, compItemId, {
                      medicine_id: selected.id,
                      name: selected.name || '',
                      medicine_type_id:
                        selected.medicine_type_id ||
                        selected.medicine_type ||
                        '',
                      companies: companies,
                      company_id: firstCompany.id
                        ? String(firstCompany.id)
                        : '',
                      company_name: firstCompany.name || '',
                      ...packsData,
                    });
                  }
                };

                const handleCompositionCompanyChange = async (
                  slotId,
                  compItemId,
                  companyId,
                ) => {
                  if (!companyId) {
                    patchCompositionItemFields(slotId, compItemId, {
                      packings: [],
                      packing_id: '',
                      packing_name: '',
                      batches: [],
                      batch_id: '',
                      batch_no: '',
                    });
                    return;
                  }

                  const slotRef = values.slots.find(s => s.id === slotId) || {};
                  const compItem =
                    (slotRef.composition_items || []).find(
                      c => c.id === compItemId,
                    ) || {};

                  const packs = await fetchMedicinePacks(
                    companyId,
                    compItem.medicine_id,
                  );
                  const firstPack = packs[0] || {};
                  const batches = Array.isArray(firstPack.batch)
                    ? firstPack.batch
                    : [];
                  const firstBatch = batches[0] || {};

                  patchCompositionItemFields(slotId, compItemId, {
                    packings: packs,
                    packing_id: firstPack.id ? String(firstPack.id) : '',
                    packing_name: firstPack.name || '',
                    hsn_code: firstPack.hsn_code || '',
                    batches: batches,
                    batch_id: firstBatch.id ? String(firstBatch.id) : '',
                    batch_no: firstBatch.batch_no || '',
                    rate: firstBatch.mrp || '',
                    mrp: firstBatch.mrp || '',
                    tax_gst: getTaxGstId(firstBatch.gst_percentage),
                    stock: firstBatch.stock || '',
                    expiry: convertDateFormat(firstBatch.exp_date) || '',
                  });
                };

                const handleCompositionPackingChange = (
                  slotId,
                  compItemId,
                  packingId,
                ) => {
                  const slotRef = values.slots.find(s => s.id === slotId) || {};
                  const compItem =
                    (slotRef.composition_items || []).find(
                      c => c.id === compItemId,
                    ) || {};

                  const selectedPack = (compItem.packings || []).find(
                    p => String(p.id) === String(packingId),
                  );
                  if (!selectedPack) return;

                  const batches = Array.isArray(selectedPack.batch)
                    ? selectedPack.batch
                    : [];
                  const firstBatch = batches[0] || {};

                  patchCompositionItemFields(slotId, compItemId, {
                    packing_id: packingId,
                    packing_name: selectedPack.name || '',
                    batches: batches,
                    batch_id: firstBatch.id ? String(firstBatch.id) : '',
                    batch_no: firstBatch.batch_no || '',
                    rate: firstBatch.mrp || '',
                    mrp: firstBatch.mrp || '',
                    tax_gst: getTaxGstId(firstBatch.gst_percentage),
                    stock: firstBatch.stock || '',
                    expiry: convertDateFormat(firstBatch.exp_date) || '',
                  });
                };

                const handleCompositionBatchChange = (
                  slotId,
                  compItemId,
                  batchId,
                ) => {
                  const slotRef = values.slots.find(s => s.id === slotId) || {};
                  const compItem =
                    (slotRef.composition_items || []).find(
                      c => c.id === compItemId,
                    ) || {};

                  const selectedBatch = (compItem.batches || []).find(
                    b => String(b.id) === String(batchId),
                  );
                  if (!selectedBatch) return;

                  patchCompositionItemFields(slotId, compItemId, {
                    batch_id: batchId,
                    batch_no: selectedBatch.batch_no || '',
                    rate: selectedBatch.mrp || '',
                    mrp: selectedBatch.mrp || '',
                    tax_gst: getTaxGstId(selectedBatch.gst_percentage),
                    stock: selectedBatch.stock || '',
                    expiry: convertDateFormat(selectedBatch.exp_date) || '',
                  });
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

                const updateCourierAmount = (
                  courierCharge,
                  courierGst,
                  isEnabled,
                ) => {
                  if (!isEnabled) {
                    setFieldValue('courier_amount', '0.00');
                    return;
                  }
                  const base = parseFloat(courierCharge) || 0;
                  const gst = parseFloat(courierGst) || 0;
                  const gstAmount = (base * gst) / 100;
                  const totalCourier = base + gstAmount;
                  const newCourierAmount = totalCourier.toFixed(2);
                  setFieldValue('courier_amount', newCourierAmount);

                  // Recalculate final_amount with new courier amount
                  const totals = calculateTotals(values.slots);
                  const finalTotalWithCourier =
                    (parseFloat(totals.final_amount) || 0) +
                    parseFloat(newCourierAmount);
                  setFieldValue(
                    'final_amount',
                    finalTotalWithCourier.toFixed(2),
                  );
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

                    {/* Existing Bills Section */}
                    {existingBills && existingBills.length > 0 && (
                      <View
                        style={{
                          marginTop: scale(12),
                          paddingHorizontal: scale(16),
                          marginBottom: scale(8),
                        }}>
                        <Text
                          style={{
                            fontSize: scale.font(12),
                            color: Colors.Red,
                            fontWeight: '600',
                            marginBottom: scale(8),
                          }}>
                          {existingBills.length > 1
                            ? `${existingBills.length} Bills Already Created`
                            : 'Bill Already Created'}
                        </Text>
                        {/* <ScrollView
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={styles.tabScrollContainer}>
                          <View style={styles.tabContainer}>
                            {existingBills.map((bill, idx) => (
                              <TouchableOpacity
                                key={bill.id || idx}
                                style={[
                                  styles.tab,
                                  {
                                    backgroundColor: '#FFEBEE',
                                    borderColor: Colors.Red,
                                  },
                                ]}>
                                <Text
                                  style={[styles.tabText, {color: Colors.Red}]}>
                                  {bill.invoice_number || `Bill #${idx + 1}`}
                                </Text>
                              </TouchableOpacity>
                            ))}
                          </View>
                        </ScrollView> */}
                      </View>
                    )}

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

                          // Auto-fill billing address from patient object
                          if (patient?.address) {
                            setFieldValue(
                              'billing_address_line1',
                              patient.address?.addressline1 || '',
                            );
                            setFieldValue(
                              'billing_address_line2',
                              patient.address?.addressline2 || '',
                            );
                            setFieldValue(
                              'billing_city',
                              patient.address?.city_name || '',
                            );
                            setFieldValue(
                              'billing_city_id',
                              patient.address?.city_id || '',
                            );
                            setFieldValue(
                              'billing_state',
                              patient.address?.state_name || '',
                            );
                            setFieldValue(
                              'billing_state_id',
                              patient.address?.state_id || '',
                            );
                            setFieldValue(
                              'billing_country',
                              patient.address?.country_name || '',
                            );
                            setFieldValue(
                              'billing_country_id',
                              patient.address?.country_id || '',
                            );
                            if (patient.address?.country_id) {
                              fetchStates(
                                patient.address.country_id,
                                'billing',
                              );
                            }
                          }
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

                    {/* ==== BILLING ADDRESS & GST DETAILS (only for Medicine) ==== */}
                    {activeTab === 'Medicine' && (
                      <View style={styles.slotContainer}>
                        {/* Billing Address Section */}
                        <View style={{marginBottom: scale(16)}}>
                          <Text style={styles.label}>Billing Address</Text>
                          <FloatingInputApp
                            placeholder="Address Line 1"
                            value={values.billing_address_line1}
                            onChangeText={handleChange('billing_address_line1')}
                            marginTop={scale(12)}
                          />
                          <FloatingInputApp
                            placeholder="Address Line 2"
                            value={values.billing_address_line2}
                            onChangeText={handleChange('billing_address_line2')}
                            marginTop={scale(12)}
                          />
                          <View
                            style={{
                              flexDirection: 'row',
                              marginTop: scale(12),
                            }}>
                            <View style={{flex: 1}}>
                              <CityAutocomplete
                                title="City"
                                value={values.billing_city}
                                onSelectCity={city =>
                                  handleCitySelect(
                                    city,
                                    'billing',
                                    setFieldValue,
                                  )
                                }
                              />
                            </View>
                          </View>
                          <View style={[styles.row, {marginTop: scale(12)}]}>
                            <View
                              style={[styles.flex, {marginRight: scale(8)}]}>
                              <FloatingDropdownApp
                                placeholder="State"
                                data={billingStates}
                                selectedValue={values.billing_state_id}
                                onValueChange={value =>
                                  setFieldValue('billing_state_id', value)
                                }
                                disabled={true}
                              />
                            </View>
                            <View style={styles.flex}>
                              <FloatingDropdownApp
                                placeholder="Country"
                                data={countries}
                                selectedValue={values.billing_country_id}
                                onValueChange={value => {
                                  setFieldValue('billing_country_id', value);
                                  fetchStates(value, 'billing');
                                }}
                                disabled={true}
                              />
                            </View>
                          </View>
                        </View>

                        {/* GST Details Section */}
                        <View
                          style={{
                            borderTopWidth: 1,
                            borderTopColor: Colors.GrayWhite,
                            paddingTop: scale(16),
                          }}>
                          <Text style={styles.label}>GST Details</Text>
                          <FloatingInputApp
                            placeholder="Company Name"
                            value={values.gst_company_name}
                            onChangeText={handleChange('gst_company_name')}
                            marginTop={scale(12)}
                          />
                          <Text style={[styles.label, {marginTop: scale(16)}]}>
                            GST Type *
                          </Text>
                          <RadioButtonGroup
                            items={[
                              {id: '1', name: 'SGST/CGST', value: '1'},
                              {id: '2', name: 'IGST', value: '2'},
                            ]}
                            selectedValue={values.gst_type}
                            onSelectionChange={v =>
                              setFieldValue('gst_type', v)
                            }
                            horizontal={true}
                            showRadioIcon={false}
                          />
                          <FloatingInputApp
                            placeholder="GST No"
                            value={values.gst_number}
                            onChangeText={handleChange('gst_number')}
                            marginTop={scale(12)}
                          />
                        </View>
                      </View>
                    )}

                    {/* ==== COURIER & DELIVERY (only for Medicine) ==== */}
                    {activeTab === 'Medicine' && (
                      <View style={styles.slotContainer}>
                        {/* Header with toggle */}
                        <View
                          style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: scale(12),
                          }}>
                          <Text style={styles.label}>Courier & Delivery</Text>
                          <Switch
                            value={values.is_courier_enabled}
                            onValueChange={v => {
                              setFieldValue('is_courier_enabled', v);
                              if (!v) {
                                setFieldValue('courier_amount', '0.00');
                                // Recalculate totals without courier
                                const totals = calculateTotals(values.slots);
                                Object.keys(totals).forEach(key =>
                                  setFieldValue(key, totals[key]),
                                );
                              } else {
                                // Recalculate totals with courier already calculated
                                const totals = calculateTotals(values.slots);
                                const courierAmt =
                                  parseFloat(values.courier_amount || '0') || 0;
                                const finalTotalWithCourier =
                                  (parseFloat(totals.final_amount) || 0) +
                                  courierAmt;
                                Object.keys(totals).forEach(key => {
                                  if (key === 'final_amount') {
                                    setFieldValue(
                                      key,
                                      finalTotalWithCourier.toFixed(2),
                                    );
                                  } else {
                                    setFieldValue(key, totals[key]);
                                  }
                                });
                              }
                            }}
                            trackColor={{
                              false: '#D1D5DB',
                              true: Colors.LogoColor,
                            }}
                            thumbColor={'#FFFFFF'}
                          />
                        </View>

                        {!values.is_courier_enabled ? (
                          <Text
                            style={{
                              fontSize: scale.font(12),
                              color: Colors.Gray,
                              fontStyle: 'italic',
                            }}>
                            Turn ON to add courier charges
                          </Text>
                        ) : (
                          <>
                            {/* Same as Billing Address toggle */}
                            <View
                              style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: scale(12),
                                paddingBottom: scale(12),
                                borderBottomWidth: 1,
                                borderBottomColor: Colors.GrayWhite,
                              }}>
                              <Text
                                style={{
                                  fontSize: scale.font(14),
                                  color: Colors.Black,
                                }}>
                                Same as Billing Address
                              </Text>
                              <Switch
                                value={values.courier_same_as_billing}
                                onValueChange={v => {
                                  setFieldValue('courier_same_as_billing', v);
                                  if (v) {
                                    setFieldValue(
                                      'courier_address_line1',
                                      values.billing_address_line1,
                                    );
                                    setFieldValue(
                                      'courier_address_line2',
                                      values.billing_address_line2,
                                    );
                                    setFieldValue(
                                      'courier_city',
                                      values.billing_city,
                                    );
                                    setFieldValue(
                                      'courier_city_id',
                                      values.billing_city_id,
                                    );
                                    setFieldValue(
                                      'courier_state',
                                      values.billing_state,
                                    );
                                    setFieldValue(
                                      'courier_state_id',
                                      values.billing_state_id,
                                    );
                                    setFieldValue(
                                      'courier_country',
                                      values.billing_country,
                                    );
                                    setFieldValue(
                                      'courier_country_id',
                                      values.billing_country_id,
                                    );
                                    setCourierStates(billingStates);
                                  }
                                }}
                                trackColor={{
                                  false: '#D1D5DB',
                                  true: Colors.LogoColor,
                                }}
                                thumbColor={'#FFFFFF'}
                              />
                            </View>

                            {/* Courier Address Fields */}
                            <View style={{marginBottom: scale(12)}}>
                              <FloatingInputApp
                                placeholder="Address Line 1"
                                value={values.courier_address_line1}
                                onChangeText={handleChange(
                                  'courier_address_line1',
                                )}
                                editable={!values.courier_same_as_billing}
                                marginTop={scale(12)}
                              />
                              <FloatingInputApp
                                placeholder="Address Line 2"
                                value={values.courier_address_line2}
                                onChangeText={handleChange(
                                  'courier_address_line2',
                                )}
                                editable={!values.courier_same_as_billing}
                                marginTop={scale(12)}
                              />
                              <View
                                style={{
                                  flexDirection: 'row',
                                  marginTop: scale(12),
                                }}>
                                <View style={{flex: 1}}>
                                  <CityAutocomplete
                                    title="City"
                                    value={values.courier_city}
                                    onSelectCity={city =>
                                      handleCitySelect(
                                        city,
                                        'courier',
                                        setFieldValue,
                                      )
                                    }
                                    editable={!values.courier_same_as_billing}
                                  />
                                </View>
                              </View>
                              <View
                                style={[styles.row, {marginTop: scale(12)}]}>
                                <View
                                  style={[
                                    styles.flex,
                                    {marginRight: scale(8)},
                                  ]}>
                                  <FloatingDropdownApp
                                    placeholder="State"
                                    data={courierStates}
                                    selectedValue={values.courier_state_id}
                                    onValueChange={value =>
                                      setFieldValue('courier_state_id', value)
                                    }
                                    disabled={true}
                                  />
                                </View>
                                <View style={styles.flex}>
                                  <FloatingDropdownApp
                                    placeholder="Country"
                                    data={countries}
                                    selectedValue={values.courier_country_id}
                                    onValueChange={value => {
                                      setFieldValue(
                                        'courier_country_id',
                                        value,
                                      );
                                      fetchStates(value, 'courier');
                                    }}
                                    disabled={true}
                                  />
                                </View>
                              </View>
                            </View>

                            {/* Courier Charges Row */}
                            <View style={styles.row}>
                              <View
                                style={[styles.flex, {marginRight: scale(8)}]}>
                                <FloatingInputApp
                                  placeholder="Charge"
                                  value={values.courier_charge}
                                  onChangeText={val => {
                                    handleChange('courier_charge')(val);
                                    updateCourierAmount(
                                      val,
                                      values.courier_gst,
                                      values.is_courier_enabled,
                                    );
                                  }}
                                  keyboardType="numeric"
                                  marginTop={scale(12)}
                                />
                              </View>
                              <View
                                style={[styles.flex, {marginRight: scale(8)}]}>
                                <FloatingInputApp
                                  placeholder="GST"
                                  value={values.courier_gst}
                                  onChangeText={val => {
                                    handleChange('courier_gst')(val);
                                    updateCourierAmount(
                                      values.courier_charge,
                                      val,
                                      values.is_courier_enabled,
                                    );
                                  }}
                                  keyboardType="numeric"
                                  marginTop={scale(12)}
                                />
                              </View>
                              <View style={styles.flex}>
                                <FloatingInputApp
                                  placeholder="Amount"
                                  value={values.courier_amount}
                                  editable={false}
                                  marginTop={scale(12)}
                                />
                              </View>
                            </View>
                          </>
                        )}
                      </View>
                    )}

                    {/* Slots - show only active tab category */}
                    {values.slots
                      .filter(s => s.category === activeTab)
                      .map((slot, index) => {
                        const selectedBatch = slot.batches?.find(
                          b => String(b.id) === String(slot.batch_id),
                        );
                        const isBatchLoosed = selectedBatch?.is_loosed || false;

                        return (
                          <View key={slot.id} style={styles.slotContainer}>
                            <View style={styles.slotHeader}>
                              <Text style={[styles.slotTitle, {flex: 1}]}>
                                Slot {index + 1}
                              </Text>
                              {slot.category === 'Medicine' &&
                                slot.is_composition === false &&
                                !isBatchLoosed && (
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
                                      trackColor={{
                                        false: '#D1D5DB',
                                        true: Colors.LogoColor,
                                      }}
                                      thumbColor={'#FFFFFF'}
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
                                        updateSlotField(
                                          slot.id,
                                          'tax_gst',
                                          value,
                                        )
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
                            ) : slot.category === 'Consulting' ? (
                              <>
                                <FloatingInputApp
                                  placeholder="Consulting Amount"
                                  value={slot.amount}
                                  onChangeText={value =>
                                    updateSlotField(slot.id, 'amount', value)
                                  }
                                  keyboardType="numeric"
                                  marginTop={scale(12)}
                                />
                              </>
                            ) : (
                              <>
                                {/* Medicine Section: Reusable UI for both single and composition */}
                                {slot.is_composition ? (
                                  <>
                                    {/* Composition Card - ONE card for the slot */}
                                    <View
                                      style={{
                                        backgroundColor: '#F0F9FF',
                                        padding: scale(12),
                                        borderRadius: scale(8),
                                        marginBottom: scale(12),
                                      }}>
                                      <View
                                        style={{
                                          flexDirection: 'row',
                                          alignItems: 'center',
                                          marginBottom: scale(8),
                                        }}>
                                        <Text
                                          style={{
                                            fontSize: scale.font(16),
                                            fontWeight: '600',
                                            color: Colors.LogoColor,
                                            flex: 1,
                                          }}>
                                          {slot.composition_name ||
                                            'Composition'}
                                        </Text>
                                        <View
                                          style={{
                                            backgroundColor: Colors.LogoColor,
                                            paddingHorizontal: scale(8),
                                            paddingVertical: scale(4),
                                            borderRadius: scale(4),
                                          }}>
                                          <Text
                                            style={{
                                              fontSize: scale.font(10),
                                              color: '#fff',
                                              fontWeight: '600',
                                            }}>
                                            COMPOSITION
                                          </Text>
                                        </View>
                                      </View>
                                    </View>

                                    {/* Render each composition item as a medicine row */}
                                    {(slot.composition_items || []).map(
                                      (compItem, compIdx) => {
                                        const renderMedicineRow = () => {
                                          return (
                                            <View
                                              key={compItem.id}
                                              style={{
                                                borderWidth: 1,
                                                borderColor: Colors.GrayWhite,
                                                borderRadius: scale(8),
                                                padding: scale(12),
                                                marginBottom: scale(12),
                                                backgroundColor: '#FAFAFA',
                                              }}>
                                              <Text
                                                style={{
                                                  fontSize: scale.font(12),
                                                  color: Colors.Gray,
                                                  marginBottom: scale(8),
                                                  fontWeight: '600',
                                                }}>
                                                Medicine {compIdx + 1}
                                              </Text>

                                              {/* Medicine Name - Autocomplete */}
                                              <View style={styles.row}>
                                                <View style={styles.flex}>
                                                  <Autocomplete
                                                    placeholder="By Medicine"
                                                    searchKey="name"
                                                    value={compItem.name || ''}
                                                    onSelectItem={item =>
                                                      handleCompositionMedicineSelect(
                                                        slot.id,
                                                        compItem.id,
                                                        item,
                                                      )
                                                    }
                                                    zIndex={2000}
                                                    endpoint="/setting/medicine"
                                                    clearInput={false}
                                                  />
                                                </View>
                                              </View>

                                              {/* Company */}
                                              <View style={styles.row}>
                                                <View style={[styles.flex]}>
                                                  <FloatingDropdownApp
                                                    data={medicineTypes || []}
                                                    selectedValue={
                                                      compItem.medicine_type_id
                                                    }
                                                    onValueChange={v => {
                                                      updateCompositionItem(
                                                        slot.id,
                                                        compItem.id,
                                                        'medicine_type_id',
                                                        v,
                                                      );
                                                    }}
                                                    placeholder="Type"
                                                    disabled={true}
                                                  />
                                                </View>
                                                <View style={styles.flex}>
                                                  <FloatingDropdownApp
                                                    placeholder="Company"
                                                    data={
                                                      Array.isArray(
                                                        compItem.companies,
                                                      )
                                                        ? compItem.companies
                                                            .filter(
                                                              c => c && c.id,
                                                            )
                                                            .map(c => ({
                                                              id: String(c.id),
                                                              name: c.name,
                                                            }))
                                                        : []
                                                    }
                                                    selectedValue={
                                                      compItem.company_id
                                                    }
                                                    onValueChange={value => {
                                                      const selectedCompany = (
                                                        compItem.companies || []
                                                      ).find(
                                                        c =>
                                                          String(c.id) ===
                                                          String(value),
                                                      );
                                                      patchCompositionItemFields(
                                                        slot.id,
                                                        compItem.id,
                                                        {
                                                          company_id: value,
                                                          company_name:
                                                            selectedCompany?.name ||
                                                            '',
                                                        },
                                                      );
                                                      handleCompositionCompanyChange(
                                                        slot.id,
                                                        compItem.id,
                                                        value,
                                                      );
                                                    }}
                                                  />
                                                </View>
                                              </View>

                                              {/* Packing & Batch (Composition) */}
                                              {!compItem.packing_id ||
                                              (compItem.packings || [])
                                                .length === 0 ? (
                                                <>
                                                  <View style={styles.row}>
                                                    <View style={styles.flex}>
                                                      <FloatingDropdownApp
                                                        placeholder="Packing"
                                                        data={getPackTypeOptionsForType(
                                                          compItem.medicine_type_id,
                                                        )}
                                                        selectedValue={
                                                          compItem.received_packing_type
                                                        }
                                                        onValueChange={value =>
                                                          updateCompositionItem(
                                                            slot.id,
                                                            compItem.id,
                                                            'received_packing_type',
                                                            value,
                                                          )
                                                        }
                                                      />
                                                    </View>
                                                    <View style={styles.flex}>
                                                      <FloatingInputApp
                                                        placeholder="Pack Size"
                                                        value={
                                                          compItem.received_packing_size
                                                        }
                                                        onChangeText={value =>
                                                          updateCompositionItem(
                                                            slot.id,
                                                            compItem.id,
                                                            'received_packing_size',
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
                                                        placeholder="Batch No"
                                                        value={
                                                          compItem.batch_no
                                                        }
                                                        onChangeText={value =>
                                                          updateCompositionItem(
                                                            slot.id,
                                                            compItem.id,
                                                            'batch_no',
                                                            value,
                                                          )
                                                        }
                                                      />
                                                    </View>
                                                    <View
                                                      style={
                                                        styles.flex
                                                      }></View>
                                                  </View>
                                                </>
                                              ) : (
                                                <View style={styles.row}>
                                                  <View style={styles.flex}>
                                                    <FloatingDropdownApp
                                                      placeholder="Packing"
                                                      data={
                                                        Array.isArray(
                                                          compItem.packings,
                                                        )
                                                          ? compItem.packings
                                                              .filter(
                                                                p => p && p.id,
                                                              )
                                                              .map(p => ({
                                                                id: String(
                                                                  p.id,
                                                                ),
                                                                name: p.name,
                                                              }))
                                                          : []
                                                      }
                                                      selectedValue={
                                                        compItem.packing_id
                                                      }
                                                      onValueChange={value =>
                                                        handleCompositionPackingChange(
                                                          slot.id,
                                                          compItem.id,
                                                          value,
                                                        )
                                                      }
                                                    />
                                                  </View>
                                                  <View style={styles.flex}>
                                                    <FloatingDropdownApp
                                                      placeholder="Batch No"
                                                      data={
                                                        Array.isArray(
                                                          compItem.batches,
                                                        )
                                                          ? compItem.batches
                                                              .filter(
                                                                b => b && b.id,
                                                              )
                                                              .map(b => ({
                                                                id: String(
                                                                  b.id,
                                                                ),
                                                                name:
                                                                  b.name ||
                                                                  b.batch_no,
                                                              }))
                                                          : []
                                                      }
                                                      selectedValue={
                                                        compItem.batch_id
                                                      }
                                                      onValueChange={value =>
                                                        handleCompositionBatchChange(
                                                          slot.id,
                                                          compItem.id,
                                                          value,
                                                        )
                                                      }
                                                    />
                                                  </View>
                                                </View>
                                              )}

                                              {/* HSN & Expiry */}
                                              <View style={styles.row}>
                                                <View style={styles.flex}>
                                                  <FloatingInputApp
                                                    placeholder="HSN Code"
                                                    value={
                                                      compItem.hsn_code || ''
                                                    }
                                                    onChangeText={value =>
                                                      updateCompositionItem(
                                                        slot.id,
                                                        compItem.id,
                                                        'hsn_code',
                                                        value,
                                                      )
                                                    }
                                                  />
                                                </View>
                                                <View style={styles.flex}>
                                                  <FloatingDatePickerApp
                                                    value={
                                                      compItem.expiry || ''
                                                    }
                                                    onChangeDate={newDate =>
                                                      updateCompositionItem(
                                                        slot.id,
                                                        compItem.id,
                                                        'expiry',
                                                        newDate,
                                                      )
                                                    }
                                                    placeholder="Expiry"
                                                    isShowIcon={false}
                                                  />
                                                </View>
                                              </View>

                                              {/* Rate & GST */}
                                              <View style={styles.row}>
                                                <View style={styles.flex}>
                                                  <FloatingInputApp
                                                    placeholder="Rate"
                                                    value={compItem.rate || ''}
                                                    onChangeText={value =>
                                                      updateCompositionItem(
                                                        slot.id,
                                                        compItem.id,
                                                        'rate',
                                                        value,
                                                      )
                                                    }
                                                    keyboardType="numeric"
                                                    editable={
                                                      !compItem.packing_id
                                                    }
                                                    style={
                                                      !compItem.packing_id
                                                        ? {}
                                                        : styles.disabledInput
                                                    }
                                                  />
                                                </View>
                                                <View style={styles.flex}>
                                                  <FloatingDropdownApp
                                                    placeholder="GST"
                                                    data={taxPercentages}
                                                    selectedValue={
                                                      compItem.tax_gst
                                                    }
                                                    onValueChange={value =>
                                                      updateCompositionItem(
                                                        slot.id,
                                                        compItem.id,
                                                        'tax_gst',
                                                        value,
                                                      )
                                                    }
                                                    disabled={
                                                      !!compItem.packing_id
                                                    }
                                                  />
                                                </View>
                                              </View>

                                              {/* MRP & Discount */}
                                              <View style={styles.row}>
                                                <View style={styles.flex}>
                                                  <FloatingInputApp
                                                    placeholder="MRP"
                                                    value={compItem.mrp || ''}
                                                    onChangeText={value =>
                                                      updateCompositionItem(
                                                        slot.id,
                                                        compItem.id,
                                                        'mrp',
                                                        value,
                                                      )
                                                    }
                                                    keyboardType="numeric"
                                                    editable={
                                                      !compItem.packing_id
                                                    }
                                                    style={
                                                      !compItem.packing_id
                                                        ? {}
                                                        : styles.disabledInput
                                                    }
                                                  />
                                                </View>
                                                <View style={styles.flex}>
                                                  <FloatingInputApp
                                                    placeholder="Discount"
                                                    value={
                                                      compItem.discount || ''
                                                    }
                                                    onChangeText={value =>
                                                      updateCompositionItem(
                                                        slot.id,
                                                        compItem.id,
                                                        'discount',
                                                        value,
                                                      )
                                                    }
                                                    keyboardType="numeric"
                                                  />
                                                </View>
                                              </View>

                                              {/* Qty & Amount */}
                                              <View style={styles.row}>
                                                <View style={styles.flex}>
                                                  <FloatingInputApp
                                                    placeholder="Qty"
                                                    value={compItem.qty || ''}
                                                    onChangeText={value =>
                                                      updateCompositionItem(
                                                        slot.id,
                                                        compItem.id,
                                                        'qty',
                                                        value,
                                                      )
                                                    }
                                                    keyboardType="numeric"
                                                  />
                                                </View>
                                                <View style={styles.flex}>
                                                  <FloatingInputApp
                                                    placeholder="Amount"
                                                    value={
                                                      compItem.amount || ''
                                                    }
                                                    editable={false}
                                                    keyboardType="numeric"
                                                  />
                                                </View>
                                              </View>

                                              {/* Prescribe Qty & Stock */}
                                              <View style={styles.row}>
                                                <View style={styles.flex}>
                                                  <FloatingInputApp
                                                    placeholder="Prescribe Qty"
                                                    value={
                                                      compItem.prescribe_qty ||
                                                      ''
                                                    }
                                                    onChangeText={value =>
                                                      updateCompositionItem(
                                                        slot.id,
                                                        compItem.id,
                                                        'prescribe_qty',
                                                        value,
                                                      )
                                                    }
                                                    editable={false}
                                                    keyboardType="numeric"
                                                  />
                                                </View>
                                                <View style={styles.flex}>
                                                  <FloatingInputApp
                                                    placeholder="Stock"
                                                    value={compItem.stock || ''}
                                                    onChangeText={value =>
                                                      updateCompositionItem(
                                                        slot.id,
                                                        compItem.id,
                                                        'stock',
                                                        value,
                                                      )
                                                    }
                                                    keyboardType="numeric"
                                                    editable={false}
                                                  />
                                                </View>
                                              </View>
                                            </View>
                                          );
                                        };

                                        return renderMedicineRow();
                                      },
                                    )}

                                    {/* Composition Summary - Total of all items */}
                                    <View
                                      style={{
                                        backgroundColor: '#fff',
                                        padding: scale(12),
                                        borderRadius: scale(8),
                                        marginTop: scale(8),
                                        marginBottom: scale(12),
                                        borderWidth: 1,
                                        borderColor: Colors.LogoColor,
                                      }}>
                                      <Text
                                        style={{
                                          fontSize: scale.font(14),
                                          fontWeight: '700',
                                          color: Colors.LogoColor,
                                          marginBottom: scale(8),
                                        }}>
                                        Composition Total Summary
                                      </Text>

                                      <View style={{marginTop: scale(4)}}>
                                        <View style={styles.row}>
                                          <View style={styles.flex}>
                                            <FloatingInputApp
                                              placeholder="Total Rate"
                                              value={slot.rate || '0.00'}
                                              editable={false}
                                              style={styles.disabledInput}
                                            />
                                          </View>
                                          <View style={styles.flex}>
                                            <FloatingInputApp
                                              placeholder="Total Discount"
                                              value={slot.discount || '0.00'}
                                              editable={false}
                                              style={styles.disabledInput}
                                            />
                                          </View>
                                        </View>

                                        <View style={styles.row}>
                                          <View style={styles.flex}>
                                            <FloatingInputApp
                                              placeholder="Total GST"
                                              value={slot.tax_gst || '0.00'}
                                              editable={false}
                                              style={styles.disabledInput}
                                            />
                                          </View>
                                          <View style={styles.flex}>
                                            <FloatingInputApp
                                              placeholder="Total MRP"
                                              value={slot.mrp || '0.00'}
                                              editable={false}
                                              style={styles.disabledInput}
                                            />
                                          </View>
                                        </View>

                                        <View style={styles.row}>
                                          <View style={styles.flex}>
                                            <FloatingInputApp
                                              placeholder="Total Amount"
                                              value={slot.amount || '0.00'}
                                              editable={false}
                                              style={{
                                                ...styles.disabledInput,
                                                fontWeight: '700',
                                              }}
                                            />
                                          </View>
                                        </View>
                                      </View>
                                    </View>
                                  </>
                                ) : (
                                  <>
                                    {/* Single Medicine (non-composition) - existing UI */}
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
                                            handleMedicineSelect(
                                              slot.id,
                                              item,
                                              {
                                                isBarcode: true,
                                              },
                                            )
                                          }
                                          zIndex={2000}
                                          endpoint="/setting/medicine"
                                          clearInput={false}
                                        />
                                      </View>
                                    </View>

                                    <View style={styles.row}>
                                      <View style={[styles.flex]}>
                                        <FloatingDropdownApp
                                          data={medicineTypes || []}
                                          selectedValue={slot.medicine_type}
                                          onValueChange={v => {
                                            patchSlotFields(slot.id, {
                                              medicine_type: v,
                                            });
                                          }}
                                          placeholder="Type"
                                          disabled={true}
                                        />
                                      </View>
                                      <View style={styles.flex}>
                                        <FloatingDropdownApp
                                          placeholder="Company"
                                          data={
                                            Array.isArray(slot.companies)
                                              ? slot.companies
                                                  .filter(c => c && c.id)
                                                  .map(c => ({
                                                    id: String(c.id),
                                                    name: c.name,
                                                  }))
                                              : []
                                          }
                                          selectedValue={slot.company_id}
                                          onValueChange={value => {
                                            const selectedCompany =
                                              slot.companies?.find(
                                                c =>
                                                  String(c.id) ===
                                                  String(value),
                                              );
                                            patchSlotFields(slot.id, {
                                              company_id: value,
                                              company_name:
                                                selectedCompany?.name || '',
                                            });
                                            handleCompanyChange(slot.id, value);
                                          }}
                                        />
                                      </View>
                                    </View>
                                    {/* Conditional Packing/Batch Row */}
                                    {!slot.packing_id ||
                                    (slot.packings || []).length === 0 ? (
                                      <>
                                        {/* New Packing Mode */}
                                        <View style={styles.row}>
                                          <View style={styles.flex}>
                                            <FloatingDropdownApp
                                              placeholder="Packing"
                                              data={getPackTypeOptionsForType(
                                                slot.medicine_type,
                                              )}
                                              selectedValue={
                                                slot.received_packing_type
                                              }
                                              onValueChange={value =>
                                                updateSlotField(
                                                  slot.id,
                                                  'received_packing_type',
                                                  value,
                                                )
                                              }
                                            />
                                          </View>
                                          <View style={styles.flex}>
                                            <FloatingInputApp
                                              placeholder="Pack Size"
                                              value={slot.received_packing_size}
                                              onChangeText={value =>
                                                updateSlotField(
                                                  slot.id,
                                                  'received_packing_size',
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
                                            {/* Placeholder to keep layout even if needed, or empty */}
                                          </View>
                                        </View>
                                      </>
                                    ) : (
                                      <View style={styles.row}>
                                        <View style={styles.flex}>
                                          <FloatingDropdownApp
                                            placeholder="Packing"
                                            data={
                                              Array.isArray(slot.packings)
                                                ? slot.packings
                                                    .filter(p => p && p.id)
                                                    .map(p => ({
                                                      id: String(p.id),
                                                      name: p.name,
                                                    }))
                                                : []
                                            }
                                            selectedValue={slot.packing_id}
                                            onValueChange={value =>
                                              handlePackingChange(
                                                slot.id,
                                                value,
                                              )
                                            }
                                          />
                                        </View>
                                        <View style={styles.flex}>
                                          <FloatingDropdownApp
                                            placeholder="Batch No"
                                            data={
                                              Array.isArray(slot.batches)
                                                ? slot.batches
                                                    .filter(b => b && b.id)
                                                    .map(b => ({
                                                      id: String(b.id),
                                                      name:
                                                        b.name || b.batch_no,
                                                    }))
                                                : []
                                            }
                                            selectedValue={slot.batch_id}
                                            onValueChange={value =>
                                              handleBatchChange(slot.id, value)
                                            }
                                          />
                                        </View>
                                      </View>
                                    )}

                                    <View style={styles.row}>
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
                                          isShowIcon={false}
                                        />
                                      </View>
                                    </View>

                                    <View style={styles.row}>
                                      <View style={styles.flex}>
                                        <FloatingInputApp
                                          placeholder="Rate"
                                          value={
                                            slot.rate === '0' || slot.rate === 0
                                              ? ''
                                              : slot.rate
                                          }
                                          onChangeText={value =>
                                            updateSlotField(
                                              slot.id,
                                              'rate',
                                              value,
                                            )
                                          }
                                          keyboardType="numeric"
                                          editable={!slot.packing_id}
                                          style={
                                            !slot.packing_id
                                              ? {}
                                              : styles.disabledInput
                                          }
                                        />
                                      </View>
                                      <View style={styles.flex}>
                                        <FloatingDropdownApp
                                          placeholder="GST"
                                          data={taxPercentages}
                                          selectedValue={slot.tax_gst}
                                          onValueChange={value =>
                                            updateSlotField(
                                              slot.id,
                                              'tax_gst',
                                              value,
                                            )
                                          }
                                          disabled={!!slot.packing_id}
                                        />
                                      </View>
                                    </View>

                                    <View style={styles.row}>
                                      <View style={styles.flex}>
                                        <FloatingInputApp
                                          placeholder="MRP"
                                          value={slot.mrp}
                                          onChangeText={value =>
                                            updateSlotField(
                                              slot.id,
                                              'mrp',
                                              value,
                                            )
                                          }
                                          keyboardType="numeric"
                                          editable={!slot.packing_id}
                                          style={
                                            !slot.packing_id
                                              ? {}
                                              : styles.disabledInput
                                          }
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
                                            updateSlotField(
                                              slot.id,
                                              'qty',
                                              value,
                                            )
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
                                          editable={false}
                                          keyboardType="numeric"
                                        />
                                      </View>
                                      <View style={styles.flex}>
                                        <FloatingInputApp
                                          placeholder="Stock"
                                          value={slot.stock}
                                          onChangeText={value =>
                                            updateSlotField(
                                              slot.id,
                                              'stock',
                                              value,
                                            )
                                          }
                                          keyboardType="numeric"
                                          editable={false}
                                        />
                                      </View>
                                    </View>

                                    <View style={styles.row}></View>
                                  </>
                                )}
                              </>
                            )}
                            {/* Composition Panel in Bill */}
                          </View>
                        );
                      })}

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
                      {activeTab === 'Medicine' && (
                        <View style={styles.totalRow}>
                          <Text style={styles.totalLabel}>Courier:</Text>
                          <Text style={styles.totalValue}>
                            ₹ {values.courier_amount}
                          </Text>
                        </View>
                      )}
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

                          {/* BOTTOM ROW: Ref. No â€“ only when NOT Cash */}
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
                      marginBottom={scale(16)}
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
    marginBottom: scale(6),
  },
  slotTitle: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: Colors.LogoColor,
  },
  label: {
    fontSize: scale.font(14),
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
