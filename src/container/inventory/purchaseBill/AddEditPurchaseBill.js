'use client';

import {
  useEffect,
  useState,
  useRef,
  useCallback,
  useLayoutEffect,
  useContext,
} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {Formik, FieldArray} from 'formik';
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
import {useLoading} from '@context/LoadingContext';
import {AuthContext} from '@context/AuthContext';
import {useNavigation, useRoute} from '@react-navigation/native';
import {AlertError, AlertSuccess} from '@configs/alert';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import {convertDateFormat, currentDate} from '@utils/helper';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import {RadioButtonGroup} from '@components/RadioButtonGroup';
import {purchaseBills, suppliers, medicines, users, stock} from './mock';
import Icon from '@components/Icon';
import NewMedicineModal from '@container/Prescription/NewMedicineModal';
import NewSupplierModal from './NewSupplierModal';
import * as purchaseService from '@services/purchaseService';
import * as purchaseOrderService from '@services/purchaseOrderService';
import api from '@configs/api';
import useFormDirtyTracker from '@hooks/useFormDirtyTracker';
import useUnsavedChangesGuard from '@hooks/useUnsavedChangesGuard';
import Theme from '@style/Theme';

const validationSchema = Yup.object().shape({
  supplier_id: Yup.string().required('Supplier is required'),
  invoice_date: Yup.string().required('Bill date is required'),
});

const normalizeGstApplyOn = value => {
  if (value === 2 || value === '2' || value === 'Total') return '2';
  return '1';
};

const normalizeGstType = value => {
  if (value === 2 || value === '2' || value === 'IGST') return '2';
  return '1';
};

