'use client';
import {useState, useEffect, useRef} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  Switch,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

// Import components
import Text from '@components/Text';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Container from '@components/Layout/Container';
import Theme from '@style/Theme';
import scale from '@utils/scale';
import FloatingInputApp from '@components/FloatingInputApp';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import Layout from '@components/Layout/Layout';
import api from '@configs/api';
import {AlertError, AlertSuccess} from '@configs/alert';
import {createPatient, updatePatient} from '@services/patient';
import Routes from '@configs/Routes';
import AccordionCard from '@components/AccordionCard';
import Colors from '@configs/Colors';

const step3ValidationSchema = Yup.object({
  // Add validation rules as needed
});

const buildPatientPayload = (data, user) => {
  const allowed = [
    // Step 1 - Basic Information
    'registration_date',
    'name',
    'hnr_name',
    'first_name',
    'middle_name',
    'last_name',
    'birthday',
    'age',
    'gender',
    'addressline1',
    'city_id',
    'city_name',
    'state_id',
    'country_id',
    'area',
    'pincode',
    'district_id',
    'country_code',
    'mobile_no',
    'other_country_code',
    'wa_country_code',
    'wa_number',
    'other_number',
    'email',
    'occupation',
    'marital_status',
    'anniversary_date',
    'organisation',
    'unique_id',
    'case_unique_id',
    'daily_no',
    'monthly_no',
    'yearly_no',
    'photopath',
    'photopath_delete',

    // Step 1 - Additional Information
    'category',
    'treatment_package',
    'booking_status',
    'arrival_date',
    'arrival_time',
    'departure_date',
    'departure_time',
    'days',
    'room_no',
    'attendant',
    'attendant_name',
    'attendant_mobile',
    'pick_up_time',
    'drop_time',
    'pickup_location',
    'drop_location',

    // Step 1 - ID Proof
    'id_proof',
    'id_proof_no',
    'id_proof_photo',
    'id_proof_issue_date',
    'id_proof_expiry_date',

    // Step 1 - Department
    'department_id',
    'doctor_id',

    // Step 1 - Lead Source
    'reference_from_id',
    'reference_more_info',
    'source_panel_id',
    'therapy',
    'type',

    // Step 2 - Physical Data
    'weight',
    'weight_type',
    'height',
    'height_type',
    'bmi',
    'blood_group',

    // Step 2 - Vital Data
    'temperature',
    'temperature_type',
    'spo2',
    'blood_pressure',
    'pulse',

    // Step 2 - Illness & History
    'present_illness',
    'present_illness_id',
    'present_illness_duration',
    'previous_treatment',
    'patient_type',

    // Step 3 - Insurance Detail
    'has_insurance',
    'insurance_company_name',
    'insurance_tpa',
    'insurance_amount',
    'insurance_exp_date',
    'insurance_remarks',

    // Step 3 - Payment & Billing
    'consulting_amount',
    'registration_amount',
    'other_charges',
    'discount',
    'total_amount',
    'advance_payment',
    'paid_amount',
    'payment_mode',
    'pay_given_to',
    'remark',
    'bank_name',
    'payee_name',
    'transaction_no',
    'card_no',
    'pay_date',
    'ifsc_code',
  ];

  const fd = new FormData();

  const safeAppend = (k, v) => {
    if (v === undefined || v === null) return;

    if (typeof v === 'boolean') v = v ? 1 : 0;

    if (typeof v === 'object') return;
    fd.append(k, String(v));
  };

  allowed.forEach(key => {
    if (!(key in data)) return;

    if (key === 'id_proof_photo') {
      if (data.id_proof_photo?.uri) {
        fd.append('id_proof_photo', {
          uri: data.id_proof_photo.uri,
          name: data.id_proof_photo.name,
          type: data.id_proof_photo.type,
        });
      }
      return;
    }
    if (key === 'photopath') {
      if (data.photopath?.uri) {
        fd.append('photopath', {
          uri: data.photopath.uri,
          name: data.photopath.name,
          type: data.photopath.type,
        });
      }
      return;
    }

    if (key === 'previous_treatment') {
      if (Array.isArray(data.previous_treatment)) {
        data.previous_treatment.forEach((item, i) => {
          const name = typeof item === 'string' ? item : item?.name || '';
          if (name) fd.append(`previous_treatment[${i}]`, name);
        });
      }
      return;
    }

    if (key === 'present_illness') {
      const arr = Array.isArray(data.present_illness)
        ? data.present_illness
        : [];
      const norm = arr
        .map(it =>
          typeof it === 'string'
            ? {name: it}
            : {id: it?.id ?? null, name: String(it?.name || '').trim()},
        )
        .filter(x => x.name !== '');
      fd.append('present_illness', JSON.stringify(norm));
      return;
    }

    if (key === 'gender') {
      // backend expects numeric id
      const gid = data.gender && data.gender.id ? data.gender.id : data.gender;
      if (gid !== undefined && gid !== null && gid !== '')
        fd.append('gender', gid);
      return;
    }

    if (key === 'has_insurance') {
      fd.append('has_insurance', data.has_insurance === true ? 1 : 0);
      return;
    }

    const pm = data.payment_mode;
    if (['bank_name', 'payee_name', 'transaction_no'].includes(key)) {
      if (pm && (pm === 4 || pm === 'NetBanking')) safeAppend(key, data[key]);
      return;
    }
    if (['card_no', 'card_holder_name', 'expiry_date', 'cvv'].includes(key)) {
      if (pm && (pm === 2 || pm === 'Card')) safeAppend(key, data[key]);
      return;
    }
    if (key === 'upi_id') {
      if (pm && (pm === 3 || pm === 'UPI')) safeAppend(key, data[key]);
      return;
    }

    // Default
    safeAppend(key, data[key]);
  });

  // If backend needs current user id for pay_given_to fallbacks
  if (!('pay_given_to' in data) || !data.pay_given_to) {
    if (user?.id) fd.append('pay_given_to', user.id);
  }

  return fd;
};

