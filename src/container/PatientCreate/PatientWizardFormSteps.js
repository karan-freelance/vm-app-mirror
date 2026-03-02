'use client';

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import {AuthContext} from '@context/AuthContext';
// Import components
import PatientStep1 from './index';
import PatientStep2 from './PatientStep2';
import PatientStep3 from './PatientStep3';
import api from '@configs/api';
import {useLoading} from '@context/LoadingContext';
import {getUniqueIdSettingsByType} from '@services/settings';
import {getPatientById} from '@services/patient';
import {convertDateFormat, currentDate, toStr} from '@utils/helper';
import scale from '@utils/scale';
import {StyleSheet, TouchableOpacity} from 'react-native';
import Colors from '@configs/Colors';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Routes from '@configs/Routes';
import Text from '@components/Text';
import {useNavigation} from '@react-navigation/native';
import HeaderSetting from '@components/HeaderSetting';
import useCustomBack from '@hooks/useCustomBack';

const Stack = createStackNavigator();

// Create a context to store form data across steps
const FormContext = createContext(null);

// Provider component to wrap the entire wizard
const FormProvider = ({children}) => {
  const [formData, setFormData] = useState({
    // Step 1 data - Basic Information
    registration_date: '',
    name: '',
    hnr_name: '0',
    first_name: '',
    middle_name: '',
    last_name: '',
    birthday: '',
    age: '',
    gender: {id: 1, title: 'Male', icon: 'male'},
    address: '',
    city_id: '',
    city_name: '',
    state_id: '',
    country_id: '',
    area: '',
    pincode: '',
    district_id: '',
    mobile_code: '',
    mobile: '',
    other_mobile_code: '',
    whatsapp_mobile_code: '',
    whatsapp_mobile: '',
    other_mobile: '',
    email: '',
    occupation: '',
    marital_status: '',
    anniversary_date: '',
    organisation: '',
    uhid_no: '',
    opd_no: '',
    daily_no: '',
    monthly_no: '',
    yearly_no: '',

    // Step 1 data - Additional Information
    category_id: '',
    treatment_package: '',
    booking_status: '',
    arrival_date: '',
    arrival_time: '',
    departure_date: '',
    departure_time: '',
    days: '',
    room_no: '',
    attendant: false,
    attendant_name: '',
    attendant_mobile: '',
    pick_up_time: '',
    drop_time: '',
    pickup_location: '',
    drop_location: '',
    photopath: '',
    photopath_delete: '',

    // Step 1 data - ID Proof
    id_proof_type: '',
    id_proof_no: '',
    id_proof_photo: '',
    id_issue_date: '',
    id_expiry_date: '',

    // Step 1 data - Department
    consultation_dept: '',
    doctor: '',

    // Step 1 data - Lead Source
    reference_from: '',
    reference_remarks: '',
    source_panel: '',
    therapy: '',
    type: '',

    // Step 2 data - Physical Data
    weight: '',
    weight_type: 0, // 0=KG,1=Pound
    height: '',
    height_type: 0, // 0: cm, 1: ft/in
    bmi: '',
    blood_group: '',

    // Step 2 data - Vital Data
    temperature: '',
    temperature_type: 0, // 0=C,1=F
    spo2: '',
    blood_pressure: '',
    pulse_rate: '',

    // Step 2 data - Illness & History
    present_illness: '',
    present_illness_duration: '',
    previous_treatment: [],
    patient_type: '',

    // Step 3 data - Insurance Detail
    ayush_cover: false,
    insurance_company: '',
    tpa_name: '',
    insurance_amount: '',
    insurance_expiry: '',
    insurance_remarks: '',

    // Step 3 data - Payment & Billing
    consulting_amount: '',
    registration_amount: '',
    other_charges: '',
    advance_payment: '',
    paid_amount: '',
    payment_mode: '',
    received_by: '',
    payment_remarks: '',
  });

  const updateFormData = newData => {
    setFormData(prevData => ({...prevData, ...newData}));
  };

  return (
    <FormContext.Provider value={{formData, updateFormData}}>
      {children}
    </FormContext.Provider>
  );
};

export const useFormData = () => useContext(FormContext);