const AddEditPurchaseBill = () => {
  const {setLoading, loading} = useLoading();
  const {user} = useContext(AuthContext);
  const navigation = useNavigation();
  const route = useRoute();
  const {mode = 'add', billId, fromPOId} = route.params || {};
  const isEdit = mode === 'edit';
  const {dirtyRef, markFormDirty} = useFormDirtyTracker();

  useUnsavedChangesGuard({
    isDirtyRef: dirtyRef,
    targetRoute: Routes.PurchaseBillList,
  });
  const [showNewMedicineModal, setShowNewMedicineModal] = useState(false);
  const [tempMedicineName, setTempMedicineName] = useState('');
  const [activeItemIndex, setActiveItemIndex] = useState(null);
  const [newMedType, setNewMedType] = useState('');
  const [newMedCompany, setNewMedCompany] = useState('');

  const [apiSuppliers, setApiSuppliers] = useState([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(false);
  const [savingPurchase, setSavingPurchase] = useState(false);
  const [receivedByList, setReceivedByList] = useState([]);
  const [supplierList, setSupplierList] = useState([]);
  const [showNewSupplierModal, setShowNewSupplierModal] = useState(false);
  const [newSupplierName, setNewSupplierName] = useState('');
  const [companyName, setNewcompanyName] = useState('');
  const [newSupplierContact, setNewSupplierContact] = useState('');
  const [newSupplierEmail, setNewSupplierEmail] = useState('');
  const [newSupplierGstNo, setNewSupplierGstNo] = useState('');
  const [newSupplierGstType, setNewSupplierGstType] = useState('1');
  const [newSupplierAddress, setNewSupplierAddress] = useState('');
  const [newSupplierCityId, setNewSupplierCityId] = useState('');
  const [newSupplierCityName, setNewSupplierCityName] = useState('');
  const [newSupplierStateId, setNewSupplierStateId] = useState('');
  const [newSupplierCountryId, setNewSupplierCountryId] = useState('');
  const [newSupplierHasGstBill, setNewSupplierHasGstBill] = useState(true);
  const [newSupplierIsComposite, setNewSupplierIsComposite] = useState(false);
  const [gst_slots, setGstSlots] = useState([]);
  const [MEDICINE_TYPES, setMedicineTypes] = useState([]);

  // Helpers: derive pack type and unit options from MEDICINE_TYPES
  const getMedicineTypeObj = useCallback(
    medTypeRef => {
      if (!medTypeRef) return null;
      const asNumber =
        typeof medTypeRef === 'string' && medTypeRef !== ''
          ? Number(medTypeRef)
          : medTypeRef;
      let mt = null;
      if (!isNaN(asNumber)) {
        mt = MEDICINE_TYPES.find(t => String(t.id) === String(asNumber));
        if (mt) return mt;
      }
      mt = MEDICINE_TYPES.find(
        t => (t.name || '').toLowerCase() === String(medTypeRef).toLowerCase(),
      );
      return mt || null;
    },
    [MEDICINE_TYPES],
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
    const fetchPurchasebillpageSetting = async () => {
      try {
        const response = await api.get('purchases/form-page-setting');
        if (response.status === 200) {
          setGstSlots(response.data.data.gst_types || []);
        }
      } catch (error) {
        console.error('Error fetching purchase bill page setting:', error);
      }
    };
    fetchMedicineTypes();
    fetchPurchasebillpageSetting();
  }, []);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: mode === 'add' ? 'Add Purchase Bill' : 'Edit Purchase Bill',
    });
  }, [navigation, mode]);

  const [gstBill, setGstBill] = useState(true);

  const initialValues = {
    is_gst_bill: true,
    bill_date: currentDate(),
    invoice_date: currentDate(),
    bill_number: '',
    invoice_number: '',
    purchase_order_no: '',
    supplier_name: '',
    supplier_id: '',
    contact_no: '',
    email: '',
    receiver_user_id: user.id,
    gst_type: '1',
    gst_apply_on: '1',
    items: [],
    taxable_amount: '0',
    discount_amount: '0',
    gst_slab: '12%',
    gst_amount: '0',
    total_before_round: '0',
    discount_after_gst: '0',
    roundoff_enabled: false,
    roundoff_amount: '0',
    final_total: '0',

    want_to_pay: 'No',
    payment_mode: '',
    paid_amount: '',
    pay_date: currentDate(),
    payment_received_by: '',
    card_no: '',
    bank_name: '',
    transaction_no: '',
    remarks: '',
  };

  const [formValues, setFormValues] = useState(initialValues);
  const formikRef = useRef(null);
  const fetchUsers = async () => {
    try {
      const response = await api.userList();
      if (response.status === 200) {
        setReceivedByList(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchSuppliers = async () => {
    try {
      setLoadingSuppliers(true);
      const response = await api.get('/suppliers');
      if (response.status === 200) {
        const suppliersData = response.data.data || response.data || [];
        setSupplierList(suppliersData);
      }
    } catch (error) {
      console.error('Error fetching suppliers:', error);
    } finally {
      setLoadingSuppliers(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchSuppliers();
  }, []);

  useEffect(() => {
    if (mode === 'edit' && billId) {
      loadPurchase();
    }
  }, [mode, billId]);

  useEffect(() => {
    if (fromPOId && mode === 'add') {
      loadPrefillFromPO();
    }
  }, [fromPOId]);

  const loadPrefillFromPO = async () => {
    if (!fromPOId) return;
    try {
      setLoading(true);
      const response = await purchaseOrderService.getPrefillForBill(fromPOId);
      if (response?.data?.success && response.data.data) {
        const data = response.data.data;
        const items = (data.items || []).map(it => ({
          medicine_id: it.medicine_id,
          medicine_name: it.medicine_name || '',
          company_id: it.company_id,
          company_name: it.company_name || '',
          qty: it.qty || '0',
          free_qty: '0',
          no_of_unit: it.qty || '0',
          rate: it.rate || '0',
          item_discount: '0',
          cash_discount: '0',
          gst_percent: '0',
          mrp: '0',
          existing_stock: 0,
          selling_packing_type: '',
          selling_packing_unit: '',
          selling_packing_size: '',
          dose_strength: '',
          medicine_type: '',
          barcode_no: '',
        }));
        setFormValues(prev => ({
          ...prev,
          purchase_order_no: data.purchase_order_no || '',
          supplier_id: data.supplier_id || '',
          supplier_name: data.supplier_name || '',
          invoice_date: data.invoice_date || currentDate(),
          items,
          taxable_amount: data.taxable_amount || '0',
          gst_amount: data.gst_amount || '0',
          final_total: data.final_total || '0',
          total_before_round: data.final_total || '0',
        }));
      }
    } catch (error) {
      AlertError('Error', error.response?.data?.message || 'Failed to load PO data');
    } finally {
      setLoading(false);
    }
  };

  const loadPurchase = async () => {
    try {
      setLoading(true);
      const response = await purchaseService.getPurchaseById(billId);

      if (response.data.success) {
        const data = response.data.data;
        setFormValues({
          ...initialValues,
          bill_date: convertDateFormat(data.bill_date) || currentDate(),
          invoice_date: convertDateFormat(data.invoice_date) || currentDate(),
          bill_number: data.bill_number || '',
          invoice_number: data.invoice_number || '',
          purchase_order_no: data.purchase_order_no || '',
          supplier_name: data.supplier?.name || '',
          supplier_id: data.supplier_id || '',
          contact_no: data.supplier?.contact || '',
          email: data.supplier?.email || '',
          receiver_user_id: data.receiver_user_id || '',
          gst_type: normalizeGstType(
            data.supplier?.gst_type || data.gst_type || '1',
          ),
          gst_apply_on: normalizeGstApplyOn(data.gst_apply_on || '1'),
          is_gst_bill: data.is_gst_bill || true,
          items: (data.items || []).map(item => ({
            medicine_id: item.medicine_id,
            medicine_name: item.medicine?.name || '',
            medicine_type: item.receive_pack_type || '',
            company_id: item.company_id || '',
            company_name: item.company.name || '',
            batch_no: item.batch_no || '',
            mfg_date: item.mfg_date || '',
            expiry_date: convertDateFormat(item.exp_date) || '',
            qty: item.qty?.toString() || '0',
            free_qty: item.free_qty?.toString() || '0',
            no_of_unit: item.no_of_unit?.toString() || '0',
            rate: item.rate?.toString() || '0',
            sale_rate: item.sale_rate?.toString() || '0',
            item_discount: item.item_discount?.toString() || '0',
            cash_discount: item.cash_discount?.toString() || '0',
            gst_percent: item.gst_percent
              ? String(parseFloat(item.gst_percent))
              : '0',
            sgst_percent: item.sgst_percent?.toString() || '0',
            cgst_percent: item.cgst_percent?.toString() || '0',
            igst_percent: item.igst_percent?.toString() || '0',
            sgst_amount: item.sgst_amount?.toString() || '0',
            cgst_amount: item.cgst_amount?.toString() || '0',
            igst_amount: item.igst_amount?.toString() || '0',
            mrp: item.mrp?.toString() || '0',
            received_packing_type: item.receive_pack_type || '',
            received_packing_unit: item.receive_pack_unit || '',
            received_packing_size: item.receive_pack_size?.toString() || '0',
            selling_packing_type: item.sell_pack_type || '',
            selling_packing_unit: item.sell_pack_unit || '',
            selling_packing_size: item.sell_pack_size?.toString() || '0',
            dose_strength: item.dose_strength?.toString() || '0',
            barcode_no: item.barcode_no?.toString() || '',
            existing_stock: item.existing_stock || 0,
          })),
          taxable_amount: data.taxable_amount?.toString() || '0',
          gst_amount: data.gst_amount?.toString() || '0',
          total_before_round: data.total_before_round?.toString() || '0',
          discount_after_gst: data.discount_after_gst?.toString() || '0',
          roundoff_enabled: data.roundoff_enabled || false,
          roundoff_amount: data.roundoff_amount?.toString() || '0',
          final_total: data.final_total?.toString() || '0',
          paid_amount: data.paid_amount?.toString() || '',
          remarks: data.remarks || '',
        });
        setGstBill(data.is_gst_bill !== false);
      } else {
        AlertError(
          'Error',
          response.data.message || 'Failed to load purchase bill',
        );
      }
    } catch (error) {
      AlertError('Error', error.message || 'Failed to load purchase bill');
    } finally {
      setLoading(false);
    }
  };

  const calculateItemAmount = item => {
    const rate = parseFloat(item.rate) || 0;
    const qty = parseFloat(item.no_of_unit) || 0;
    const itemDiscount = parseFloat(item.item_discount) || 0;
    const cashDiscount = parseFloat(item.cash_discount) || 0;

    let amount = rate * qty - itemDiscount - cashDiscount;
    if (amount < 0) amount = 0;

    return amount;
  };

  const calculateTotals = values => {
    let subTotal = 0;
    let totalGst = 0;

    const applyGstOn = values.gst_apply_on;

    values.items.forEach(item => {
      const amt = calculateItemAmount(item);
      subTotal += amt;

      if (applyGstOn === '1') {
        const gstRate = parseFloat(item.gst_percent) || 0;
        const itemGst = (amt * gstRate) / 100;
        totalGst += itemGst;
      }
    });

    if (applyGstOn === '2') {
      const slab = parseFloat(values.gst_slab) || 0;
      totalGst = (subTotal * slab) / 100;
    }

    const subTotalWithGst = subTotal + totalGst;
    const discountAfterGst = parseFloat(values.discount_after_gst) || 0;

    let final = subTotalWithGst - discountAfterGst;

    let roundOffAmt = 0;
    if (values.roundoff_enabled === true) {
      roundOffAmt = Math.round(final) - final;
      final = Math.round(final);
    }

    return {
      taxable_amount: subTotal.toFixed(2),
      gst_amount: totalGst.toFixed(2),
      total_before_round: subTotalWithGst.toFixed(2),
      discount_after_gst: discountAfterGst,
      roundoff_amount: roundOffAmt.toFixed(2),
      final_total: final.toFixed(2),
    };
  };

  const deriveItemGstBreakup = (item, values) => {
    const baseAmount = calculateItemAmount(item);
    const applyItemGst = values.gst_apply_on === '1';
    const gstRate = applyItemGst ? parseFloat(item.gst_percent) || 0 : 0;
    const gstAmount = (baseAmount * gstRate) / 100;

    if (values.gst_type === '1') {
      const halfRate = gstRate / 2;
      const halfAmount = gstAmount / 2;
      return {
        sgst_percent: halfRate,
        cgst_percent: halfRate,
        igst_percent: 0,
        sgst_amount: halfAmount,
        cgst_amount: halfAmount,
        igst_amount: 0,
        line_total: baseAmount + gstAmount,
      };
    }

    return {
      sgst_percent: 0,
      cgst_percent: 0,
      igst_percent: gstRate,
      sgst_amount: 0,
      cgst_amount: 0,
      igst_amount: gstAmount,
      line_total: baseAmount + gstAmount,
    };
  };

  const handleSubmit = async values => {
    try {
      if (!values.supplier_id && !values.supplier_name) {
        AlertError('Validation Error', 'Supplier is required');
        return;
      }

      if (!values.items || values.items.length === 0) {
        AlertError('Validation Error', 'At least one item is required');
        return;
      }

      setLoading(true);

      const payload = {
        bill_number: values.bill_number,
        bill_date: values.bill_date,
        invoice_number: values.invoice_number || '',
        invoice_date: values.invoice_date,
        purchase_order_no: values.purchase_order_no || '',
        purchase_order_id: fromPOId || null,
        supplier_id: values.supplier_id || null,
        supplier_name: values.supplier_name || null,
        contact_no: values.contact_no || null,
        email: values.email || null,
        gst_type: Number(values.gst_type) || 1,
        gst_apply_on: Number(values.gst_apply_on) || 1,
        is_gst_bill: values.is_gst_bill ? 1 : 0,
        receiver_user_id: user?.id || null,
        client_id: user?.client_id || null,
        branch_id: user?.current_branch_id || null,
        taxable_amount: parseFloat(values.taxable_amount) || 0,
        discount_amount: parseFloat(values.discount_amount) || 0,
        gst_amount: parseFloat(values.gst_amount) || 0,
        total_before_round: parseFloat(values.total_before_round) || 0,
        roundoff_enabled: values.roundoff_enabled ? 1 : 0,
        roundoff_amount: parseFloat(values.roundoff_amount) || 0,
        final_total: parseFloat(values.final_total) || 0,
        paid_amount: parseFloat(values.paid_amount) || 0,
        remarks: values.remarks || '',
        items: values.items.map(item => {
          const gstBreakup = deriveItemGstBreakup(item, values);

          return {
            medicine_id: item.medicine_id,
            company_id: item.company_id,
            company_name: item.company_name,
            batch_no: item.batch_no || item.batch_number,
            mfg_date: item.mfg_date,
            exp_date: item.expiry_date || item.exp_date,
            qty: parseFloat(item.qty) || 0,
            free_qty: parseFloat(item.free_qty) || 0,
            no_of_unit: parseFloat(item.no_of_unit) || 0,
            rate: parseFloat(item.rate) || 0,
            item_discount: parseFloat(item.item_discount) || 0,
            cash_discount: parseFloat(item.cash_discount) || 0,
            gst_percent: parseFloat(item.gst_percent) || 0,
            sgst_percent: gstBreakup.sgst_percent,
            cgst_percent: gstBreakup.cgst_percent,
            igst_percent: gstBreakup.igst_percent,
            sgst_amount: gstBreakup.sgst_amount,
            cgst_amount: gstBreakup.cgst_amount,
            igst_amount: gstBreakup.igst_amount,
            line_total: parseFloat(gstBreakup.line_total.toFixed(2)),
            mrp: parseFloat(item.mrp) || 0,
            receive_pack_type: item.received_packing_type || '',
            receive_pack_unit: item.received_packing_unit || '',
            receive_pack_size: parseFloat(item.received_packing_size) || 0,
            sell_pack_type: item.selling_packing_type || '',
            sell_pack_unit: item.selling_packing_unit || '',
            sell_pack_size: parseFloat(item.selling_packing_size) || 0,
            dose_strength: parseFloat(item.dose_strength) || 0,
            barcode_no: item.barcode_no || '',
          };
        }),
      };

      let response;
      if (mode === 'add') {
        response = await purchaseService.createPurchase(payload);
      } else {
        response = await purchaseService.updatePurchase(billId, payload);
      }

      if (response.data.success) {
        await formikRef.current?.resetForm?.({values});
        // Clear dirty flag BEFORE navigation
        dirtyRef.current = false;
        AlertSuccess(
          'Success',
          mode === 'add'
            ? 'Purchase Bill Created Successfully'
            : 'Purchase Bill Updated Successfully',
        );
        // Small delay to ensure dirty flag is cleared before navigation
        await new Promise(resolve => setTimeout(resolve, 100));
        navigation.goBack();
      } else {
        AlertError(
          'Error',
          response.data.message || 'Failed to save purchase bill',
        );
      }
    } catch (error) {
      console.error('Submit error:', error);
      AlertError(
        'Error',
        error.response?.data?.message ||
          error.message ||
          'Failed to save purchase bill',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAddNewMedicine = (name, index) => {
    setTempMedicineName(name);
    setActiveItemIndex(index);
    setNewMedType('');
    setNewMedCompany('');
    setShowNewMedicineModal(true);
  };

  return (
    <Container style={styles.container}>
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        <Formik
          innerRef={formikRef}
          enableReinitialize={true}
          initialValues={formValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}>
          {({
            handleChange,
            handleBlur,
            handleSubmit: formikSubmit,
            setFieldValue,
            values,
            errors,
            touched,
            dirty,
          }) => {
            markFormDirty(dirty);
            useEffect(() => {
              const totals = calculateTotals(values);
              setFieldValue('taxable_amount', totals.taxable_amount);
              setFieldValue('gst_amount', totals.gst_amount);
              setFieldValue('total_before_round', totals.total_before_round);
              setFieldValue('final_total', totals.final_total);
              setFieldValue('roundoff_amount', totals.roundoff_amount);
            }, [
              values.items,
              values.gst_apply_on,
              values.gst_slab,
              values.roundoff_enabled,
              values.discount_after_gst,
            ]);

            // Auto-calculate no_of_unit (NOS) for each item
            useEffect(() => {
              values.items.forEach((item, index) => {
                const qty = parseFloat(item.qty) || 0;
                const freeQty = parseFloat(item.free_qty) || 0;
                const receivedPackingSize =
                  parseFloat(item.received_packing_size) || 0;
                const receivedPackingType = item.received_packing_type;
                const doseStrength = parseFloat(item.dose_strength) || 0;

                // Get ctype from unit_data
                const mt = getMedicineTypeObj(item.medicine_type);
                const unitData = collectUnitData(mt);
                const packEntry = unitData.find(
                  u => String(u.id) === String(receivedPackingType),
                );
                const ctype = packEntry?.ctype;

                let nosqty = qty + freeQty;

                // If ctype == 2 and received_packing_type != 8
                if (
                  ctype == 2 &&
                  receivedPackingType != '8' &&
                  receivedPackingSize > 0
                ) {
                  nosqty = receivedPackingSize * nosqty;
                }

                // If dose_strength > 0
                if (doseStrength > 0 && receivedPackingSize > 0) {
                  const strengthtablet = doseStrength / 1000;
                  nosqty = (receivedPackingSize / strengthtablet) * nosqty;
                }

                // Update no_of_unit if calculation produces a valid result
                if (nosqty > 0 && nosqty !== parseFloat(item.no_of_unit)) {
                  setFieldValue(
                    `items[${index}].no_of_unit`,
                    nosqty.toString(),
                  );
                }
              });
            }, [values.items]);

            return (
              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{paddingBottom: 50}}>
                <View style={styles.section}>
                  <View style={styles.row}>
                    <View style={styles.flex}>
                      <FloatingDatePickerApp
                        value={values.invoice_date}
                        onChangeDate={d => setFieldValue('invoice_date', d)}
                        placeholder="Invoice Date"
                        marginTop={16}
                      />
                    </View>
                    <View style={styles.flex}>
                      <FloatingInputApp
                        placeholder="Invoice No"
                        value={values.invoice_number}
                        onChangeText={handleChange('invoice_number')}
                        marginTop={16}
                      />
                    </View>
                  </View>
                  <View style={styles.row}>
                    <View style={styles.flex}>
                      <FloatingInputApp
                        value={values.purchase_order_no}
                        onChangeText={d =>
                          setFieldValue('purchase_order_no', d)
                        }
                        placeholder="PO No"
                        marginTop={16}
                      />
                    </View>
                    <View style={styles.flex}>
                      <FloatingDropdownApp
                        placeholder="Received By"
                        data={receivedByList}
                        selectedValue={values.receiver_user_id}
                        onValueChange={v => {
                          setFieldValue('receiver_user_id', v);
                        }}
                        errorMessage={
                          touched.receiver_user_id && errors.receiver_user_id
                        }
                        marginTop={16}
                      />
                    </View>
                  </View>

                  <View style={styles.row}>
                    <View style={{flex: 1}}>
                      <FloatingDropdownApp
                        placeholder="Supplier Name"
                        data={supplierList}
                        selectedValue={values.supplier_id}
                        onValueChange={v => {
                          const supplier = supplierList.find(s => s.id === v);
                          if (supplier) {
                            setFieldValue('supplier_id', supplier.id);
                            setFieldValue(
                              'gst_type',
                              normalizeGstType(supplier.gst_type || '1'),
                            );
                            setFieldValue(
                              'is_gst_bill',
                              supplier.has_gst_bill == 1 ? true : false,
                            );
                            setFieldValue(
                              'gst_apply_on',
                              supplier.is_composite == 1 ? '2' : '1',
                            );
                          }
                        }}
                        errorMessage={touched.supplier_id && errors.supplier_id}
                        marginTop={16}
                      />
                    </View>
                    <TouchableOpacity
                      style={styles.addIconButton}
                      onPress={() => {
                        setNewSupplierName('');
                        setNewcompanyName('');
                        setNewSupplierContact('');
                        setNewSupplierEmail('');
                        setNewSupplierGstNo('');
                        setNewSupplierGstType('1');
                        setShowNewSupplierModal(true);
                      }}>
                      <Feather name="plus" size={20} color={Colors.primary} />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Items</Text>
                </View>

                <FieldArray name="items">
                  {({push, remove}) => (
                    <View>
                      {values.items.map((item, index) => (
                        <View key={index} style={styles.itemCard}>
                          <View style={styles.itemHeader}>
                            <Text style={styles.itemTitle}>
                              Item {index + 1}
                            </Text>
                            <TouchableOpacity onPress={() => remove(index)}>
                              <Feather
                                name="trash-2"
                                size={20}
                                color={Colors.Red}
                              />
                            </TouchableOpacity>
                          </View>

                          <View style={styles.row}>
                            <View style={styles.flex}>
                              <Autocomplete
                                placeholder="By Medicine"
                                searchKey="name"
                                value={item.medicine_name}
                                onSelectItem={itemData => {
                                  if (itemData.id) {
                                    setFieldValue(
                                      `items[${index}].medicine_name`,
                                      itemData.name,
                                    );
                                    setFieldValue(
                                      `items[${index}].medicine_id`,
                                      itemData.id,
                                    );
                                    setFieldValue(
                                      `items[${index}].medicine_type`,
                                      itemData.medicine_type_id || '',
                                    );
                                    // Reset pack/unit when medicine changes
                                    setFieldValue(
                                      `items[${index}].received_packing_type`,
                                      '',
                                    );
                                    setFieldValue(
                                      `items[${index}].received_packing_unit`,
                                      '',
                                    );
                                    if (itemData.companies) {
                                      setFieldValue(
                                        `items[${index}].company_name`,
                                        itemData.companies[0]?.name || '',
                                      );
                                      setFieldValue(
                                        `items[${index}].company_id`,
                                        itemData.companies[0]?.id || '',
                                      );
                                    }
                                  } else {
                                    if (item.medicine_id) return;
                                    handleAddNewMedicine(
                                      itemData.name || itemData,
                                      index,
                                    );
                                  }
                                }}
                                endpoint="/setting/medicine"
                                allowFreeText={true}
                                zIndex={2500 - index}
                              />
                            </View>
                            <View style={styles.flex}>
                              <Autocomplete
                                placeholder="By Barcode"
                                searchKey="name"
                                value={item.by_barcode}
                                onSelectItem={itemData => {
                                  if (itemData.id) {
                                    setFieldValue(
                                      `items[${index}].medicine_name`,
                                      itemData.name,
                                    );
                                    setFieldValue(
                                      `items[${index}].medicine_id`,
                                      itemData.id,
                                    );
                                    setFieldValue(
                                      `items[${index}].medicine_type`,
                                      itemData.medicine_type_id || '',
                                    );
                                    // Reset pack/unit when medicine changes
                                    setFieldValue(
                                      `items[${index}].received_packing_type`,
                                      '',
                                    );
                                    setFieldValue(
                                      `items[${index}].received_packing_unit`,
                                      '',
                                    );
                                    if (itemData.companies) {
                                      setFieldValue(
                                        `items[${index}].company_name`,
                                        itemData.companies[0]?.name || '',
                                      );
                                      setFieldValue(
                                        `items[${index}].company_id`,
                                        itemData.companies[0]?.id || '',
                                      );
                                    }
                                  } else {
                                    if (item.medicine_id) return;
                                    handleAddNewMedicine(
                                      itemData.name || itemData,
                                      index,
                                    );
                                  }
                                }}
                                endpoint="/setting/medicine"
                                allowFreeText={true}
                                zIndex={2500 - index}
                              />
                            </View>
                          </View>
                          <View style={styles.row}>
                            <View style={styles.flex}>
                              <Autocomplete
                                placeholder="Company Name"
                                searchKey="name"
                                value={item.company_name}
                                onSelectItem={itemData => {
                                  if (itemData.id) {
                                    setFieldValue(
                                      `items[${index}].company_name`,
                                      itemData.name,
                                    );
                                    setFieldValue(
                                      `items[${index}].company_id`,
                                      itemData.id,
                                    );
                                  } else {
                                    if (item.company_id) return;
                                    setFieldValue(
                                      `items[${index}].company_name`,
                                      itemData.name || itemData,
                                    );
                                    setFieldValue(
                                      `items[${index}].company_id`,
                                      '',
                                    );
                                  }
                                }}
                                endpoint="/setting/company"
                                allowFreeText={true}
                                zIndex={2000 - index}
                                marginTop={scale(10)}
                              />
                            </View>
                            <View style={styles.flex}>
                              <View style={{position: 'relative'}}>
                                <FloatingInputApp
                                  placeholder="Pack Size"
                                  value={item.received_packing_size}
                                  onChangeText={handleChange(
                                    `items[${index}].received_packing_size`,
                                  )}
                                  keyboardType="numeric"
                                  marginTop={10}
                                />
                                {item.received_packing_unit && (
                                  <View
                                    style={{
                                      position: 'absolute',
                                      right: scale(12),
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      top: scale(15),
                                      // backgroundColor: Colors.LogoColor,
                                      paddingHorizontal: scale(8),
                                      paddingVertical: scale(3),
                                      borderRadius: scale(4),
                                    }}>
                                    <Text
                                      style={{
                                        color: Colors.LogoColor,
                                        fontSize: scale(16),
                                        fontWeight: '600',
                                      }}>
                                      {item.received_packing_unit}
                                    </Text>
                                  </View>
                                )}
                              </View>
                            </View>
                          </View>
                          <View style={styles.row}>
                            <View style={styles.flex}>
                              <FloatingDropdownApp
                                placeholder="Pack Type"
                                data={getPackTypeOptionsForType(
                                  item.medicine_type,
                                )}
                                selectedValue={item.received_packing_type}
                                onValueChange={v => {
                                  setFieldValue(
                                    `items[${index}].received_packing_type`,
                                    v,
                                  );
                                  const unitOptions =
                                    getUnitOptionsForSelection(
                                      item.medicine_type,
                                      v,
                                    );
                                  if (unitOptions.length > 0) {
                                    setFieldValue(
                                      `items[${index}].received_packing_unit`,
                                      unitOptions[0].name || '',
                                    );
                                  } else {
                                    setFieldValue(
                                      `items[${index}].received_packing_unit`,
                                      '',
                                    );
                                  }
                                  // Set nos_unit (ctype2) from unit_data
                                  const mt = getMedicineTypeObj(
                                    item.medicine_type,
                                  );
                                  const unitData = collectUnitData(mt);
                                  const packEntry = unitData.find(
                                    u => String(u.id) === String(v),
                                  );
                                  if (packEntry && packEntry.ctype2) {
                                    setFieldValue(
                                      `items[${index}].nos_unit`,
                                      packEntry.ctype2,
                                    );
                                  } else {
                                    setFieldValue(
                                      `items[${index}].nos_unit`,
                                      '',
                                    );
                                  }
                                }}
                                marginTop={10}
                              />
                            </View>
                            <View style={styles.flex}>
                              <FloatingInputApp
                                placeholder="Strength"
                                value={item.dose_strength}
                                onChangeText={handleChange(
                                  `items[${index}].dose_strength`,
                                )}
                                marginTop={10}
                              />
                            </View>
                          </View>

                          <View style={styles.row}>
                            <View style={styles.flex}>
                              <FloatingInputApp
                                placeholder="Batch No"
                                value={item.batch_no}
                                onChangeText={handleChange(
                                  `items[${index}].batch_no`,
                                )}
                                marginTop={10}
                              />
                            </View>
                            <View style={styles.flex}>
                              <FloatingInputApp
                                placeholder="MRP"
                                value={item.mrp}
                                onChangeText={handleChange(
                                  `items[${index}].mrp`,
                                )}
                                keyboardType="numeric"
                                marginTop={10}
                              />
                            </View>
                          </View>
                          <View style={styles.row}>
                            <View style={styles.flex}>
                              <FloatingInputApp
                                placeholder="Discount"
                                value={item.item_discount}
                                onChangeText={handleChange(
                                  `items[${index}].item_discount`,
                                )}
                                keyboardType="numeric"
                                marginTop={10}
                              />
                            </View>
                            <View style={styles.flex}>
                              <FloatingInputApp
                                placeholder="Cash Disc."
                                value={item.cash_discount}
                                onChangeText={handleChange(
                                  `items[${index}].cash_discount`,
                                )}
                                keyboardType="numeric"
                                marginTop={10}
                              />
                            </View>
                          </View>
                          <View style={styles.row}>
                            <View style={styles.flex}>
                              <FloatingInputApp
                                placeholder="Purchase Rate"
                                value={item.rate}
                                onChangeText={handleChange(
                                  `items[${index}].rate`,
                                )}
                                marginTop={10}
                              />
                            </View>
                            <View style={styles.flex}>
                              <View style={styles.row}>
                                <View style={styles.flex}>
                                  <FloatingInputApp
                                    placeholder="Qty"
                                    value={item.qty}
                                    onChangeText={handleChange(
                                      `items[${index}].qty`,
                                    )}
                                    keyboardType="numeric"
                                    marginTop={10}
                                  />
                                </View>
                                <View style={styles.flex}>
                                  <FloatingInputApp
                                    placeholder="F. Qty"
                                    value={item.free_qty}
                                    onChangeText={handleChange(
                                      `items[${index}].free_qty`,
                                    )}
                                    keyboardType="numeric"
                                    marginTop={10}
                                  />
                                </View>
                              </View>
                            </View>
                          </View>

                          <View style={styles.row}>
                            <View style={styles.flex}>
                              <View style={{position: 'relative'}}>
                                <FloatingInputApp
                                  placeholder="NOS"
                                  value={item.no_of_unit}
                                  onChangeText={handleChange(
                                    `items[${index}].no_of_unit`,
                                  )}
                                  keyboardType="numeric"
                                  marginTop={10}
                                />
                                {item.nos_unit && (
                                  <View
                                    style={{
                                      position: 'absolute',
                                      right: scale(12),
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      top: scale(15),
                                      paddingHorizontal: scale(8),
                                      paddingVertical: scale(3),
                                      borderRadius: scale(4),
                                    }}>
                                    <Text
                                      style={{
                                        color: Colors.LogoColor,
                                        fontSize: scale(16),
                                        fontWeight: '600',
                                      }}>
                                      {item.nos_unit}
                                    </Text>
                                  </View>
                                )}
                              </View>
                            </View>
                            {values.gst_apply_on === '1' && (
                              <View style={styles.flex}>
                                <FloatingDropdownApp
                                  placeholder="GST %"
                                  data={gst_slots}
                                  selectedValue={item.gst_percent}
                                  onValueChange={v => {
                                    setFieldValue(
                                      `items[${index}].gst_percent`,
                                      v,
                                    );
                                  }}
                                  marginTop={10}
                                />
                              </View>
                            )}
                          </View>

                          <View style={styles.row}>
                            <View style={styles.flex}>
                              <FloatingDatePickerApp
                                value={item.expiry_date}
                                onChangeDate={d =>
                                  setFieldValue(
                                    `items[${index}].expiry_date`,
                                    d,
                                  )
                                }
                                placeholder="Expiry Date"
                                marginTop={10}
                              />
                            </View>
                            <View style={styles.flex}>
                              <FloatingInputApp
                                placeholder="Barcode"
                                value={item.barcode_no}
                                onChangeText={handleChange(
                                  `items[${index}].barcode_no`,
                                )}
                                keyboardType="numeric"
                                marginTop={10}
                              />
                            </View>
                          </View>

                          {/* <View style={styles.row}>
                            <Text style={styles.smallLabel}>
                              Existing Stock: {item.existing_stock || 0}
                            </Text>
                          </View> */}
                        </View>
                      ))}

                      <TouchableOpacity
                        style={styles.addBtn}
                        onPress={() =>
                          push({
                            medicine_name: '',
                            qty: '',
                            free_qty: '0',
                            no_of_unit: '',
                            rate: '',
                            item_discount: '',
                            cash_discount: '',
                            gst_percent: '',
                            mrp: '',
                            existing_stock: 0,
                            selling_packing_type: '',
                            selling_packing_unit: '',
                            selling_packing_size: '',
                            dose_strength: '',
                            medicine_type: '',
                            barcode_no: '',
                          })
                        }>
                        <Feather name="plus" size={20} color={Colors.primary} />
                        <Text style={{color: Colors.primary, marginLeft: 8}}>
                          Add Medicine
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </FieldArray>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Summary</Text>
                  <View style={styles.summaryRow}>
                    <Text>Sub Total</Text>
                    <Text>{values.taxable_amount}</Text>
                  </View>

                  {values.gst_apply_on === '2' && (
                    <View>
                      <Text style={[styles.label, {marginTop: 10}]}>
                        GST Slab
                      </Text>
                      <RadioButtonGroup
                        items={gst_slots}
                        selectedValue={values.gst_slab}
                        onSelectionChange={v => setFieldValue('gst_slab', v)}
                        horizontal={true}
                        showRadioIcon={false}
                      />
                    </View>
                  )}

                  <View style={styles.summaryRow}>
                    <Text>GST Amount</Text>
                    <Text>{values.gst_amount}</Text>
                  </View>

                  <View style={styles.summaryRow}>
                    <Text>Sub Total (with GST)</Text>
                    <Text>{values.total_before_round}</Text>
                  </View>

                  <FloatingInputApp
                    placeholder="Discount (After GST)"
                    value={values.discount_after_gst}
                    onChangeText={handleChange('discount_after_gst')}
                    keyboardType="numeric"
                    marginTop={10}
                  />

                  <View style={[styles.row, {marginTop: 10}]}>
                    <Text style={styles.label}>Round Off</Text>
                    <RadioButtonGroup
                      items={[
                        {id: true, name: 'Yes', value: true},
                        {id: false, name: 'No', value: false},
                      ]}
                      selectedValue={values.roundoff_enabled}
                      onSelectionChange={v =>
                        setFieldValue('roundoff_enabled', v)
                      }
                      horizontal={true}
                      showRadioIcon={false}
                    />
                  </View>

                  <View
                    style={[
                      styles.summaryRow,
                      {
                        borderTopWidth: 1,
                        borderTopColor: '#eee',
                        paddingTop: 10,
                        marginTop: 10,
                      },
                    ]}>
                    <Text style={{fontWeight: 'bold', fontSize: 16}}>
                      Final Total
                    </Text>
                    <Text
                      style={{
                        fontWeight: 'bold',
                        fontSize: 16,
                        color: Colors.LogoColor,
                      }}>
                      ₹ {values.final_total}
                    </Text>
                  </View>
                </View>

                <View style={styles.section}>
                  <Text style={[styles.label, {marginBottom: 10}]}>
                    Want to Pay?
                  </Text>
                  <RadioButtonGroup
                    items={[
                      {id: 'Yes', name: 'Yes', value: 'Yes'},
                      {id: 'No', name: 'No', value: 'No'},
                    ]}
                    selectedValue={values.want_to_pay}
                    onSelectionChange={v => setFieldValue('want_to_pay', v)}
                    horizontal={true}
                    showRadioIcon={false}
                  />

                  {values.want_to_pay === 'Yes' && (
                    <View>
                      <FloatingInputApp
                        placeholder="Amount"
                        value={values.paid_amount}
                        onChangeText={handleChange('paid_amount')}
                        keyboardType="numeric"
                        marginTop={16}
                      />
                      <FloatingDropdownApp
                        placeholder="Payment Mode"
                        data={[
                          {id: 'Cash', name: 'Cash'},
                          {id: 'Bank', name: 'Bank'},
                          {id: 'UPI', name: 'UPI'},
                        ]}
                        selectedValue={values.payment_mode}
                        onValueChange={v => setFieldValue('payment_mode', v)}
                        marginTop={16}
                      />
                      <FloatingDatePickerApp
                        value={values.pay_date}
                        onChangeDate={d => setFieldValue('pay_date', d)}
                        placeholder="Payment Date"
                        marginTop={16}
                      />
                      <FloatingInputApp
                        placeholder="Ref/Transaction No"
                        value={values.transaction_no}
                        onChangeText={handleChange('transaction_no')}
                        marginTop={16}
                      />
                    </View>
                  )}
                </View>

                <View style={styles.section}>
                  <FloatingInputApp
                    placeholder="Remark"
                    value={values.remarks}
                    onChangeText={handleChange('remarks')}
                    multiline={true}
                    numberOfLines={3}
                  />
                  <ButtonLinear
                    title={
                      loading ? (
                        <ActivityIndicator color={Colors.White} />
                      ) : isEdit ? (
                        'Update'
                      ) : (
                        'Save'
                      )
                    }
                    onPress={() => {
                      if (Object.keys(errors).length > 0) {
                        AlertError('Validation', 'Please fix errors');
                      } else {
                        handleSubmit(values);
                      }
                    }}
                    loading={savingPurchase}
                    disabled={savingPurchase}
                    white
                    style={styles.buttonLinear}
                  />
                </View>

                <NewSupplierModal
                  visible={showNewSupplierModal}
                  supplierName={newSupplierName}
                  companyName={companyName}
                  contactNo={newSupplierContact}
                  email={newSupplierEmail}
                  hasGstBill={newSupplierHasGstBill}
                  gstNo={newSupplierGstNo}
                  gstType={newSupplierGstType}
                  address={newSupplierAddress}
                  cityId={newSupplierCityId}
                  cityName={newSupplierCityName}
                  stateId={newSupplierStateId}
                  countryId={newSupplierCountryId}
                  onChangeSupplierName={setNewSupplierName}
                  onChangeCompanyName={setNewcompanyName}
                  onChangeContactNo={setNewSupplierContact}
                  onChangeEmail={setNewSupplierEmail}
                  onChangeGstNo={setNewSupplierGstNo}
                  onChangeGstType={setNewSupplierGstType}
                  onChangeAddress={setNewSupplierAddress}
                  onChangeCityId={setNewSupplierCityId}
                  onChangeCityName={setNewSupplierCityName}
                  onChangeStateId={setNewSupplierStateId}
                  onChangeCountryId={setNewSupplierCountryId}
                  onChangeHasGstBill={setNewSupplierHasGstBill}
                  onChangeIsComposite={setNewSupplierIsComposite}
                  IsComposite={newSupplierIsComposite}
                  onSave={async () => {
                    if (!newSupplierName || !newSupplierGstType) {
                      AlertError(
                        'Validation',
                        'Supplier Name and GST Type are required',
                      );
                      return;
                    }
                    try {
                      setLoading(true);
                      const payload = {
                        name: newSupplierName,
                        company_name: companyName,
                        phone: newSupplierContact,
                        email: newSupplierEmail,
                        gst_no: newSupplierGstNo,
                        gst_type: Number(newSupplierGstType),
                        address: newSupplierAddress,
                        city_id: newSupplierCityId,
                        city_name: newSupplierCityName,
                        state_id: newSupplierStateId,
                        country_id: newSupplierCountryId,
                        has_gst_bill: newSupplierHasGstBill ? 1 : 0,
                        is_composite: newSupplierIsComposite ? 1 : 0,
                      };
                      const response = await api.post('/suppliers', payload);
                      if (
                        response.data.success ||
                        response.status === 200 ||
                        response.status === 201
                      ) {
                        const newSupplier = response.data.data || {
                          id: Date.now(),
                          name: newSupplierName,
                          phone: newSupplierContact,
                          email: newSupplierEmail,
                          gst_no: newSupplierGstNo,
                          gst_type: newSupplierGstType,
                          is_composite: newSupplierIsComposite ? 1 : 0,
                          has_gst_bill: newSupplierHasGstBill ? 1 : 0,
                        };
                        setSupplierList([...supplierList, newSupplier]);
                        setFieldValue('supplier_id', newSupplier.id);
                        setFieldValue('supplier_name', newSupplier.name);
                        setFieldValue('contact_no', newSupplier.phone || '');
                        setFieldValue('email', newSupplier.email || '');
                        setFieldValue(
                          'is_gst_bill',
                          newSupplier.has_gst_bill == 1 ? true : false,
                        );
                        setFieldValue(
                          'gst_apply_on',
                          newSupplier.is_composite == 1 ? '2' : '1',
                        );
                        setFieldValue(
                          'gst_type',
                          normalizeGstType(newSupplier.gst_type),
                        );

                        AlertSuccess(
                          'Success',
                          'Supplier created successfully',
                        );
                        setShowNewSupplierModal(false);
                      } else {
                        AlertError(
                          'Error',
                          response.data.message || 'Failed to create supplier',
                        );
                      }
                    } catch (error) {
                      console.error('Create supplier error:', error);
                      AlertError(
                        'Error',
                        error.response?.data?.message ||
                          error.message ||
                          'Failed to create supplier',
                      );
                    } finally {
                      setLoading(false);
                    }
                  }}
                  onClose={() => setShowNewSupplierModal(false)}
                  saving={loading}
                />

                <NewMedicineModal
                  visible={showNewMedicineModal}
                  medicineName={tempMedicineName}
                  medicineTypeId={newMedType}
                  companyId={newMedCompany}
                  medicineTypes={MEDICINE_TYPES}
                  onChangeName={setTempMedicineName}
                  onChangeMedicineType={setNewMedType}
                  onChangeCompany={setNewMedCompany}
                  onSave={() => {
                    if (!tempMedicineName || !newMedType) {
                      AlertError('Validation', 'Name and Type are required');
                      return;
                    }
                    const typeObj = MEDICINE_TYPES.find(
                      t => t.id === newMedType,
                    );
                    const typeName = typeObj ? typeObj.name : '';
                    const newMed = {
                      id: Date.now(),
                      name: tempMedicineName,
                      medicine_type_id: newMedType,
                      type: typeName,
                      company: newMedCompany,
                    };
                    medicines.push(newMed);
                    if (activeItemIndex !== null) {
                    }

                    formikRef.current?.setFieldValue(
                      `items[${activeItemIndex}].medicine_name`,
                      newMed.name,
                    );
                    formikRef.current?.setFieldValue(
                      `items[${activeItemIndex}].medicine_id`,
                      newMed.id,
                    );
                    formikRef.current?.setFieldValue(
                      `items[${activeItemIndex}].medicine_type`,
                      newMedType,
                    );
                    // Reset pack/unit for new medicine selection
                    formikRef.current?.setFieldValue(
                      `items[${activeItemIndex}].received_packing_type`,
                      '',
                    );
                    formikRef.current?.setFieldValue(
                      `items[${activeItemIndex}].received_packing_unit`,
                      '',
                    );

                    setShowNewMedicineModal(false);
                  }}
                  onClose={() => setShowNewMedicineModal(false)}
                />
              </ScrollView>
            );
          }}
        </Formik>
      </KeyboardAvoidingView>
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: scale(12),
  },
  buttonLinear: {
    marginTop: scale(24),
    marginBottom: scale(24),
  },
  section: {
    ...Theme.defaultcard,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
    marginBottom: scale(5),
  },
  flex: {
    flex: 1,
  },
  label: {
    fontSize: scale.font(14),
    color: '#666',
    fontWeight: '600',
  },
  sectionHeader: {
    paddingHorizontal: scale(15),
    marginTop: scale(15),
  },
  sectionTitle: {
    fontSize: scale.font(16),
    fontWeight: 'bold',
    color: Colors.LogoColor,
  },
  itemCard: {
    ...Theme.defaultcard,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  itemTitle: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#333',
  },
  addBtn: {
    backgroundColor: Colors.White,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    margin: scale(15),
    padding: scale(12),
    borderWidth: 2,
    borderRadius: scale(8),
    borderColor: Colors.LogoColor,
    borderStyle: 'dashed',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: scale(8),
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: scale(15),
    gap: scale(10),
  },
  smallLabel: {
    fontSize: 12,
    color: '#888',
  },
  addIconButton: {
    width: scale(44),
    height: scale(44),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: scale(8),
    borderColor: Colors.LogoColor,
    borderStyle: 'dashed',
    borderRadius: scale(8),
    marginTop: scale(16),
    marginLeft: scale(8),
  },
});

export default AddEditPurchaseBill;
