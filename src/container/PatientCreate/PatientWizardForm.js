'use client';

import {useState, useEffect, useRef, useLayoutEffect, useContext} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  Switch,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import Feather from 'react-native-vector-icons/Feather';

// Import components
import Text from '@components/Text';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Container from '@components/Layout/Container';
import GenderItem from '@components/UpdateProfile/BasicInformation/GenderItem';
import Theme from '@style/Theme';
import scale from '@utils/scale';
import FloatingInputApp from '@components/FloatingInputApp';
import CityAutocomplete from '@components/Autocomplete/CityAutocomplete';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import api from '@configs/api';
import {Colors} from '@configs';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import Layout from '@components/Layout/Layout';
import FloatingFileUploadApp from '@components/FloatingFileUploadApp';
import {useLoading} from '@context/LoadingContext';
import {
  currentDate,
  calculateAge,
  prepareDropdownData,
  convertDateFormat,
  toStr,
  handlePrint,
} from '@utils/helper';
import ImageUpload from '@components/ImageUpload';
import AccordionCard from '@components/AccordionCard';
import FloatingMultiSelectDropdownApp from '@components/FloatingMultiSelectDropdownApp';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import {calcBMI} from '@utils/helpers/patients';
import {createPatient, updatePatient, getPatientById} from '@services/patient';
import {getUniqueIdSettingsByType} from '@services/settings';
import Routes from '@configs/Routes';
import {AlertError, AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import HeaderSetting from '@components/HeaderSetting';
import useUnsavedChangesGuard from '@hooks/useUnsavedChangesGuard';
import useFormDirtyTracker from '@hooks/useFormDirtyTracker';
import {AuthContext} from '@context/AuthContext';
import {useAddPatientPrefill} from '@context/AddPatientPrefillContext';

const validationSchema = Yup.object({
  first_name: Yup.string().required('First name is required'),
  // last_name: Yup.string().required('Last name is required'),
});

const buildPatientPayload = (data, user) => {
  const allowed = [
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
    'id_proof',
    'id_proof_no',
    'id_proof_photo',
    'id_proof_issue_date',
    'id_proof_expiry_date',
    'department_id',
    'doctor_id',
    'reference_from_id',
    'reference_more_info',
    'source_panel_id',
    'therapy',
    'type',
    'weight',
    'weight_type',
    'height',
    'height_type',
    'bmi',
    'blood_group',
    'temperature',
    'temperature_type',
    'spo2',
    'blood_pressure',
    'pulse',
    'present_illness',
    'present_illness_id',
    'present_illness_duration',
    'previous_treatment',
    'patient_type',
    'has_insurance',
    'insurance_company_name',
    'insurance_tpa',
    'insurance_amount',
    'insurance_exp_date',
    'insurance_remarks',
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
    'print_receipt',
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
      const gid = data.gender.id;
      fd.append('gender', gid);
      return;
    }

    if (key === 'has_insurance') {
      fd.append('has_insurance', data.has_insurance === true ? 1 : 0);
      return;
    }
    if (key === 'print_receipt') {
      fd.append('print_receipt', data.print_receipt === true ? 1 : 0);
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

    safeAppend(key, data[key]);
  });

  if (!('pay_given_to' in data) || !data.pay_given_to) {
    if (user?.id) fd.append('pay_given_to', user.id);
  }

  return fd;
};

const OCR_BLOOD_GROUPS = [
  {id: '1', name: 'A+'},
  {id: '2', name: 'A-'},
  {id: '3', name: 'B+'},
  {id: '4', name: 'B-'},
  {id: '5', name: 'AB+'},
  {id: '6', name: 'AB-'},
  {id: '7', name: 'O+'},
  {id: '8', name: 'O-'},
];

const OCR_PATIENT_TYPES = [
  {id: '1', name: 'Vulnerable'},
  {id: '2', name: 'Emergency'},
];

const OCR_PAYMENT_MODES = [
  {id: '1', name: 'Cash'},
  {id: '2', name: 'Credit Card'},
  {id: '3', name: 'Debit Card'},
  {id: '4', name: 'UPI'},
  {id: '5', name: 'Net Banking'},
];

const OCR_PREVIOUS_TREATMENTS = [
  {id: 'Allopathy', name: 'Allopathy'},
  {id: 'Ayurved', name: 'Ayurved'},
  {id: 'Homeopathy', name: 'Homeopathy'},
  {id: 'Naturopathy', name: 'Naturopathy'},
  {id: 'Accupunture', name: 'Accupunture'},
  {id: 'Home Remedies', name: 'Home Remedies'},
  {id: 'Other', name: 'Other'},
];

const normalizeOcrDate = dateString => {
  if (!dateString) return '';
  const s = String(dateString).trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const testDate = new Date(s);
    return isNaN(testDate.getTime()) ? '' : s;
  }

  const match = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (match) {
    const [, day, month, year] = match;
    const formatted = `${year}-${month.padStart(2, '0')}-${day.padStart(
      2,
      '0',
    )}`;
    const testDate = new Date(formatted);
    return isNaN(testDate.getTime()) ? '' : formatted;
  }

  return '';
};

const findOptionByLabel = (options, label) => {
  if (!label || !options?.length) return null;
  const needle = String(label).trim().toLowerCase();
  return (
    options.find(o => {
      const name = String(o.name || o.title || '')
        .trim()
        .toLowerCase();
      return name === needle;
    }) || null
  );
};

const mapGenderFromOcr = gender => {
  if (!gender) return undefined;
  const g = String(gender).trim().toLowerCase();
  if (g === 'male' || g === 'm') {
    return {id: 1, title: 'Male', icon: 'male'};
  }
  if (g === 'female' || g === 'f') {
    return {id: 0, title: 'Female', icon: 'female'};
  }
  if (g === 'other' || g === 'others') {
    return {id: 2, title: 'Other', icon: 'transgender-alt'};
  }
  return undefined;
};

const isOcrTruthy = value => {
  if (value == null || value === '') return false;
  if (typeof value === 'boolean') return value;
  const s = String(value).trim().toLowerCase();
  return ['yes', 'true', '1', 'y'].includes(s);
};

const pickOcrString = value => {
  if (value == null) return '';
  const s = String(value).trim();
  return s || '';
};

const isValidOcrStructured = structured =>
  !!structured && typeof structured === 'object';

/**
 * Maps OCR structured registration → Formik formData shape.
 * Returns pendingLabels for dropdowns that need API option ID resolution.
 */