// Step 3: Insurance Detail and Payment & Billing
const PatientStep3 = ({navigation, route}) => {
  const {
    formData,
    updateFormData,
    software_type = 1,
    settings,
    isEdit = false,
    patientId = null,
    user,
  } = route.params || {};

  const [paymentModes, setPaymentModes] = useState([]);
  const [receivedByList, setReceivedByList] = useState([]);
  const [Step3Loading, setStep3Loading] = useState(false);
  const [consultationSettings, setConsultationSettings] = useState({});
  const [expandedSections, setExpandedSections] = useState({
    insurance: true,
    payment: true,
  });
  const [allExpanded, setAllExpanded] = useState(true);

  const formRef = useRef(null);

  useEffect(() => {
    if (isEdit) {
      if (settings && !settings.insurance_details && settings.payment_billing) {
        // If both insurance and payment details are present, submit the form
        handleFinalSubmit(formData);
      }
    } else {
      if (
        settings &&
        !settings.insurance_details &&
        !settings.payment_billing
      ) {
        handleFinalSubmit({});
      }
    }
  }, [settings]);

  const fetchUsers = async () => {
    setStep3Loading(true);
    try {
      const response = await api.userList();
      if (response.status === 200) {
        setReceivedByList(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setStep3Loading(false);
    }
  };

  const fetchConsultationSetting = async () => {
    try {
      let params = {};
      if (formData?.doctor_id) {
        params.id = formData.doctor_id;
      }
      if (formData?.source_panel_id) {
        params.source_panel_id = formData.source_panel_id;
      }
      const response = await api.get('/setting/consultation-settings', params);
      setConsultationSettings(response.data.data);
    } catch (error) {
      console.error('Error fetching consultation settings:', error);
    }
  };

  useEffect(() => {
    // Mock data for dropdowns

    setPaymentModes([
      {id: '1', name: 'Cash'},
      {id: '2', name: 'Credit Card'},
      {id: '3', name: 'Debit Card'},
      {id: '4', name: 'UPI'},
      {id: '5', name: 'Net Banking'},
    ]);
    fetchUsers();
    fetchConsultationSetting();
  }, []);

  const toggleSection = section => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const toggleAllSections = () => {
    const newState = !allExpanded;
    setExpandedSections({
      insurance: newState,
      payment: newState,
    });
    setAllExpanded(newState);
  };

  useEffect(() => {
    const fees = consultationSettings?.consultation_fees;
    const f = formRef.current;
    if (f && fees != null) {
      const feeStr = String(fees);
      const curConsult = f.values?.consulting_amount;
      const curTotal = f.values?.total_amount;
      // Only set if not already set by user/previous steps
      if (!curConsult) f.setFieldValue('consulting_amount', feeStr, false);
      if (!curTotal) f.setFieldValue('total_amount', feeStr, false);
      // keep paid in sync if empty
      if (!f.values?.paid_amount) f.setFieldValue('paid_amount', feeStr, false);
    }
  }, [consultationSettings]);

  const initialValues = {
    // Insurance Detail
    has_insurance: formData?.has_insurance || false,
    insurance_company_name: formData?.insurance_company_name || '',
    insurance_tpa: formData?.insurance_tpa || '',
    insurance_amount: formData?.insurance_amount || '',
    insurance_exp_date: formData?.insurance_exp_date || '',
    insurance_remarks: formData?.insurance_remarks || '',

    // Payment & Billing
    consulting_amount:
      formData?.consulting_amount ??
      consultationSettings?.consultation_fees?.toString() ??
      '',
    registration_amount: formData?.registration_amount || '',
    other_charges: formData?.other_charges || '',
    discount: formData?.discount || '',
    total_amount:
      formData?.total_amount ??
      consultationSettings?.consultation_fees?.toString() ??
      '',
    advance_payment: formData?.advance_payment || '',
    paid_amount: formData?.paid_amount || '',
    payment_mode: formData?.payment_mode || '',
    pay_given_to: formData?.pay_given_to || user?.id || '',
    remark: formData?.remark || '',
    bank_name: formData?.bank_name || '',
    payee_name: formData?.payee_name || '',
    transaction_no: formData?.transaction_no || '',
    card_no: formData?.card_no || '',
    pay_date: formData?.pay_date || '',
    ifsc_code: formData?.ifsc_code || '',
  };

  const getPaymentModeName = id =>
    paymentModes.find(m => String(m.id) === String(id))?.name || '';

  // Function to handle final submission with all form data
  const handleFinalSubmit = async values => {
    // Update the form context with step 3 data
    const step3Data = values;

    if (updateFormData) {
      updateFormData(step3Data);
    }

    // Combine all form data for final submission
    const completeFormData = {
      ...formData,
      ...step3Data,
    };

    try {
      setStep3Loading(true);
      const formDataObj = buildPatientPayload(completeFormData, user);
      const result =
        isEdit && patientId
          ? await updatePatient(patientId, formDataObj)
          : await createPatient(formDataObj);
      if (result.status !== 200) {
        AlertError('Failed to save patient');
      } else {
        AlertSuccess(
          'Success',
          result.data.message ||
            (isEdit
              ? 'Patient updated successfully'
              : 'Patient created successfully'),
        );
        navigation.navigate(Routes.PatientList);
      }
    } catch (error) {
      AlertError('Error', 'Failed to save Patient. Please try again.');
    } finally {
      setStep3Loading(false);
    }

    // navigation.navigate('MainTab');
  };

  // Calculate total amount
  const calculateTotal = (values, setFieldValue) => {
    // Parse input values with fallback to 0 if not a valid number
    const consulting = parseFloat(values.consulting_amount) || 0;
    const registration = parseFloat(values.registration_amount) || 0;
    const other = parseFloat(values.other_charges) || 0;
    const discountInput = values.discount || '';

    // Calculate subtotal (before discount)
    const subtotal = consulting + registration + other;

    // Handle discount calculation
    let discountAmount = 0;

    // Check if discount is a percentage (ends with %)
    if (discountInput.toString().trim().endsWith('%')) {
      // Extract percentage value
      const percentageValue = parseFloat(discountInput.replace('%', '').trim());
      if (!isNaN(percentageValue)) {
        // Calculate discount as percentage of subtotal
        discountAmount = (subtotal * percentageValue) / 100;
      }
    } else {
      // Treat as fixed amount discount
      discountAmount = parseFloat(discountInput) || 0;
    }

    // Calculate final total (subtotal - discount)
    const finalTotal = Math.max(0, subtotal - discountAmount);

    // Update total amount field
    setFieldValue('total_amount', finalTotal.toFixed(2).toString());

    // Also update paid amount if needed (assuming paid amount should match total)
    setFieldValue('paid_amount', finalTotal.toFixed(2).toString());
  };

  // Render Insurance Detail section based on software type
  const renderInsuranceDetail = (
    values,
    handleChange,
    handleBlur,
    setFieldValue,
  ) => {
    if (software_type === 6) return null;

    return (
      <AccordionCard
        title="Insurance Detail"
        isExpanded={expandedSections.insurance}
        onToggle={() => toggleSection('insurance')}>
        <View style={styles.toggleContainer}>
          <Text>Ayush Cover</Text>
          <Switch
            value={values.has_insurance}
            onValueChange={value => {
              setFieldValue('has_insurance', value);
            }}
            trackColor={{false: '#D1D5DB', true: Colors.LogoColor}}
            thumbColor={'#FFFFFF'}
          />
        </View>

        {values.has_insurance && (
          <>
            <FloatingInputApp
              placeholder={'Name of Company'}
              value={values.insurance_company_name}
              onChangeText={handleChange('insurance_company_name')}
              onBlur={handleBlur('insurance_company_name')}
              marginTop={16}
            />

            <FloatingInputApp
              placeholder="Name of TPA"
              value={values.insurance_tpa}
              onChangeText={handleChange('insurance_tpa')}
              onBlur={handleBlur('insurance_tpa')}
              marginTop={16}
            />

            <FloatingInputApp
              placeholder={'Insurance Amount'}
              value={values.insurance_amount}
              onChangeText={handleChange('insurance_amount')}
              onBlur={handleBlur('insurance_amount')}
              keyboardType="numeric"
              marginTop={16}
            />

            <FloatingDatePickerApp
              placeholder={'Expiry Date'}
              value={values.insurance_exp_date}
              onChangeDate={date => setFieldValue('insurance_exp_date', date)}
              marginTop={16}
            />

            <FloatingInputApp
              placeholder={'Remarks'}
              value={values.insurance_remarks}
              onChangeText={handleChange('insurance_remarks')}
              onBlur={handleBlur('insurance_remarks')}
              multiline={true}
              marginTop={6}
            />
          </>
        )}
      </AccordionCard>
    );
  };

  return (
    <Container style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{flex: 1}}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <Formik
            innerRef={formRef}
            initialValues={initialValues}
            validationSchema={step3ValidationSchema}
            enableReinitialize
            onSubmit={handleFinalSubmit}>
            {({
              handleChange,
              handleBlur,
              handleSubmit,
              setFieldValue,
              values,
              errors,
              touched,
            }) => (
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* {(settings?.insurance_details || settings?.payment_billing) &&
                  !isEdit && (
                    <TouchableOpacity
                      style={styles.expandCollapseButton}
                      onPress={toggleAllSections}>
                      <MaterialIcons
                        name={allExpanded ? 'unfold-less' : 'unfold-more'}
                        size={scale(20)}
                        color={Colors.White}
                      />
                      <Text style={styles.expandCollapseText}>
                        {allExpanded ? 'Collapse All' : 'Expand All'}
                      </Text>
                    </TouchableOpacity>
                  )} */}

                {settings?.insurance_details &&
                  renderInsuranceDetail(
                    values,
                    handleChange,
                    handleBlur,
                    setFieldValue,
                  )}

                {settings?.payment_billing && !isEdit && (
                  <AccordionCard
                    title="Payment & Billing"
                    isExpanded={expandedSections.payment}
                    onToggle={() => toggleSection('payment')}>
                    <FloatingInputApp
                      placeholder={'Consulting Amount'}
                      value={values.consulting_amount}
                      onChangeText={text => {
                        handleChange('consulting_amount')(text);
                        calculateTotal(
                          {...values, consulting_amount: text},
                          setFieldValue,
                        );
                      }}
                      onBlur={handleBlur('consulting_amount')}
                      keyboardType="numeric"
                      marginTop={16}
                    />
                    {settings?.registration_charges && (
                      <FloatingInputApp
                        placeholder={'Registration Amount'}
                        value={values.registration_amount}
                        onChangeText={text => {
                          handleChange('registration_amount')(text);
                          calculateTotal(
                            {...values, registration_amount: text},
                            setFieldValue,
                          );
                        }}
                        onBlur={handleBlur('registration_amount')}
                        keyboardType="numeric"
                        marginTop={16}
                      />
                    )}
                    {settings?.other_charges && (
                      <FloatingInputApp
                        placeholder={'Other Charges'}
                        value={values.other_charges}
                        onChangeText={text => {
                          handleChange('other_charges')(text);
                          calculateTotal(
                            {...values, other_charges: text},
                            setFieldValue,
                          );
                        }}
                        onBlur={handleBlur('other_charges')}
                        keyboardType="numeric"
                        marginTop={16}
                      />
                    )}
                    <FloatingInputApp
                      placeholder={'Discount'}
                      value={values.discount}
                      onChangeText={text => {
                        handleChange('discount')(text);
                        calculateTotal(
                          {...values, discount: text},
                          setFieldValue,
                        );
                      }}
                      onBlur={handleBlur('discount')}
                      marginTop={16}
                    />
                    <FloatingInputApp
                      placeholder={'Total Amount'}
                      value={values.total_amount}
                      onChangeText={handleChange('total_amount')}
                      onBlur={handleBlur('total_amount')}
                      keyboardType="numeric"
                      marginTop={16}
                    />
                    {(software_type === 2 || software_type === 3) && (
                      <FloatingInputApp
                        placeholder={'Advance Payment'}
                        value={values.advance_payment}
                        onChangeText={handleChange('advance_payment')}
                        onBlur={handleBlur('advance_payment')}
                        keyboardType="numeric"
                        marginTop={16}
                      />
                    )}

                    <FloatingInputApp
                      placeholder={'Paid Amount'}
                      value={values.paid_amount}
                      onChangeText={handleChange('paid_amount')}
                      onBlur={handleBlur('paid_amount')}
                      keyboardType="numeric"
                      marginTop={16}
                    />

                    <FloatingDropdownApp
                      placeholder="Payment Mode"
                      data={paymentModes}
                      selectedValue={values.payment_mode}
                      onValueChange={value => {
                        setFieldValue('payment_mode', value);
                        setFieldValue('bank_name', '', false);
                        setFieldValue('payee_name', '', false);
                        setFieldValue('transaction_no', '', false);
                        setFieldValue('card_no', '', false);
                        setFieldValue('pay_date', '', false);
                        setFieldValue('ifsc_code', '', false);
                      }}
                      marginTop={16}
                    />
                    <FloatingInputApp
                      placeholder={'Transaction No'}
                      value={values.transaction_no}
                      onChangeText={handleChange('transaction_no')}
                      onBlur={handleBlur('transaction_no')}
                      marginTop={16}
                    />
                    {['Debit Card', 'Credit Card'].includes(
                      getPaymentModeName(values.payment_mode),
                    ) && (
                      <>
                        <FloatingInputApp
                          placeholder={'Bank Name'}
                          value={values.bank_name}
                          onChangeText={handleChange('bank_name')}
                          onBlur={handleBlur('bank_name')}
                          marginTop={16}
                        />
                        <FloatingInputApp
                          placeholder={'Payee Name'}
                          value={values.payee_name}
                          onChangeText={handleChange('payee_name')}
                          onBlur={handleBlur('payee_name')}
                          marginTop={16}
                        />

                        <FloatingInputApp
                          placeholder={'Card No'}
                          value={values.card_no}
                          onChangeText={handleChange('card_no')}
                          onBlur={handleBlur('card_no')}
                          keyboardType="numeric"
                          marginTop={16}
                        />
                      </>
                    )}

                    {getPaymentModeName(values.payment_mode) ===
                      'Net Banking' && (
                      <>
                        <FloatingInputApp
                          placeholder={'Bank Name'}
                          value={values.bank_name}
                          onChangeText={handleChange('bank_name')}
                          onBlur={handleBlur('bank_name')}
                          marginTop={16}
                        />
                        <FloatingDatePickerApp
                          placeholder={'Pay Date'}
                          value={values.pay_date}
                          onChangeDate={date => setFieldValue('pay_date', date)}
                          marginTop={16}
                        />
                        <FloatingInputApp
                          placeholder={'Transaction No'}
                          value={values.transaction_no}
                          onChangeText={handleChange('transaction_no')}
                          onBlur={handleBlur('transaction_no')}
                          marginTop={16}
                        />
                        <FloatingInputApp
                          placeholder={'IFSC Code'}
                          autoCapitalize="characters"
                          value={values.ifsc_code}
                          onChangeText={handleChange('ifsc_code')}
                          onBlur={handleBlur('ifsc_code')}
                          marginTop={16}
                        />
                      </>
                    )}

                    <FloatingDropdownApp
                      placeholder="Received By"
                      data={receivedByList}
                      selectedValue={values.pay_given_to}
                      onValueChange={value =>
                        setFieldValue('pay_given_to', value)
                      }
                      marginTop={16}
                    />

                    <FloatingInputApp
                      placeholder={'Remarks'}
                      value={values.remark}
                      onChangeText={handleChange('remark')}
                      onBlur={handleBlur('remark')}
                      marginTop={16}
                    />
                  </AccordionCard>
                )}

                <ButtonLinear
                  white
                  title={
                    Step3Loading ? (
                      <ActivityIndicator color={Colors.White} />
                    ) : (
                      'Submit'
                    )
                  }
                  disabled={Step3Loading}
                  children={
                    <Image
                      source={require('images/ic_next.png')}
                      style={styles.buttonChildren}
                    />
                  }
                  onPress={handleSubmit}
                  style={styles.buttonLinear}
                />
              </ScrollView>
            )}
          </Formik>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Container>
  );
};

export default PatientStep3;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: scale(16),
  },
  card: {
    ...Theme.defaultcard,
  },
  inputRow: {
    flexDirection: 'row',
    marginTop: scale(16),
    justifyContent: 'space-between',
  },
  inputHalf: {
    width: '48%',
  },
  buttonChildren: {
    ...Theme.icons,
    marginLeft: scale(8),
  },
  buttonLinear: {
    marginTop: scale(24),
    marginBottom: scale(24),
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: scale(8),
  },
  expandCollapseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.LogoColor,
    paddingVertical: scale(10),
    paddingHorizontal: scale(16),
    borderRadius: scale(8),
    marginBottom: scale(16),
    alignSelf: 'flex-end',
  },
  expandCollapseText: {
    color: Colors.White,
    fontSize: scale.font(14),
    fontWeight: '600',
    marginLeft: scale(6),
  },
});