const PatientWizardForm = ({navigation, route}) => {
  const {
    isEdit = false,
    patientId = null,
    initialPatient = null,
  } = route?.params || {};
  const {navigate} = useNavigation();
  const {user} = useContext(AuthContext);
  const [formData, setFormData] = useState({});
  const [settings, setSettings] = useState(null);
  const [uniqNumberSetting, setuniqNumberSetting] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const {setLoading, loading} = useLoading();
  useCustomBack(Routes.MainTab);
  useLayoutEffect(() => {
    navigation.setOptions({
      title: isEdit ? 'Edit Patient Basic Details' : 'Add Patient',
      headerRight: () => (
        <HeaderSetting route={Routes.setting.PatientSettings} />
      ),
    });
  }, [navigation, isEdit]);

  const software_type = user?.software_type || 1;

  const updateFormData = newData => {
    setFormData(prevData => ({...prevData, ...newData}));
  };

  // Fetch patient form settings
  const fetchPatientFormSettings = async () => {
    try {
      const response = await api.getPatientFormSettings();
      const data = response.data?.data || {};
      // console.log('Patient Form Settings:', data);

      setSettings({
        additional_info: data.additional_info ?? true,
        id_proof: data.id_proof ?? true,
        department: data.department ?? true,
        load_source: data.load_source ?? true,
        physical_data: data.physical_data ?? true,
        vital_data: data.vital_data ?? true,
        illness_history: data.illness_history ?? true,
        insurance_details: data.insurance_details ?? true,
        payment_billing: data.payment_billing ?? true,
      });

      return true;
    } catch (error) {
      // console.error('Error fetching patient form settings:', error);
      // Set default settings on error
      setSettings({
        additional_info: true,
        id_proof: true,
        department: true,
        load_source: true,
        physical_data: true,
        vital_data: true,
        illness_history: true,
        insurance_details: true,
        payment_billing: true,
      });
      return false;
    }
  };

  const fetchPatientById = async id => {
    const res = await getPatientById(id);
    const p = res.data?.data || {};
    // console.log(p);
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
            .map(row => ({
              id: row.illness?.id ?? row.master_present_illness_id ?? null,
              name: (row.illness?.name || '').trim(),
            }))
            .filter(x => x.name) // drop empties
            // de-dupe by (id or name)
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

  // Fetch unique ID settings
  const fetchUniqueIdSetting = async () => {
    try {
      const types = ['case', 'uhid'];
      const response = await getUniqueIdSettingsByType(types);

      if (response.status === 200) {
        setuniqNumberSetting(response.data.data || []);
        // console.log('Unique ID Settings:', response.data.data);
        return true;
      }
      return false;
    } catch (error) {
      // console.error('Error fetching unique ID settings:', error);
      setuniqNumberSetting([]);
      return false;
    }
  };

  // Initialize all settings
  const initializeSettings = async () => {
    setLoading(true);
    setIsInitialized(false);

    try {
      // Run both API calls concurrently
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
      }

      // Log results for debugging
      // console.log('Settings API Result:', settingsResult);
      // console.log('Unique ID API Result:', uniqueIdResult);

      // Mark as initialized regardless of API success/failure
      setIsInitialized(true);
    } catch (error) {
      console.error('Error initializing settings:', error);
      setIsInitialized(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initializeSettings();
  }, [isEdit, patientId]);

  // Don't render until initialization is complete
  if (loading || !isInitialized) {
    return null;
  }

  // Ensure settings and uniqNumberSetting are available before rendering
  if (!settings) {
    // console.warn('Settings not loaded, using defaults');
    return null;
  }

  return (
    <Stack.Navigator
      initialRouteName="PatientStep1"
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen
        name="PatientStep1"
        component={PatientStep1}
        initialParams={{
          formData,
          updateFormData,
          software_type,
          settings,
          uniqNumberSetting,
          isEdit,
          patientId,
          user,
        }}
      />
      <Stack.Screen
        name="PatientStep2"
        component={PatientStep2}
        initialParams={{
          formData,
          updateFormData,
          software_type,
          settings,
          isEdit,
          patientId,
          user,
        }}
      />
      <Stack.Screen
        name="PatientStep3"
        component={PatientStep3}
        initialParams={{
          formData,
          updateFormData,
          software_type,
          settings,
          isEdit,
          patientId,
          user,
        }}
      />
    </Stack.Navigator>
  );
};
const styles = StyleSheet.create({
  headerButton: {
    marginRight: scale(10),
    paddingVertical: scale(2),
    paddingHorizontal: scale(5),
    backgroundColor: Colors.LogoColor,
    borderRadius: scale(8),
  },
});
export default PatientWizardForm;