const mapOcrStructuredToFormData = structured => {
  if (!isValidOcrStructured(structured)) {
    return {formData: {}, pendingLabels: {}};
  }

  const personal = structured.personal_information || {};
  const address = structured.address_details || {};
  const idProof = structured.id_proof_details || {};
  const physical = structured.physical_data || {};
  const vital = structured.vital_data || {};
  const illness = structured.illness_history || {};
  const insurance = structured.insurance_details || {};
  const payment = structured.payment_billing || {};
  const additional = structured.additional_information || {};
  const registration = structured.registration_details || {};

  const formData = {};
  const pendingLabels = {};

  const setIf = (key, value) => {
    if (value === undefined || value === null || value === '') return;
    formData[key] = value;
  };

  setIf(
    'registration_date',
    normalizeOcrDate(registration.registration_date) || undefined,
  );
  setIf('first_name', pickOcrString(personal.first_name) || undefined);
  setIf('middle_name', pickOcrString(personal.middle_name) || undefined);
  setIf('last_name', pickOcrString(personal.last_name) || undefined);
  setIf('dob', normalizeOcrDate(personal.date_of_birth) || undefined);
  setIf('age', pickOcrString(personal.age) || undefined);

  const gender = mapGenderFromOcr(personal.gender);
  if (gender) formData.gender = gender;

  setIf('email', pickOcrString(personal.email_id) || undefined);
  setIf('photopath', pickOcrString(personal.profile_picture) || undefined);

  if (pickOcrString(personal.occupation)) {
    pendingLabels.occupation = pickOcrString(personal.occupation);
  }
  if (pickOcrString(personal.marital_status)) {
    pendingLabels.marital_status = pickOcrString(personal.marital_status);
  }

  setIf('addressline1', pickOcrString(address.address_line_1) || undefined);
  setIf('area', pickOcrString(address.area_locality) || undefined);
  setIf('pincode', pickOcrString(address.pincode) || undefined);
  setIf('city_name', pickOcrString(address.city_town) || undefined);

  if (pickOcrString(address.country)) {
    pendingLabels.country = pickOcrString(address.country);
  }
  if (pickOcrString(address.state)) {
    pendingLabels.state = pickOcrString(address.state);
  }

  if (pickOcrString(idProof.id_proof_type)) {
    pendingLabels.id_proof = pickOcrString(idProof.id_proof_type);
  }
  setIf('id_proof_no', pickOcrString(idProof.id_proof_number) || undefined);
  setIf(
    'id_proof_issue_date',
    normalizeOcrDate(idProof.issue_date) || undefined,
  );
  setIf(
    'id_proof_expiry_date',
    normalizeOcrDate(idProof.expiry_date) || undefined,
  );
  setIf('id_proof_photo', pickOcrString(idProof.id_proof_photo) || undefined);

  setIf('weight', pickOcrString(physical.weight_kg) || undefined);
  setIf('height', pickOcrString(physical.height) || undefined);
  setIf('bmi', pickOcrString(physical.bmi) || undefined);

  const bloodGroup = findOptionByLabel(OCR_BLOOD_GROUPS, physical.blood_group);
  if (bloodGroup) formData.blood_group = bloodGroup.id;

  setIf('temperature', pickOcrString(vital.temperature_c) || undefined);
  if (vital.temperature_c) formData.temperature_type = '0';
  setIf('spo2', pickOcrString(vital.spo2_percent) || undefined);
  setIf('blood_pressure', pickOcrString(vital.blood_pressure) || undefined);
  setIf('pulse', pickOcrString(vital.pulse_rate) || undefined);

  const illnessName = pickOcrString(illness.illness_medical_history);
  if (illnessName) {
    formData.present_illness = [
      {id: `custom:${illnessName}`, name: illnessName},
    ];
  }
  setIf(
    'present_illness_duration',
    pickOcrString(illness.duration) || undefined,
  );

  if (Array.isArray(illness.previous_treatment)) {
    const matched = illness.previous_treatment
      .map(t => findOptionByLabel(OCR_PREVIOUS_TREATMENTS, t)?.id)
      .filter(Boolean);
    if (matched.length) formData.previous_treatment = matched;
  }

  const patientType = findOptionByLabel(
    OCR_PATIENT_TYPES,
    illness.type_of_patient,
  );
  if (patientType) formData.patient_type = patientType.id;

  const insuranceText = pickOcrString(insurance.insurance_details);
  if (insuranceText) {
    formData.has_insurance = true;
    formData.insurance_remarks = insuranceText;
  }

  setIf(
    'consulting_amount',
    pickOcrString(payment.consulting_amount) || undefined,
  );
  setIf('discount', pickOcrString(payment.discount_percent) || undefined);
  setIf('total_amount', pickOcrString(payment.total_amount) || undefined);
  setIf('paid_amount', pickOcrString(payment.paid_amount) || undefined);
  setIf('remark', pickOcrString(payment.remark) || undefined);
  setIf('transaction_no', pickOcrString(payment.transaction_no) || undefined);

  const paymentMode = findOptionByLabel(
    OCR_PAYMENT_MODES,
    payment.payment_mode,
  );
  if (paymentMode) formData.payment_mode = paymentMode.id;

  if (payment.print_payment_receipt != null) {
    formData.print_receipt = isOcrTruthy(payment.print_payment_receipt);
  }

  if (pickOcrString(additional.reference_from)) {
    pendingLabels.reference_from = pickOcrString(additional.reference_from);
  }
  setIf(
    'reference_more_info',
    pickOcrString(additional.reference_remarks) || undefined,
  );
  if (pickOcrString(additional.source_panel)) {
    pendingLabels.source_panel = pickOcrString(additional.source_panel);
  }

  return {formData, pendingLabels};
};

