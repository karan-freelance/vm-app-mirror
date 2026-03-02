'use client';

import {useEffect, useState, useRef, useLayoutEffect, useContext} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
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
import api from '@configs/api';
import * as purchaseOrderService from '@services/purchaseOrderService';
import useFormDirtyTracker from '@hooks/useFormDirtyTracker';
import useUnsavedChangesGuard from '@hooks/useUnsavedChangesGuard';
import Theme from '@style/Theme';

const STATUS_OPTIONS = [
  {id: '0', name: 'Draft'},
  {id: '1', name: 'Approved'},
  {id: '3', name: 'Cancelled'},
];

const validationSchema = Yup.object().shape({
  supplier_id: Yup.string().required('Supplier is required'),
  po_date: Yup.string().required('PO date is required'),
});

const AddEditPurchaseOrder = () => {
  const {setLoading, loading} = useLoading();
  const {user} = useContext(AuthContext);
  const navigation = useNavigation();
  const route = useRoute();
  const {mode = 'add', poId} = route.params || {};
  const isEdit = mode === 'edit';
  const {dirtyRef, markFormDirty} = useFormDirtyTracker();

  useUnsavedChangesGuard({
    isDirtyRef: dirtyRef,
    targetRoute: Routes.PurchaseOrderList,
  });

  const [supplierList, setSupplierList] = useState([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(false);
  const [userList, setUserList] = useState([]);
  const [branchList, setBranchList] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState(null);

  const initialValues = {
    po_no: '',
    po_date: currentDate(),
    supplier_id: '',
    supplier_name: '',
    expected_ship_date: '',
    ship_to_branch_id: user?.current_branch_id || '',
    status: '0',
    items: [],
    sub_total: '0',
    tax_amount: '0',
    total_amount: '0',
    generated_by: user?.id || '',
    approved_by: '',
    remark: '',
  };

  const [formValues, setFormValues] = useState(initialValues);
  const formikRef = useRef(null);

  const fetchSuppliers = async () => {
    try {
      setLoadingSuppliers(true);
      const response = await api.get('/suppliers');
      if (response.status === 200) {
        const data = response.data.data || response.data || [];
        setSupplierList(data);
      }
    } catch (error) {
      console.error('Error fetching suppliers:', error);
    } finally {
      setLoadingSuppliers(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await api.userList();
      if (response.status === 200) {
        const data = response.data.data || [];
        setUserList(
          data.map(u => ({id: u.id, name: u.name || u.email || String(u.id)})),
        );
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchBranches = async () => {
    try {
      const response = await api.branchList();
      if (response.status === 200) {
        const data = response.data.data || response.data || [];
        setBranchList(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  };

  useEffect(() => {
    fetchSuppliers();
    fetchUsers();
    fetchBranches();
  }, []);

  useEffect(() => {
    if (isEdit && poId) {
      loadPurchaseOrder();
    }
  }, [isEdit, poId]);

  const loadPurchaseOrder = async () => {
    if (!poId) return;
    try {
      setLoading(true);
      const response = await purchaseOrderService.getPurchaseOrderById(poId);
      if (response?.data?.success && response.data.data) {
        const data = response.data.data;
        const items = (data.items || []).map(item => ({
          medicine_id: item.medicine_id,
          medicine_name: item.medicine?.name || item.description || '',
          company_id: item.company_id,
          company_name: item.company?.name || '',
          description: item.description || '',
          qty: item.qty?.toString() || '0',
          unit_cost: item.unit_cost?.toString() || '0',
          amount: item.amount?.toString() || '0',
        }));
        setFormValues({
          ...initialValues,
          po_no: data.po_no || '',
          po_date: convertDateFormat(data.po_date) || currentDate(),
          supplier_id: data.supplier_id || '',
          supplier_name: data.supplier?.name || '',
          expected_ship_date: convertDateFormat(data.expected_ship_date) || '',
          ship_to_branch_id:
            data.ship_to_branch_id || user?.current_branch_id || '',
          status: String(data.status ?? 0),
          items,
          sub_total: data.sub_total?.toString() || '0',
          tax_amount: data.tax_amount?.toString() || '0',
          total_amount: data.total_amount?.toString() || '0',
          generated_by: data.generated_by || user?.id || '',
          approved_by: data.approved_by || '',
          remark: data.remark || '',
        });
        setSelectedSupplier(data.supplier || null);
      } else {
        AlertError(
          'Error',
          response?.data?.message || 'Failed to load purchase order',
        );
      }
    } catch (error) {
      AlertError('Error', error.message || 'Failed to load purchase order');
    } finally {
      setLoading(false);
    }
  };

  const calculateItemAmount = item => {
    const qty = parseFloat(item.qty) || 0;
    const unitCost = parseFloat(item.unit_cost) || 0;
    return (qty * unitCost).toFixed(2);
  };

  const calculateTotals = values => {
    let subTotal = 0;
    values.items.forEach(item => {
      subTotal += parseFloat(calculateItemAmount(item)) || 0;
    });
    const tax = parseFloat(values.tax_amount) || 0;
    const total = subTotal + tax;
    return {
      sub_total: subTotal.toFixed(2),
      total_amount: total.toFixed(2),
    };
  };

  const handleSubmit = async values => {
    try {
      if (!values.supplier_id) {
        AlertError('Validation', 'Supplier is required');
        return;
      }
      if (!values.items || values.items.length === 0) {
        AlertError('Validation', 'At least one item is required');
        return;
      }
      if (values.status === '1' && !values.approved_by) {
        AlertError(
          'Validation',
          'Approved By is required when status is Approved',
        );
        return;
      }

      setLoading(true);

      const payload = {
        supplier_id: values.supplier_id,
        po_date: values.po_date,
        expected_ship_date: values.expected_ship_date || null,
        ship_to_branch_id: values.ship_to_branch_id || null,
        status: Number(values.status),
        sub_total: parseFloat(values.sub_total) || 0,
        tax_amount: parseFloat(values.tax_amount) || 0,
        total_amount: parseFloat(values.total_amount) || 0,
        generated_by: values.generated_by || user?.id,
        approved_by: values.status === '1' ? values.approved_by : null,
        remark: values.remark || '',
        client_id: user?.client_id,
        branch_id: user?.current_branch_id,
        items: values.items.map(item => ({
          medicine_id: item.medicine_id || null,
          company_id: item.company_id || null,
          description: item.medicine_name || item.description || '',
          qty: parseFloat(item.qty) || 0,
          unit_cost: parseFloat(item.unit_cost) || 0,
        })),
      };

      let response;
      if (isEdit) {
        response = await purchaseOrderService.updatePurchaseOrder(
          poId,
          payload,
        );
      } else {
        response = await purchaseOrderService.createPurchaseOrder(payload);
      }

      if (response?.data?.success) {
        dirtyRef.current = false;
        AlertSuccess(
          'Success',
          isEdit ? 'Purchase Order Updated' : 'Purchase Order Created',
        );
        await new Promise(resolve => setTimeout(resolve, 100));
        navigation.goBack();
      } else {
        AlertError('Error', response?.data?.message || 'Failed to save');
      }
    } catch (error) {
      AlertError(
        'Error',
        error.response?.data?.message || error.message || 'Failed to save',
      );
    } finally {
      setLoading(false);
    }
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      title: isEdit ? 'Edit Purchase Order' : 'Add Purchase Order',
    });
  }, [navigation, isEdit]);

  return (
    <Container style={styles.container}>
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        <Formik
          innerRef={formikRef}
          enableReinitialize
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
              setFieldValue('sub_total', totals.sub_total);
              setFieldValue('total_amount', totals.total_amount);
            }, [values.items, values.tax_amount]);

            return (
              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{paddingBottom: 50}}>
                <View style={styles.section}>
                  <View style={styles.row}>
                    <View style={styles.flex}>
                      <FloatingInputApp
                        placeholder="Order #"
                        value={values.po_no}
                        editable={false}
                        marginTop={16}
                      />
                    </View>
                    <View style={styles.flex}>
                      <FloatingDatePickerApp
                        value={values.po_date}
                        onChangeDate={d => setFieldValue('po_date', d)}
                        placeholder="PO Date"
                        marginTop={16}
                      />
                    </View>
                  </View>
                  <View style={styles.row}>
                    <View style={styles.flex}>
                      <FloatingDropdownApp
                        placeholder="Supplier"
                        data={supplierList.map(s => ({
                          id: s.id,
                          name: s.name || s.company_name || 'Unknown',
                        }))}
                        selectedValue={values.supplier_id}
                        onValueChange={v => {
                          const sup = supplierList.find(s => s.id === v);
                          setSelectedSupplier(sup || null);
                          setFieldValue('supplier_id', v);
                          setFieldValue('supplier_name', sup?.name || '');
                        }}
                        errorMessage={touched.supplier_id && errors.supplier_id}
                        marginTop={16}
                        loading={loadingSuppliers}
                      />
                    </View>
                    <View style={styles.flex}>
                      <FloatingDatePickerApp
                        value={values.expected_ship_date}
                        onChangeDate={d =>
                          setFieldValue('expected_ship_date', d)
                        }
                        placeholder="Ship Date"
                        marginTop={16}
                      />
                    </View>
                  </View>
                  <View style={styles.row}>
                    <View style={styles.flex}>
                      <FloatingDropdownApp
                        placeholder="Ship to Branch"
                        data={branchList.map(b => ({
                          id: b.id,
                          name: b.branch_name || String(b.id),
                        }))}
                        selectedValue={values.ship_to_branch_id}
                        onValueChange={v =>
                          setFieldValue('ship_to_branch_id', v)
                        }
                        marginTop={16}
                      />
                    </View>
                    <View style={styles.flex}>
                      <FloatingDropdownApp
                        placeholder="Status"
                        data={STATUS_OPTIONS}
                        selectedValue={values.status}
                        onValueChange={v => setFieldValue('status', v)}
                        marginTop={16}
                      />
                    </View>
                  </View>

                  {selectedSupplier && (
                    <View style={styles.supplierPreview}>
                      <Text style={styles.supplierPreviewTitle}>
                        Supplier Details
                      </Text>
                      <Text style={styles.supplierPreviewText}>
                        {selectedSupplier.name}
                      </Text>
                      <Text style={styles.supplierPreviewText}>
                        {[
                          selectedSupplier.phone,
                          selectedSupplier.contact,
                          selectedSupplier.email,
                        ]
                          .filter(Boolean)
                          .join(' | ') || '-'}
                      </Text>
                      <Text style={styles.supplierPreviewText}>
                        {selectedSupplier.address || '-'}
                      </Text>
                    </View>
                  )}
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
                            <View style={{flex: 1}}>
                              <Autocomplete
                                placeholder="Name / Description"
                                searchKey="name"
                                value={item.medicine_name}
                                onSelectItem={itemData => {
                                  if (itemData?.id) {
                                    setFieldValue(
                                      `items[${index}].medicine_name`,
                                      itemData.name,
                                    );
                                    setFieldValue(
                                      `items[${index}].medicine_id`,
                                      itemData.id,
                                    );
                                    if (itemData.companies?.[0]) {
                                      setFieldValue(
                                        `items[${index}].company_name`,
                                        itemData.companies[0].name,
                                      );
                                      setFieldValue(
                                        `items[${index}].company_id`,
                                        itemData.companies[0].id,
                                      );
                                    }
                                  }
                                }}
                                endpoint="/setting/medicine"
                                allowFreeText
                                zIndex={2500 - index}
                              />
                            </View>
                          </View>
                          <View style={styles.row}>
                            <View style={styles.flex}>
                              <FloatingInputApp
                                placeholder="Quantity"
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
                                placeholder="Unit Cost"
                                value={item.unit_cost}
                                onChangeText={handleChange(
                                  `items[${index}].unit_cost`,
                                )}
                                keyboardType="numeric"
                                marginTop={10}
                              />
                            </View>
                            <View style={styles.flex}>
                              <FloatingInputApp
                                placeholder="Amount"
                                value={calculateItemAmount(item)}
                                editable={false}
                                marginTop={10}
                              />
                            </View>
                          </View>
                        </View>
                      ))}
                      <TouchableOpacity
                        style={styles.addBtn}
                        onPress={() =>
                          push({
                            medicine_id: '',
                            medicine_name: '',
                            company_id: '',
                            company_name: '',
                            qty: '',
                            unit_cost: '',
                          })
                        }>
                        <Feather name="plus" size={20} color={Colors.primary} />
                        <Text style={{color: Colors.primary, marginLeft: 8}}>
                          Add Item
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </FieldArray>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Totals</Text>
                  <View style={styles.summaryRow}>
                    <Text>Sub Total</Text>
                    <Text>₹ {values.sub_total}</Text>
                  </View>
                  <FloatingInputApp
                    placeholder="Tax"
                    value={values.tax_amount}
                    onChangeText={handleChange('tax_amount')}
                    keyboardType="numeric"
                    marginTop={10}
                  />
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
                      Total
                    </Text>
                    <Text
                      style={{
                        fontWeight: 'bold',
                        fontSize: 16,
                        color: Colors.LogoColor,
                      }}>
                      ₹ {values.total_amount}
                    </Text>
                  </View>
                </View>

                <View style={styles.section}>
                  <View style={styles.row}>
                    <View style={styles.flex}>
                      <FloatingDropdownApp
                        placeholder="Generated By"
                        data={userList}
                        selectedValue={values.generated_by}
                        onValueChange={v => setFieldValue('generated_by', v)}
                        marginTop={16}
                      />
                    </View>
                    <View style={styles.flex}>
                      <FloatingDropdownApp
                        placeholder="Approved By"
                        data={userList}
                        selectedValue={values.approved_by}
                        onValueChange={v => setFieldValue('approved_by', v)}
                        marginTop={16}
                      />
                    </View>
                  </View>
                  <FloatingInputApp
                    placeholder="Remark"
                    value={values.remark}
                    onChangeText={handleChange('remark')}
                    multiline
                    numberOfLines={3}
                    marginTop={16}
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
                    onPress={() => handleSubmit(values)}
                    loading={loading}
                    disabled={loading}
                    white
                    style={styles.buttonLinear}
                  />
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => navigation.goBack()}>
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            );
          }}
        </Formik>
      </KeyboardAvoidingView>
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, paddingHorizontal: scale(12)},
  buttonLinear: {marginTop: scale(24), marginBottom: scale(12)},
  cancelBtn: {padding: scale(12), alignItems: 'center'},
  cancelBtnText: {color: '#666', fontSize: scale.font(14)},
  section: {...Theme.defaultcard},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
    marginBottom: scale(5),
  },
  flex: {flex: 1},
  sectionHeader: {paddingHorizontal: scale(15), marginTop: scale(15)},
  sectionTitle: {
    fontSize: scale.font(16),
    fontWeight: 'bold',
    color: Colors.LogoColor,
  },
  itemCard: {...Theme.defaultcard},
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  itemTitle: {fontWeight: 'bold', fontSize: 14, color: '#333'},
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
  supplierPreview: {
    backgroundColor: '#f8f9fa',
    padding: scale(12),
    borderRadius: scale(8),
    marginTop: scale(12),
  },
  supplierPreviewTitle: {fontWeight: '600', fontSize: 13, marginBottom: 4},
  supplierPreviewText: {fontSize: 12, color: '#666', marginBottom: 2},
});

export default AddEditPurchaseOrder;