const PatientWizardForm = ({navigation, route}) => {
  const {
    isEdit = false,
    patientId = null,
    initialPatient = null,
    // user,
    // software_type = 1,
  } = route?.params || {};
  const {dirtyRef, markFormDirty} = useFormDirtyTracker();
  const {
    addPatientPrefillFormData,
    clearAddPatientPrefillFormData,
    getAddPatientPrefillFormData,
  } = useAddPatientPrefill();
  console.log('addPatientPrefillFormData: ', addPatientPrefillFormData);
  const ocrPendingLabelsRef = useRef(null);
  const [ocrResolveTick, setOcrResolveTick] = useState(0);

  const {user} = useContext(AuthContext);
  const software_type = user?.software_type || 1;
  // console.log(software_type);

  const {setLoading, loading} = useLoading();
  const formRef = useRef(null);
  useLayoutEffect(() => {
    navigation.setOptions({
      title: isEdit ? 'Edit Patient Basic Details' : 'Add Patient',
      headerRight: () => (
        <HeaderSetting route={Routes.setting.PatientSettings} />
      ),
    });
  }, [navigation, isEdit]);
  // States from Step 1
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [idProofTypes, setIdProofTypes] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [occupation, setOccupation] = useState([]);
  const [maritalstatus, setMaritalstatus] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [sourcePanels, setSourcePanels] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const [attendant, setAttendant] = useState(false);
  const [bookingStatuses, setBookingStatuses] = useState([]);
  const [therapies, setTherapies] = useState([]);
  const [billTypes, setBillTypes] = useState([]);
  const [titles, setTitles] = useState([]);
  const [referencefroms, setReferencefroms] = useState([]);
  const [selectedIdProofFile, setSelectedIdProofFile] = useState(null);
  const [profilePicture, setProfilePicture] = useState(null);
  const [error, setError] = useState('');

  // States from Step 2
  const [bloodGroups, setBloodGroups] = useState([]);
  const [patientTypes, setPatientTypes] = useState([]);
  const previoustreatmentData = [
    {id: 'Allopathy', name: 'Allopathy'},
    {id: 'Ayurved', name: 'Ayurved'},
    {id: 'Homeopathy', name: 'Homeopathy'},
    {id: 'Naturopathy', name: 'Naturopathy'},
    {id: 'Accupunture', name: 'Accupunture'},
    {id: 'Home Remedies', name: 'Home Remedies'},
    {id: 'Other', name: 'Other'},
  ];

  // States from Step 3
  const [paymentModes, setPaymentModes] = useState([]);
  const [receivedByList, setReceivedByList] = useState([]);
  const [consultationSettings, setConsultationSettings] = useState({});
  const [formLoading, setFormLoading] = useState(false);

  // Settings
  const [settings, setSettings] = useState(null);
  const [uniqNumberSetting, setuniqNumberSetting] = useState([]);
  const [lastUhidNo, setLastUhidNo] = useState(null);
  const [lastOpdNo, setLastOpdNo] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [formData, setFormData] = useState({});

  const [accordionStates, setAccordionStates] = useState({
    basicInfo: true,
    additionalInfo: false,
    idProof: false,
    department: true,
    leadSource: false,
    physical: false,
    vital: false,
    illness: false,
    insurance: software_type === 2 ? true : false,
    payment: false,
  });

  const toggleAccordion = key => {
    setAccordionStates(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Fetch patient form settings
  const fetchPatientFormSettings = async () => {
    try {
      const response = await api.getPatientFormSettings();
      const data = response.data?.data || {};

      setSettings({
        additional_info: data.additional_info ?? true,
        id_proof: data.id_proof ?? true,
        department: data.department ?? true,
        load_source: data.load_source ?? true,
        physical_data: data.physical_data ?? true,
        vital_data: data.vital_data ?? true,
        illness_history: data.illness_history ?? true,
        insurance_details:
          data.insurance_details ?? software_type === 2 ? true : false,
        payment_billing: data.payment_billing ?? true,
        registration_charges: data.registration_charges ?? true,
        other_charges: data.other_charges ?? true,
      });

      return true;
    } catch (error) {
      setSettings({
        additional_info: true,
        id_proof: true,
        department: true,
        load_source: true,
        physical_data: true,
        vital_data: true,
        illness_history: true,
        insurance_details: software_type === 2 ? true : false,
        payment_billing: true,
        registration_charges: true,
        other_charges: true,
      });
      return false;
    }
  };

  const fetchPatientById = async id => {
    const res = await getPatientById(id);
    const p = res.data?.data || {};
    const convertedCaseDate = isEdit
      ? convertDateFormat(p.registration_date)
      : currentDate();
    const convertedDob = isEdit ? convertDateFormat(p.dob) : '';
    return {
      ...p,
      gender:
        p.gender?.id !== undefined
          ? p.gender
          : {
              id: Number(p.gender ?? 1),
              title: p.gender_title || 'Male',
              icon: 'male',
            },
      has_insurance: !!p.has_insurance,
      registration_date: convertedCaseDate,
      dob: convertedDob,
      anniversary_date: convertDateFormat(p.anniversary_date),
      id_proof_issue_date: convertDateFormat(p.id_proof_issue_date),
      id_proof_expiry_date: convertDateFormat(p.id_proof_expiry_date),
      insurance_exp_date: convertDateFormat(p.insurance_exp_date),
      addressline1: p.address?.addressline1 || '',
      city_id: p.address?.city_id || '',
      city_name: p.address?.city_name || '',
      state_id: p.address?.state_id || '',
      country_id: p.address?.country_id || '',
      area: p.address?.area || '',
      pincode: p.address?.pincode || '',
      weight: toStr(p.firstvital?.weight) || '',
      weight_type: toStr(p.firstvital?.weight_type) || '',
      height: toStr(p.firstvital?.height) || '',
      height_type: toStr(p.firstvital?.height_type) || '',
      bmi: toStr(p.firstvital?.bmi) || '',
      blood_group: toStr(p.firstvital?.blood_group) || '',
      temperature: toStr(p.firstvital?.temperature) || '',
      temperature_type: toStr(p.firstvital?.temperature_type) || '',
      spo2: toStr(p.firstvital?.spo2) || '',
      blood_pressure: toStr(p.firstvital?.blood_pressure) || '',
      pulse: toStr(p.firstvital?.pulse) || '',
      previous_treatment: p.current_case?.previous_treatment || [],
      present_illness: Array.isArray(p.current_case?.present_illnesses)
        ? p.current_case.present_illnesses
            .map(row => {
              const name = (row.illness?.name || '').trim();
              return {
                id:
                  row.illness?.id ??
                  row.master_present_illness_id ??
                  (name ? `custom:${name}` : null),
                name,
              };
            })
            .filter(x => x.name)
            .reduce(
              (acc, cur) => {
                const key = cur.id ? `#${cur.id}` : cur.name.toLowerCase();
                if (!acc._seen.has(key)) {
                  acc._seen.add(key);
                  acc.list.push(cur);
                }
                return acc;
              },
              {_seen: new Set(), list: []},
            ).list
        : [],
    };
  };

  const fetchUniqueIdSetting = async () => {
    try {
      const types = ['case', 'uhid'];
      const response = await getUniqueIdSettingsByType(types);

      if (response.status === 200) {
        setuniqNumberSetting(response.data.data || []);
        return true;
      }
      return false;
    } catch (error) {
      setuniqNumberSetting([]);
      return false;
    }
  };

  const initializeSettings = async () => {
    setLoading(true);
    setIsInitialized(false);

    try {
      const [settingsResult, uniqueIdResult, patientResult] =
        await Promise.allSettled([
          fetchPatientFormSettings(),
          fetchUniqueIdSetting(),
          isEdit && patientId && !initialPatient
            ? fetchPatientById(patientId)
            : Promise.resolve(initialPatient || null),
        ]);

      if (patientResult?.status === 'fulfilled' && patientResult.value) {
        setFormData(patientResult.value);
      } else if (initialPatient) {
        setFormData(initialPatient);
      } else if (!isEdit) {
        // Prefer React state; fall back to sync ref (set before navigate may re-render)
        const prefillData =
          addPatientPrefillFormData ?? getAddPatientPrefillFormData();
        const structured = prefillData?.structured;

        if (isValidOcrStructured(structured)) {
          const {formData: ocrFormData, pendingLabels} =
            mapOcrStructuredToFormData(structured);
          if (
            Object.keys(ocrFormData).length ||
            Object.keys(pendingLabels).length
          ) {
            setFormData(ocrFormData);
            ocrPendingLabelsRef.current = pendingLabels;
            setOcrResolveTick(t => t + 1);
          }
          clearAddPatientPrefillFormData();
        }
      }

      setIsInitialized(true);
    } catch (error) {
      console.error('Error initializing settings:', error);
      setIsInitialized(true);
    } finally {
      setLoading(false);
    }
  };

  const fetchformSettings = async () => {
    try {
      setFormLoading(true);
      const response = await api.get('patient/form-settings');
      const data = response.data.data;
      setCountries(data.country || []);
      setDepartments(data.consultation || []);
      setIdProofTypes(data.id_proof_types || []);
      setTitles(prepareDropdownData(data.titles || []));
      setMaritalstatus(data.maritial_status || []);
      setOccupation(data.occupation || []);
      setReferencefroms(data.lead_sources || []);
      setSourcePanels(data.sourcepanel || []);

      // Extract last UHID and OPD numbers from response
      setLastUhidNo(data.last_uhid_no || null);
      setLastOpdNo(data.last_opd_no || null);
    } catch (error) {
      console.error('Error fetching Setting:', error);
    } finally {
      setFormLoading(false);
    }
  };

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

  const fetchConsultationSetting = async (doctorId, sourcePanelId) => {
    try {
      const params = {};
      if (doctorId) {
        params.id = doctorId;
      }
      if (sourcePanelId) {
        params.source_panel_id = sourcePanelId;
      }
      const response = await api.get('/setting/consultation-settings', params);
      // console.log('Consultation Settings Response:', params);
      // console.log('Consultation Settings Response:', response.data);
      setConsultationSettings(response.data.data);
    } catch (error) {
      console.error('Error fetching consultation settings:', error);
    }
  };

  useEffect(() => {
    initializeSettings();
    fetchformSettings();
    fetchUsers();

    setDistricts([
      {id: '1', name: 'District 1'},
      {id: '2', name: 'District 2'},
      {id: '3', name: 'District 3'},
    ]);

    setBookingStatuses([
      {id: '1', name: 'Confirmed'},
      {id: '2', name: 'Pending'},
      {id: '3', name: 'Cancelled'},
    ]);

    setTherapies([
      {id: '1', name: 'Massage'},
      {id: '2', name: 'Acupuncture'},
      {id: '3', name: 'Physiotherapy'},
    ]);

    setBillTypes([
      {id: '1', name: 'Bill'},
      {id: '2', name: 'Estimate'},
    ]);

    setBloodGroups([
      {id: '1', name: 'A+'},
      {id: '2', name: 'A-'},
      {id: '3', name: 'B+'},
      {id: '4', name: 'B-'},
      {id: '5', name: 'AB+'},
      {id: '6', name: 'AB-'},
      {id: '7', name: 'O+'},
      {id: '8', name: 'O-'},
    ]);

    setPatientTypes([
      {id: '1', name: 'Vulnerable'},
      {id: '2', name: 'Emergency'},
    ]);

    setPaymentModes([
      {id: '1', name: 'Cash'},
      {id: '2', name: 'Credit Card'},
      {id: '3', name: 'Debit Card'},
      {id: '4', name: 'UPI'},
      {id: '5', name: 'Net Banking'},
    ]);
  }, [isEdit, patientId]);

  // Now API is called directly on doctor/source_panel change in the onChange handlers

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

  useEffect(() => {
    if (!isEdit || !formData) return;

    const cid = formData.country_id;
    const sid = formData.state_id;
    const cityId = formData.city_id;

    if (!countries.length || !cid) return;

    formRef.current?.setFieldValue('country_id', cid, false);
    (async () => {
      await fetchStates(cid);
      if (sid) {
        formRef.current?.setFieldValue('state_id', sid, false);
        if (cityId) {
          formRef.current?.setFieldValue('city_id', cityId, false);
        }
      }
    })();
  }, [isEdit, formData, countries.length]); // Removed fetchStates from dependency array

  // Resolve OCR label strings → dropdown option IDs once form-settings options load
  useEffect(() => {
    if (isEdit) return;
    const pending = ocrPendingLabelsRef.current;
    if (!pending || !Object.keys(pending).length) return;

    let cancelled = false;

    const resolvePendingLabels = async () => {
      const updates = {};
      const resolvedKeys = [];

      if (pending.occupation && occupation.length) {
        const match = findOptionByLabel(occupation, pending.occupation);
        if (match) {
          updates.occupation = match.id;
          resolvedKeys.push('occupation');
        }
      }

      if (pending.marital_status && maritalstatus.length) {
        const match = findOptionByLabel(maritalstatus, pending.marital_status);
        if (match) {
          updates.marital_status = match.id;
          resolvedKeys.push('marital_status');
        }
      }

      if (pending.id_proof && idProofTypes.length) {
        const match = findOptionByLabel(idProofTypes, pending.id_proof);
        if (match) {
          updates.id_proof = match.id;
          resolvedKeys.push('id_proof');
        }
      }

      if (pending.reference_from && referencefroms.length) {
        const match = findOptionByLabel(referencefroms, pending.reference_from);
        if (match) {
          updates.reference_from_id = match.id;
          resolvedKeys.push('reference_from');
        }
      }

      if (pending.source_panel && sourcePanels.length) {
        const match = findOptionByLabel(sourcePanels, pending.source_panel);
        if (match) {
          updates.source_panel_id = match.id;
          resolvedKeys.push('source_panel');
        }
      }

      if (pending.country && countries.length) {
        const matchCountry = findOptionByLabel(countries, pending.country);
        if (matchCountry) {
          updates.country_id = matchCountry.id;
          resolvedKeys.push('country');
          try {
            const response = await api.state(matchCountry.id);
            if (response.status === 200) {
              const stateList = response.data.data || [];
              setStates(stateList);
              if (pending.state) {
                const matchState = findOptionByLabel(stateList, pending.state);
                if (matchState) {
                  updates.state_id = matchState.id;
                }
                resolvedKeys.push('state');
              }
            }
          } catch (error) {
            console.error('Error resolving OCR country/state:', error);
            if (pending.state) resolvedKeys.push('state');
          }
        }
      }

      if (cancelled) return;

      if (resolvedKeys.length) {
        const nextPending = {...ocrPendingLabelsRef.current};
        resolvedKeys.forEach(key => {
          delete nextPending[key];
        });
        ocrPendingLabelsRef.current = Object.keys(nextPending).length
          ? nextPending
          : null;

        if (Object.keys(updates).length) {
          setFormData(prev => ({...prev, ...updates}));
          Object.entries(updates).forEach(([key, value]) => {
            formRef.current?.setFieldValue(key, value, false);
          });
        }
      }
    };

    resolvePendingLabels();

    return () => {
      cancelled = true;
    };
  }, [
    isEdit,
    countries,
    occupation,
    maritalstatus,
    idProofTypes,
    referencefroms,
    sourcePanels,
    ocrResolveTick,
  ]);

  const handleCitySelect = async (city, setFieldValue) => {
    setSelectedCity(city);
    setFieldValue('city_id', city.id);
    setFieldValue('city_name', city.name);

    try {
      const locationData = await api.fetchLocationByCity(city.id);
      if (locationData && locationData.data && locationData.data.data) {
        const {state_id, country_id} = locationData.data.data;

        setFieldValue('country_id', country_id);
        await fetchStates(country_id);

        setFieldValue('state_id', state_id);
      }
    } catch (error) {
      console.error('Error fetching location by city:', error);
    }
  };

  const OnDoctorByDepartment = async (department, setFieldValue) => {
    setFieldValue('department_id', department);
    setFieldValue('doctor_id', '');

    try {
      const userData = await api.userList({sub_department_id: department});
      if (userData && userData.data && userData.data.data) {
        const data = userData.data.data;
        setDoctors(data);
      }
    } catch (error) {
      console.error('Error fetching Dr by Department:', error);
    }
  };

  const genders = [
    {id: 1, title: 'Male', icon: 'male'},
    {id: 0, title: 'Female', icon: 'female'},
    {id: 2, title: 'Other', icon: 'transgender-alt'},
  ];

  const titleGenderMap = {
    0: {id: 1, title: 'Male', icon: 'male'},
    1: {id: 0, title: 'Female', icon: 'female'},
    2: {id: 0, title: 'Female', icon: 'female'},
    3: {id: 0, title: 'Female', icon: 'female'},
    10: {id: 1, title: 'Male', icon: 'male'},
    11: {id: 0, title: 'Female', icon: 'female'},
    4: null,
    5: {id: 1, title: 'Male', icon: 'male'},
    6: {id: 1, title: 'Male', icon: 'male'},
    7: {id: 0, title: 'Female', icon: 'female'},
    8: {id: 0, title: 'Female', icon: 'female'},
    9: null,
    12: null,
  };

  const handleTitleChange = (value, setFieldValue) => {
    const genderData = titleGenderMap[value];
    setFieldValue('hnr_name', value);
    if (genderData) {
      setFieldValue('gender', genderData);
    }
  };

  const handleFileSelect = (file, error, setFieldValue) => {
    if (error) {
      setError('Error selecting file: ' + error.message);
      setSelectedIdProofFile(null);
      setFieldValue('id_proof_photo', '');
      return;
    }

    if (file && file.uri) {
      setFieldValue('id_proof_photo', file);
      setSelectedIdProofFile(file);
      setError('');
    } else {
      setFieldValue('id_proof_photo', '');
      setSelectedIdProofFile(null);
    }
  };

  const upsertIllness = (list, item) => {
    const key = (item.name || '').trim().toLowerCase();
    if (!key) return list;
    const exists = list.some(x => (x.name || '').trim().toLowerCase() === key);
    return exists ? list : [...list, item];
  };

  const calculateTotal = (values, setFieldValue) => {
    const consulting = Number.parseFloat(values.consulting_amount) || 0;
    const registration = Number.parseFloat(values.registration_amount) || 0;
    const other = Number.parseFloat(values.other_charges) || 0;
    const discountInput = values.discount || '';

    const subtotal = consulting + registration + other;

    let discountAmount = 0;

    if (discountInput.toString().trim().endsWith('%')) {
      const percentageValue = Number.parseFloat(
        discountInput.replace('%', '').trim(),
      );
      if (!isNaN(percentageValue)) {
        discountAmount = (subtotal * percentageValue) / 100;
      }
    } else {
      discountAmount = Number.parseFloat(discountInput) || 0;
    }

    const finalTotal = Math.max(0, subtotal - discountAmount);

    setFieldValue('total_amount', finalTotal.toFixed(2).toString());
    setFieldValue('paid_amount', finalTotal.toFixed(2).toString());
  };

  const getPaymentModeName = id =>
    paymentModes.find(m => String(m.id) === String(id))?.name || '';

  const handleFinalSubmit = async values => {
    values.name = [
      values.title,
      values.first_name,
      values.middle_name,
      values.last_name,
    ]
      .filter(Boolean)
      .join(' ');

    try {
      setFormLoading(true);
      const formDataObj = buildPatientPayload(values, user);
      // console.log('Submitting Patient Form Data:', formDataObj);
      const result =
        isEdit && patientId
          ? await updatePatient(patientId, formDataObj)
          : await createPatient(formDataObj);
      if (result.status !== 200) {
        const errorMessage =
          result.data?.message ||
          result.data?.error ||
          result.message ||
          'Failed to save patient';
        console.error('API Error Response:', result);
        AlertError('Error', errorMessage);
      } else {
        AlertSuccess(
          'Success',
          result.data.message ||
            (isEdit
              ? 'Patient updated successfully'
              : 'Patient created successfully'),
        );
        // console.log('Patient saved successfully:', result.data);
        if (!isEdit && values.print_receipt == 1) {
          if (result.data?.data?.print_receipt_id > 0) {
            handlePrint(
              'payment_receipt',
              result.data?.data?.print_receipt_id,
              navigation.navigate,
            );
          } else {
            navigation.navigate(Routes.PatientList);
          }
        } else {
          navigation.navigate(Routes.PatientList);
        }
      }
    } catch (error) {
      console.error('Error create Patient:', error);
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Failed to save Patient. Please try again.';
      AlertError('Error', errorMessage);
    } finally {
      setFormLoading(false);
    }
  };

  const initialValues = {
    // Step 1 - Basic Information
    registration_date: formData?.registration_date || currentDate(),
    name: formData?.name || '',
    hnr_name: (formData?.hnr_name ?? '0').toString(),
    first_name: formData?.first_name || '',
    middle_name: formData?.middle_name || '',
    last_name: formData?.last_name || '',
    dob: formData?.dob || '',
    age: formData?.age || '',
    gender: formData?.gender || {id: 1, title: 'Male', icon: 'male'},
    addressline1: formData?.addressline1 || '',
    city_id: formData?.city_id || '',
    city_name: formData?.city_name || '',
    state_id: formData?.state_id || '',
    country_id: formData?.country_id || '',
    area: formData?.area || '',
    pincode: formData?.pincode || '',
    country_code: (formData?.country_code ?? '91').toString(),
    mobile_no: formData?.mobile_no || '',
    other_country_code: (formData?.other_country_code ?? '91').toString(),
    wa_country_code: (formData?.wa_country_code ?? '91').toString(),
    wa_number: formData?.wa_number || '',
    other_number: formData?.other_number || '',
    email: formData?.email || '',
    occupation: formData?.occupation || '',
    marital_status: formData?.marital_status || '',
    anniversary_date: formData?.anniversary_date || '',
    organisation: formData?.organisation || '',
    unique_id: formData?.unique_id || '',
    case_unique_id: formData?.case_unique_id || '',
    daily_no: formData?.daily_no || '',
    monthly_no: formData?.monthly_no || '',
    yearly_no: formData?.yearly_no || '',
    photopath: formData?.photopath || '',
    photopath_delete: formData?.photopath_delete || '',

    // Step 1 - Additional Information
    category: formData?.category || '',
    treatment_package: formData?.treatment_package || '',
    booking_status: formData?.booking_status || '',
    arrival_date: formData?.arrival_date || '',
    arrival_time: formData?.arrival_time || '',
    departure_date: formData?.departure_date || '',
    departure_time: formData?.departure_time || '',
    days: formData?.days || '',
    room_no: formData?.room_no || '',
    attendant: formData?.attendant || false,
    attendant_name: formData?.attendant_name || '',
    attendant_mobile: formData?.attendant_mobile || '',
    pick_up_time: formData?.pick_up_time || '',
    drop_time: formData?.drop_time || '',
    pickup_location: formData?.pickup_location || '',
    drop_location: formData?.drop_location || '',

    // Step 1 - ID Proof
    id_proof: formData?.id_proof || '',
    id_proof_no: formData?.id_proof_no || '',
    id_proof_photo: formData?.id_proof_photo || '',
    id_proof_issue_date: formData?.id_proof_issue_date || '',
    id_proof_expiry_date: formData?.id_proof_expiry_date || '',

    // Step 1 - Department
    department_id: formData?.department_id || '',
    doctor_id: formData?.doctor_id || '',

    // Step 1 - Lead Source
    reference_from_id: formData?.reference_from_id || '',
    reference_more_info: formData?.reference_more_info || '',
    source_panel_id: formData?.source_panel_id || '',
    therapy: formData?.therapy || '',
    type: formData?.type || '',

    // Step 2 - Physical Data
    weight: formData?.weight || '',
    weight_type: (formData?.weight_type ?? 0).toString(),
    height: formData?.height || '',
    height_type: (formData?.height_type ?? 0).toString(),
    bmi: formData?.bmi || '',
    blood_group: formData?.blood_group || '',

    // Step 2 - Vital Data
    temperature: formData?.temperature || '',
    temperature_type: (formData?.temperature_type ?? 0).toString(),
    spo2: formData?.spo2 || '',
    blood_pressure: formData?.blood_pressure || '',
    pulse: formData?.pulse || '',

    // Step 2 - Illness & History
    present_illness_id: formData?.present_illness_id || '',
    present_illness: formData?.present_illness || [],
    present_illness_duration: formData?.present_illness_duration || '',
    previous_treatment: formData?.previous_treatment || [],
    patient_type: formData?.patient_type || '',

    // Step 3 - Insurance Detail
    has_insurance: formData?.has_insurance || false,
    insurance_company_name: formData?.insurance_company_name || '',
    insurance_tpa: formData?.insurance_tpa || '',
    insurance_amount: formData?.insurance_amount || '',
    insurance_exp_date: formData?.insurance_exp_date || '',
    insurance_remarks: formData?.insurance_remarks || '',

    // Step 3 - Payment & Billing
    consulting_amount: formData?.consulting_amount || '',
    registration_amount: formData?.registration_amount || '',
    other_charges: formData?.other_charges || '',
    discount: formData?.discount || '',
    total_amount: formData?.total_amount || '',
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
    print_receipt: formData?.print_receipt || false,
  };

  useEffect(() => {
    if (consultationSettings?.consultation_fees && formRef.current) {
      const fee = consultationSettings.consultation_fees.toString();
      formRef.current.setFieldValue('consulting_amount', fee, false);
      formRef.current.setFieldValue('total_amount', fee, false);
    }
  }, [consultationSettings?.consultation_fees]);

  useUnsavedChangesGuard({
    isDirtyRef: dirtyRef,
    targetRoute: Routes.PatientList,
  });

  return (
    <Container style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{flex: 1}}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            enableReinitialize
            innerRef={formRef}
            onSubmit={handleFinalSubmit}>
            {({
              dirty,
              handleChange,
              handleBlur,
              handleSubmit,
              setFieldValue,
              values,
              errors,
              touched,
            }) => {
              markFormDirty(dirty);
              return (
                <ScrollView showsVerticalScrollIndicator={false}>
                  {/* STEP 1: BASIC INFORMATION */}
                  <Layout style={styles.card}>
                    <Text size={20} lineHeight={24} bold marginBottom={16}>
                      Basic Information
                    </Text>
                    {software_type < 5 &&
                      !isEdit &&
                      (lastUhidNo || lastOpdNo) && (
                        <View style={styles.lastNumbersContainer}>
                          {lastUhidNo && (
                            <Text
                              size={11}
                              color={Colors.GrayBlue}
                              style={styles.lastNumberItem}>
                              Last UHID: <Text semiBold>{lastUhidNo}</Text>
                            </Text>
                          )}
                          {lastOpdNo && (
                            <Text
                              size={11}
                              color={Colors.GrayBlue}
                              style={styles.lastNumberItem}>
                              Last OPD: <Text semiBold>{lastOpdNo}</Text>
                            </Text>
                          )}
                        </View>
                      )}
                    <FloatingDatePickerApp
                      placeholder={'Registration Date'}
                      value={values.registration_date}
                      onChangeDate={date =>
                        setFieldValue('registration_date', date)
                      }
                      marginTop={5}
                    />

                    {software_type === 6 && (
                      <>
                        <FloatingInputApp
                          placeholder={'Search Patient'}
                          value={values.name}
                          onChangeText={handleChange('name')}
                          onBlur={handleBlur('name')}
                          errorMessage={touched.name && errors.name}
                          marginTop={16}
                        />
                        <FloatingInputApp
                          placeholder={'Mobile'}
                          keyboardType="phone-pad"
                          marginTop={16}
                          value={values.mobile_no}
                          onChangeText={handleChange('mobile_no')}
                          onBlur={handleBlur('mobile_no')}
                        />
                      </>
                    )}

                    {(software_type === 1 || software_type === 4) && (
                      <>
                        <View style={styles.OPUHIDRow}>
                          {!uniqNumberSetting?.uhid?.auto_generate && (
                            <FloatingInputApp
                              placeholder={'UHID No'}
                              styleView={styles.inputHalf}
                              value={values.unique_id}
                              onChangeText={handleChange('unique_id')}
                              onBlur={handleBlur('unique_id')}
                            />
                          )}
                          {!uniqNumberSetting?.case?.auto_generate && (
                            <FloatingInputApp
                              placeholder={'OPD No'}
                              styleView={styles.inputHalf}
                              value={values.case_unique_id}
                              onChangeText={handleChange('case_unique_id')}
                              onBlur={handleBlur('case_unique_id')}
                            />
                          )}
                        </View>
                      </>
                    )}

                    {software_type === 4 && (
                      <>
                        <FloatingInputApp
                          placeholder={'Daily No'}
                          marginTop={16}
                          value={values.daily_no}
                          onChangeText={handleChange('daily_no')}
                          onBlur={handleBlur('daily_no')}
                        />
                        <FloatingInputApp
                          placeholder={'Monthly No'}
                          marginTop={16}
                          value={values.monthly_no}
                          onChangeText={handleChange('monthly_no')}
                          onBlur={handleBlur('monthly_no')}
                        />
                        <FloatingInputApp
                          placeholder={'Yearly No'}
                          marginTop={16}
                          value={values.yearly_no}
                          onChangeText={handleChange('yearly_no')}
                          onBlur={handleBlur('yearly_no')}
                        />
                      </>
                    )}

                    {software_type !== 6 && (
                      <>
                        <View style={[styles.inputRow, {marginTop: scale(16)}]}>
                          <FloatingDropdownApp
                            placeholder="Title"
                            data={titles}
                            selectedValue={values.hnr_name}
                            onValueChange={value =>
                              handleTitleChange(value, setFieldValue)
                            }
                            styleView={styles.titleInput}
                          />
                          <FloatingInputApp
                            placeholder={'First Name'}
                            styleView={styles.firstNameInput}
                            value={values.first_name}
                            onChangeText={handleChange('first_name')}
                            onBlur={handleBlur('first_name')}
                            errorMessage={
                              touched.first_name && errors.first_name
                            }
                          />
                        </View>

                        <View style={[styles.inputRow, {marginTop: scale(16)}]}>
                          <FloatingInputApp
                            placeholder={'Middle Name'}
                            styleView={styles.inputHalf}
                            value={values.middle_name}
                            onChangeText={handleChange('middle_name')}
                            onBlur={handleBlur('middle_name')}
                          />
                          <FloatingInputApp
                            placeholder={'Last Name'}
                            styleView={styles.inputHalf}
                            value={values.last_name}
                            onChangeText={handleChange('last_name')}
                            onBlur={handleBlur('last_name')}
                            errorMessage={touched.last_name && errors.last_name}
                          />
                        </View>

                        <View style={styles.inputRow}>
                          <FloatingDatePickerApp
                            placeholder={'dob'}
                            value={values.dob}
                            onChangeDate={date => {
                              setFieldValue('dob', date);
                              const calculatedAge = calculateAge(date);
                              setFieldValue('age', calculatedAge);
                            }}
                            styleView={styles.inputHalf}
                          />
                          <FloatingInputApp
                            placeholder={'Age'}
                            styleView={styles.inputHalf}
                            value={values.age}
                            onChangeText={handleChange('age')}
                            onBlur={handleBlur('age')}
                            keyboardType="number-pad"
                          />
                        </View>

                        <View style={styles.gendersMain}>
                          <View style={styles.genders}>
                            {genders.map((item, index) => (
                              <GenderItem
                                key={item.id.toString()}
                                {...item}
                                isChoose={item.id === values.gender.id}
                                isLastItem={index === genders.length - 1}
                                onPress={() => setFieldValue('gender', item)}
                              />
                            ))}
                          </View>
                        </View>

                        <FloatingInputApp
                          placeholder={'Address'}
                          marginTop={24}
                          value={values.addressline1}
                          onChangeText={handleChange('addressline1')}
                          onBlur={handleBlur('addressline1')}
                        />

                        <View style={styles.inputRow}>
                          <FloatingInputApp
                            placeholder={'Area'}
                            styleView={styles.inputHalf}
                            value={values.area}
                            onChangeText={handleChange('area')}
                            onBlur={handleBlur('area')}
                          />
                          <FloatingInputApp
                            placeholder={'Pincode'}
                            keyboardType="number-pad"
                            styleView={styles.inputHalf}
                            value={values.pincode}
                            onChangeText={handleChange('pincode')}
                            onBlur={handleBlur('pincode')}
                          />
                        </View>

                        {/* <CityAutocomplete
                          title="City"
                          marginTop={6}
                          value={values.city_name}
                          onSelectCity={city =>
                            handleCitySelect(city, setFieldValue)
                          }
                        /> */}
                        <Autocomplete
                          marginTop={16}
                          placeholder="City"
                          value={values.city_name}
                          onSelectItem={city => {
                            handleCitySelect(city, setFieldValue);
                          }}
                          clearInput={false}
                          endpoint="/city/search"
                        />

                        <FloatingDropdownApp
                          placeholder="State"
                          marginTop={16}
                          data={states}
                          containerStyle={styles.inputHalf}
                          selectedValue={values.state_id}
                          onValueChange={value =>
                            setFieldValue('state_id', value)
                          }
                          disabled={true}
                        />

                        <FloatingDropdownApp
                          placeholder="Country"
                          marginTop={16}
                          data={countries}
                          containerStyle={styles.inputHalf}
                          selectedValue={values.country_id}
                          onValueChange={value => {
                            setFieldValue('country_id', value);
                            fetchStates(value);
                          }}
                          disabled={true}
                        />

                        <View style={[styles.inputRow, {marginTop: scale(16)}]}>
                          <FloatingInputApp
                            placeholder={'Code'}
                            styleView={styles.codeInput}
                            value={values.wa_country_code}
                            onChangeText={handleChange('wa_country_code')}
                          />
                          <FloatingInputApp
                            placeholder={'Whatsapp No'}
                            styleView={styles.mobileInput}
                            keyboardType="phone-pad"
                            value={values.wa_number}
                            onChangeText={text => {
                              setFieldValue('wa_number', text);
                              setFieldValue('mobile_no', text);
                            }}
                            onBlur={handleBlur('wa_number')}
                          />
                        </View>

                        <View style={[styles.inputRow, {marginTop: scale(16)}]}>
                          <FloatingInputApp
                            placeholder={'Code'}
                            styleView={styles.codeInput}
                            value={values.country_code}
                            onChangeText={handleChange('country_code')}
                          />
                          <FloatingInputApp
                            placeholder={'Mobile'}
                            styleView={styles.mobileInput}
                            keyboardType="phone-pad"
                            value={values.mobile_no}
                            onChangeText={handleChange('mobile_no')}
                            onBlur={handleBlur('mobile_no')}
                          />
                        </View>

                        <View style={[styles.inputRow, {marginTop: scale(16)}]}>
                          <FloatingInputApp
                            placeholder={'Code'}
                            styleView={styles.codeInput}
                            value={values.other_country_code}
                            onChangeText={handleChange('other_country_code')}
                          />
                          <FloatingInputApp
                            placeholder={'Other Mobile'}
                            styleView={styles.mobileInput}
                            keyboardType="phone-pad"
                            value={values.other_number}
                            onChangeText={handleChange('other_number')}
                            onBlur={handleBlur('other_number')}
                          />
                        </View>

                        <FloatingInputApp
                          placeholder={'Email'}
                          keyboardType="email-address"
                          marginTop={16}
                          value={values.email}
                          onChangeText={handleChange('email')}
                          onBlur={handleBlur('email')}
                        />

                        <FloatingDropdownApp
                          placeholder="Occupation"
                          data={occupation}
                          selectedValue={values.occupation}
                          onValueChange={value =>
                            setFieldValue('occupation', value)
                          }
                          marginTop={16}
                        />

                        <FloatingDropdownApp
                          placeholder="Marital Status"
                          data={maritalstatus}
                          selectedValue={values.marital_status}
                          onValueChange={value =>
                            setFieldValue('marital_status', value)
                          }
                          marginTop={16}
                        />

                        {values.marital_status === 2 && (
                          <FloatingDatePickerApp
                            placeholder={'Anniversary Date'}
                            value={values.anniversary_date}
                            onChangeDate={date =>
                              setFieldValue('anniversary_date', date)
                            }
                            marginTop={16}
                          />
                        )}
                      </>
                    )}

                    {software_type === 6 && (
                      <>
                        <FloatingInputApp
                          placeholder={'Name'}
                          value={values.name}
                          onChangeText={handleChange('name')}
                          onBlur={handleBlur('name')}
                          errorMessage={touched.name && errors.name}
                          marginTop={16}
                        />
                        <FloatingInputApp
                          placeholder={'Email'}
                          keyboardType="email-address"
                          marginTop={16}
                          value={values.email}
                          onChangeText={handleChange('email')}
                          onBlur={handleBlur('email')}
                        />
                        {/* <CityAutocomplete
                          title="City"
                          marginTop={10}
                          value={values.city_name}
                          onSelectCity={city =>
                            handleCitySelect(city, setFieldValue)
                          }
                        /> */}
                        <Autocomplete
                          placeholder="City"
                          value={values.city_name}
                          onSelectItem={city => {
                            handleCitySelect(city, setFieldValue);
                          }}
                          clearInput={false}
                          endpoint="/city/search"
                        />
                        <FloatingDropdownApp
                          placeholder="Reference From"
                          data={sourcePanels}
                          selectedValue={values.reference_from_id}
                          onValueChange={value =>
                            setFieldValue('reference_from_id', value)
                          }
                          marginTop={16}
                        />
                        <FloatingInputApp
                          placeholder={'Reference Remarks'}
                          value={values.reference_more_info}
                          onChangeText={handleChange('reference_more_info')}
                          onBlur={handleBlur('reference_more_info')}
                          marginTop={16}
                        />
                        <FloatingDropdownApp
                          placeholder="Therapy"
                          data={therapies}
                          selectedValue={values.therapy}
                          onValueChange={value =>
                            setFieldValue('therapy', value)
                          }
                          marginTop={16}
                        />
                        <FloatingDropdownApp
                          placeholder="Type (Bill / Estimate)"
                          data={billTypes}
                          selectedValue={values.type}
                          onValueChange={value => setFieldValue('type', value)}
                          marginTop={16}
                        />
                      </>
                    )}
                  </Layout>

                  {/* Profile Picture */}
                  <Layout style={styles.card}>
                    <Text size={20} lineHeight={24} bold marginBottom={16}>
                      Profile Picture
                    </Text>
                    <ImageUpload
                      title="Profile Picture"
                      mode="single"
                      value={values.photopath}
                      onChange={file => setFieldValue('photopath', file)}
                      onRemove={() => setFieldValue('photopath_delete', 1)}
                    />
                  </Layout>

                  {/* Additional Information */}
                  {settings?.additional_info && software_type !== 6 && (
                    <AccordionCard
                      title="Additional Information"
                      isExpanded={accordionStates.additionalInfo}
                      onToggle={() => toggleAccordion('additionalInfo')}>
                      <FloatingInputApp
                        placeholder={'Category'}
                        marginTop={5}
                        value={values.category}
                        onChangeText={handleChange('category')}
                        onBlur={handleBlur('category')}
                      />

                      {[2, 3, 5].includes(software_type) && (
                        <>
                          <FloatingInputApp
                            placeholder={'Treatment Package'}
                            marginTop={16}
                            value={values.treatment_package}
                            onChangeText={handleChange('treatment_package')}
                            onBlur={handleBlur('treatment_package')}
                          />
                          <FloatingDropdownApp
                            placeholder="Booking Status"
                            data={bookingStatuses}
                            selectedValue={values.booking_status}
                            onValueChange={value =>
                              setFieldValue('booking_status', value)
                            }
                            marginTop={16}
                          />
                          <View style={styles.inputRow}>
                            <FloatingDatePickerApp
                              placeholder={'Arrival Date'}
                              styleView={styles.inputHalf}
                              value={values.arrival_date}
                              onChangeDate={date =>
                                setFieldValue('arrival_date', date)
                              }
                            />
                            <FloatingInputApp
                              placeholder={'Arrival Time'}
                              styleView={styles.inputHalf}
                              value={values.arrival_time}
                              onChangeText={handleChange('arrival_time')}
                              onBlur={handleBlur('arrival_time')}
                            />
                          </View>
                          <View style={styles.inputRow}>
                            <FloatingDatePickerApp
                              placeholder={'Departure Date'}
                              styleView={styles.inputHalf}
                              value={values.departure_date}
                              onChangeDate={date =>
                                setFieldValue('departure_date', date)
                              }
                            />
                            <FloatingInputApp
                              placeholder={'Departure Time'}
                              styleView={styles.inputHalf}
                              value={values.departure_time}
                              onChangeText={handleChange('departure_time')}
                              onBlur={handleBlur('departure_time')}
                            />
                          </View>
                          <FloatingInputApp
                            placeholder={'Days'}
                            marginTop={16}
                            value={values.days}
                            onChangeText={handleChange('days')}
                            onBlur={handleBlur('days')}
                            keyboardType="numeric"
                          />
                          <FloatingInputApp
                            placeholder={'Room No'}
                            marginTop={16}
                            value={values.room_no}
                            onChangeText={handleChange('room_no')}
                            onBlur={handleBlur('room_no')}
                          />
                          <View style={styles.toggleContainer}>
                            <Text>Attendant</Text>
                            <Switch
                              value={values.attendant}
                              onValueChange={value => {
                                setFieldValue('attendant', value);
                                setAttendant(value);
                              }}
                              trackColor={{
                                false: '#D1D5DB',
                                true: Colors.LogoColor,
                              }}
                              thumbColor={'#FFFFFF'}
                            />
                          </View>
                          {attendant && (
                            <>
                              <FloatingInputApp
                                placeholder={'Attendant Name'}
                                marginTop={16}
                                value={values.attendant_name}
                                onChangeText={handleChange('attendant_name')}
                                onBlur={handleBlur('attendant_name')}
                              />
                              <FloatingInputApp
                                placeholder={'Attendant Mobile'}
                                marginTop={16}
                                value={values.attendant_mobile}
                                onChangeText={handleChange('attendant_mobile')}
                                onBlur={handleBlur('attendant_mobile')}
                                keyboardType="phone-pad"
                              />
                            </>
                          )}
                          <View style={styles.inputRow}>
                            <FloatingInputApp
                              placeholder={'Pick up Time'}
                              styleView={styles.inputHalf}
                              value={values.pick_up_time}
                              onChangeText={handleChange('pick_up_time')}
                              onBlur={handleBlur('pick_up_time')}
                            />
                            <FloatingInputApp
                              placeholder={'Drop Time'}
                              styleView={styles.inputHalf}
                              value={values.drop_time}
                              onChangeText={handleChange('drop_time')}
                              onBlur={handleBlur('drop_time')}
                            />
                          </View>
                          <FloatingInputApp
                            placeholder={'Pickup Location'}
                            marginTop={16}
                            value={values.pickup_location}
                            onChangeText={handleChange('pickup_location')}
                            onBlur={handleBlur('pickup_location')}
                          />
                          <FloatingInputApp
                            placeholder={'Drop Location'}
                            marginTop={16}
                            value={values.drop_location}
                            onChangeText={handleChange('drop_location')}
                            onBlur={handleBlur('drop_location')}
                          />
                        </>
                      )}
                    </AccordionCard>
                  )}

                  {/* ID Proof */}
                  {settings?.id_proof && software_type !== 6 && (
                    <AccordionCard
                      title="ID Proof"
                      isExpanded={accordionStates.idProof}
                      onToggle={() => toggleAccordion('idProof')}>
                      <FloatingDropdownApp
                        placeholder="ID Proof Type"
                        data={idProofTypes}
                        selectedValue={values.id_proof}
                        onValueChange={value =>
                          setFieldValue('id_proof', value)
                        }
                        marginTop={5}
                      />

                      <FloatingInputApp
                        placeholder={'ID Proof No'}
                        marginTop={16}
                        value={values.id_proof_no}
                        onChangeText={handleChange('id_proof_no')}
                        onBlur={handleBlur('id_proof_no')}
                      />

                      <FloatingFileUploadApp
                        selectedFile={selectedIdProofFile}
                        onFileSelect={(file, error) =>
                          handleFileSelect(file, error, setFieldValue)
                        }
                        placeholder="Upload ID Proof"
                        marginTop={16}
                        showFileNameBelow={false}
                      />

                      <View style={styles.inputRow}>
                        <FloatingDatePickerApp
                          placeholder={'Date of Issue'}
                          styleView={styles.inputHalf}
                          value={values.id_proof_issue_date}
                          onChangeDate={date =>
                            setFieldValue('id_proof_issue_date', date)
                          }
                        />
                        <FloatingDatePickerApp
                          placeholder={'Expiry'}
                          styleView={styles.inputHalf}
                          value={values.id_proof_expiry_date}
                          onChangeDate={date =>
                            setFieldValue('id_proof_expiry_date', date)
                          }
                        />
                      </View>
                    </AccordionCard>
                  )}

                  {/* Department */}
                  {settings?.department && software_type !== 6 && !isEdit && (
                    <AccordionCard
                      title="Department"
                      isExpanded={accordionStates.department}
                      onToggle={() => toggleAccordion('department')}>
                      <FloatingDropdownApp
                        placeholder="Consultation Department"
                        data={departments}
                        selectedValue={values.department_id}
                        onValueChange={value =>
                          OnDoctorByDepartment(value, setFieldValue)
                        }
                        marginTop={5}
                      />

                      <FloatingDropdownApp
                        placeholder="Doctor"
                        data={doctors}
                        selectedValue={values.doctor_id}
                        onValueChange={value => {
                          setFieldValue('doctor_id', value);
                          fetchConsultationSetting(
                            value,
                            values.source_panel_id,
                          );
                        }}
                        marginTop={16}
                      />
                    </AccordionCard>
                  )}

                  {/* Lead Source */}
                  {settings?.load_source && software_type !== 6 && (
                    <AccordionCard
                      title="Lead Source"
                      isExpanded={accordionStates.leadSource}
                      onToggle={() => toggleAccordion('leadSource')}>
                      <FloatingDropdownApp
                        placeholder="Reference From"
                        data={referencefroms}
                        selectedValue={values.reference_from_id}
                        onValueChange={value =>
                          setFieldValue('reference_from_id', value)
                        }
                        marginTop={5}
                      />
                      <FloatingInputApp
                        placeholder={'Reference Remarks'}
                        value={values.reference_more_info}
                        onChangeText={handleChange('reference_more_info')}
                        onBlur={handleBlur('reference_more_info')}
                        marginTop={16}
                      />

                      <FloatingDropdownApp
                        placeholder="Source Panel"
                        data={sourcePanels}
                        selectedValue={values.source_panel_id}
                        onValueChange={value =>
                          setFieldValue('source_panel_id', value)
                        }
                        marginTop={16}
                      />
                    </AccordionCard>
                  )}

                  {/* STEP 2: Physical Data */}
                  {settings?.physical_data && software_type !== 6 && (
                    <AccordionCard
                      title="Physical Data"
                      isExpanded={accordionStates.physical}
                      onToggle={() => toggleAccordion('physical')}>
                      <View style={styles.inputRow}>
                        <FloatingInputApp
                          placeholder={
                            values.weight_type === '0'
                              ? 'Weight (kg)'
                              : 'Weight (lb)'
                          }
                          value={values.weight}
                          onChangeText={text => {
                            handleChange('weight')(text);
                            setFieldValue(
                              'bmi',
                              calcBMI({...values, weight: text}),
                            );
                          }}
                          onBlur={handleBlur('weight')}
                          errorMessage={touched.weight && errors.weight}
                          styleView={styles.inputHalf}
                          keyboardType="numeric"
                        />
                        <FloatingDropdownApp
                          placeholder="Unit"
                          data={[
                            {id: '0', name: 'KG'},
                            {id: '1', name: 'Pound'},
                          ]}
                          selectedValue={values.weight_type}
                          styleView={styles.inputHalf}
                          onValueChange={v => {
                            setFieldValue('weight_type', v);
                            setFieldValue(
                              'bmi',
                              calcBMI({...values, weight_type: v}),
                            );
                          }}
                        />
                      </View>
                      <View style={styles.inputRow}>
                        <FloatingInputApp
                          placeholder={
                            values.height_type === '0'
                              ? 'Height (cm)'
                              : 'Height (ft)'
                          }
                          value={String(values.height || '')}
                          onChangeText={text => {
                            setFieldValue('height', text);
                            setFieldValue(
                              'bmi',
                              calcBMI({...values, height: text}),
                            );
                          }}
                          onBlur={handleBlur('height')}
                          errorMessage={touched.height && errors.height}
                          styleView={styles.inputHalf}
                          keyboardType="numeric"
                        />
                        <FloatingDropdownApp
                          placeholder="Unit"
                          data={[
                            {id: '0', name: 'CM'},
                            {id: '1', name: 'FT'},
                          ]}
                          selectedValue={values.height_type}
                          onValueChange={v => {
                            setFieldValue('height_type', v);
                            setFieldValue(
                              'bmi',
                              calcBMI({...values, height_type: v}),
                            );
                          }}
                          styleView={styles.inputHalf}
                        />
                      </View>

                      <View style={styles.inputRow}>
                        <FloatingInputApp
                          placeholder={'BMI'}
                          value={values.bmi}
                          onChangeText={handleChange('bmi')}
                          onBlur={handleBlur('bmi')}
                          styleView={styles.inputHalf}
                          keyboardType="numeric"
                          editable={false}
                        />
                        <FloatingDropdownApp
                          placeholder="B-Group"
                          data={bloodGroups}
                          styleView={styles.inputHalf}
                          selectedValue={values.blood_group}
                          onValueChange={value =>
                            setFieldValue('blood_group', value)
                          }
                        />
                      </View>
                    </AccordionCard>
                  )}

                  {/* Vital Data */}
                  {settings?.vital_data && software_type !== 6 && (
                    <AccordionCard
                      title="Vital Data"
                      isExpanded={accordionStates.vital}
                      onToggle={() => toggleAccordion('vital')}>
                      <View style={styles.inputRow}>
                        <FloatingInputApp
                          placeholder={
                            values.temperature_type === '0'
                              ? 'Temp (°C)'
                              : 'Temp (°F)'
                          }
                          value={values.temperature}
                          onChangeText={handleChange('temperature')}
                          onBlur={handleBlur('temperature')}
                          errorMessage={
                            touched.temperature && errors.temperature
                          }
                          styleView={styles.inputHalf}
                          keyboardType="numeric"
                        />
                        <FloatingDropdownApp
                          placeholder="Unit"
                          data={[
                            {id: '0', name: '°C'},
                            {id: '1', name: '°F'},
                          ]}
                          selectedValue={values.temperature_type}
                          onValueChange={v =>
                            setFieldValue('temperature_type', v)
                          }
                          styleView={styles.inputHalf}
                        />
                      </View>
                      <View style={styles.inputRow}>
                        <FloatingInputApp
                          placeholder={'SPO2'}
                          value={values.spo2}
                          onChangeText={handleChange('spo2')}
                          onBlur={handleBlur('spo2')}
                          styleView={styles.inputHalf}
                          keyboardType="numeric"
                        />
                        <FloatingInputApp
                          placeholder={'BP'}
                          value={values.blood_pressure}
                          onChangeText={handleChange('blood_pressure')}
                          onBlur={handleBlur('blood_pressure')}
                          errorMessage={
                            touched.blood_pressure && errors.blood_pressure
                          }
                          styleView={styles.inputHalf}
                        />
                      </View>

                      <View style={styles.inputRow}>
                        <FloatingInputApp
                          placeholder={'Pulse Rate'}
                          value={values.pulse}
                          onChangeText={handleChange('pulse')}
                          onBlur={handleBlur('pulse')}
                          errorMessage={touched.pulse && errors.pulse}
                          styleView={styles.inputHalf}
                          keyboardType="numeric"
                        />
                      </View>
                    </AccordionCard>
                  )}

                  {/* Illness & History */}
                  {settings?.illness_history && software_type !== 6 && (
                    <AccordionCard
                      title="Illness & History"
                      isExpanded={accordionStates.illness}
                      onToggle={() => toggleAccordion('illness')}>
                      <View style={{zIndex: 3000, marginTop: 5}}>
                        <View
                          style={{flexDirection: 'row', alignItems: 'center'}}>
                          <View style={{flex: 1}}>
                            <Autocomplete
                              placeholder="Present illness"
                              value={values.present_illness_id}
                              onSelectItem={item => {
                                const newItem = {
                                  id: item.id ?? `pi:${item.name}`,
                                  name: item.name,
                                };
                                const next = upsertIllness(
                                  values.present_illness,
                                  newItem,
                                );
                                setFieldValue('present_illness', next);
                                setFieldValue('present_illness_id', '');
                              }}
                              onChangeText={text => {
                                setFieldValue('present_illness_id', text);
                              }}
                              clearInput={false}
                              endpoint="/setting/present-illness/search"
                            />
                          </View>
                          <TouchableOpacity
                            onPress={() => {
                              const t = (
                                values.present_illness_id || ''
                              ).trim();
                              if (!t) return;
                              const newItem = {id: `custom:${t}`, name: t};
                              const next = upsertIllness(
                                values.present_illness,
                                newItem,
                              );
                              setFieldValue('present_illness', next);
                              setFieldValue('present_illness_id', '');
                            }}
                            style={{
                              marginLeft: 8,
                              paddingVertical: 10,
                              paddingHorizontal: 12,
                              borderRadius: 8,
                              backgroundColor: '#eaf8f2',
                            }}>
                            <Text bold>+ Add</Text>
                          </TouchableOpacity>
                        </View>

                        <View style={styles.chipWrap}>
                          {values.present_illness.map((it, index) => (
                            <View
                              key={String(
                                it.id ?? `name:${it.name}:${index}`,
                              )}
                              style={styles.chip}>
                              <Text style={styles.chipText}>{it.name}</Text>
                              <TouchableOpacity
                                onPress={() => {
                                  const next = values.present_illness.filter(
                                    (x, i) => {
                                      if (it.id != null && it.id !== '') {
                                        return x.id !== it.id;
                                      }
                                      return i !== index;
                                    },
                                  );
                                  setFieldValue('present_illness', next);
                                }}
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
                      </View>

                      <FloatingInputApp
                        placeholder={'Duration'}
                        value={values.present_illness_duration}
                        onChangeText={handleChange('present_illness_duration')}
                        onBlur={handleBlur('present_illness_duration')}
                        marginTop={16}
                        errorMessage={
                          touched.present_illness_duration &&
                          errors.present_illness_duration
                        }
                      />

                      <FloatingMultiSelectDropdownApp
                        data={previoustreatmentData}
                        selectedValues={values.previous_treatment}
                        onValueChange={selectedValues =>
                          setFieldValue('previous_treatment', selectedValues)
                        }
                        placeholder="Previously taken treatment"
                        marginTop={16}
                        maxChipsToShow={5}
                      />

                      <FloatingDropdownApp
                        placeholder="Type of Patient"
                        data={patientTypes}
                        selectedValue={values.patient_type}
                        onValueChange={value =>
                          setFieldValue('patient_type', value)
                        }
                        marginTop={16}
                      />
                    </AccordionCard>
                  )}

                  {/* STEP 3: Insurance Detail */}
                  {settings?.insurance_details && software_type !== 6 && (
                    <AccordionCard
                      title="Insurance Detail"
                      isExpanded={accordionStates.insurance}
                      onToggle={() => toggleAccordion('insurance')}>
                      <View style={styles.toggleContainer}>
                        <Text>Ayush Cover</Text>
                        <Switch
                          value={values.has_insurance}
                          onValueChange={value => {
                            setFieldValue('has_insurance', value);
                          }}
                          trackColor={{
                            false: '#D1D5DB',
                            true: Colors.LogoColor,
                          }}
                          thumbColor={'#FFFFFF'}
                        />
                      </View>

                      {values.has_insurance && (
                        <>
                          <FloatingInputApp
                            placeholder={'Name of Company'}
                            value={values.insurance_company_name}
                            onChangeText={handleChange(
                              'insurance_company_name',
                            )}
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
                            onChangeDate={date =>
                              setFieldValue('insurance_exp_date', date)
                            }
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
                  )}

                  {/* Payment & Billing */}
                  {settings?.payment_billing && !isEdit && (
                    <AccordionCard
                      title="Payment & Billing"
                      isExpanded={accordionStates.payment}
                      onToggle={() => toggleAccordion('payment')}>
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
                            onChangeDate={date =>
                              setFieldValue('pay_date', date)
                            }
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
                      <View style={styles.toggleContainer}>
                        <Text bold>Print Payment Receipt ?</Text>
                        <Switch
                          value={values.print_receipt}
                          onValueChange={val =>
                            setFieldValue('print_receipt', val)
                          }
                          trackColor={{
                            false: '#D1D5DB',
                            true: Colors.LogoColor,
                          }}
                          thumbColor={'#FFFFFF'}
                        />
                      </View>
                    </AccordionCard>
                  )}

                  <ButtonLinear
                    white
                    title={
                      formLoading ? (
                        <ActivityIndicator color={Colors.White} />
                      ) : (
                        'Submit'
                      )
                    }
                    disabled={formLoading}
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
              );
            }}
          </Formik>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Container>
  );
};

export default PatientWizardForm;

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
  OPUHIDRow: {
    flexDirection: 'row',
    marginTop: scale(5),
    justifyContent: 'space-between',
  },
  inputHalf: {
    width: '48%',
  },
  lastNumbersContainer: {
    paddingVertical: scale(8),
    paddingHorizontal: scale(12),
    backgroundColor: '#F3F4F6',
    borderRadius: scale(8),
    marginBottom: scale(16),
  },
  lastNumberItem: {
    fontStyle: 'italic',
    marginVertical: scale(2),
  },
  titleInput: {
    width: '48%',
  },
  firstNameInput: {
    width: '48%',
  },
  codeInput: {
    width: '25%',
  },
  mobileInput: {
    width: '73%',
  },
  buttonChildren: {
    ...Theme.icons,
    marginLeft: scale(8),
  },
  buttonLinear: {
    marginTop: scale(24),
    marginBottom: scale(24),
  },
  genders: {
    ...Theme.flexRow,
    ...Theme.center,
  },
  gendersMain: {
    ...Theme.flexRow,
    ...Theme.center,
    marginTop: 15,
    marginBottom: -2,
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: scale(8),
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
    backgroundColor: Colors.LogoColor,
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
});
