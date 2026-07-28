'use client';

import React, {
  useState,
  useEffect,
  useLayoutEffect,
  useContext,
  useRef,
} from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  PanResponder,
  Switch,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import {launchImageLibrary, launchCamera} from 'react-native-image-picker';
import DocumentPicker from 'react-native-document-picker';
import DocumentScanner from 'react-native-document-scanner-plugin';
import {
  getFileType,
  openDocument as openDocumentHelper,
  getExt,
  getFileTypeUpload,
} from '@utils/fileViewerHelper';
import Container from '@components/Layout/Container';
import Text from '@components/Text';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import {AlertSuccess, AlertError} from '@configs/alert';
import {formValidationhandler} from '@utils/validation/formValidationhandler';
import Routes from '@configs/Routes';
import {createVisit, getVisitById, updateVisit} from '@services/patientVisit';
import api from '@configs/api';
import {useLoading} from '@context/LoadingContext';
import {AuthContext} from '@context/AuthContext';
import {
  convertDateFormat,
  currentDate,
  isBlank,
  runConfirmations,
  toStr,
} from '@utils/helper';
import {BaseURL} from '@configs/index';
import {smartNavigate} from '@configs/NavigationService';
import PrescriptionFilesSection from './PrescriptionFilesSection';
import DiagnosisSection from './DiagnosisSection';
import VisitInfoSection from './VisitInfoSection';
import PolicyTherapySection from './PolicyTherapySection';
import SymptomsSection from './SymptomsSection';
import MedicinesSection from './MedicinesSection';
import HistoryFormSection from './HistoryFormSection';
import TitleEditModal from './TitleEditModal';
import NewMedicineModal from './NewMedicineModal';
import Theme from '@style/Theme';
import Layout from '@components/Layout/Layout';
import {ReturnDateByDays} from '@utils/formikHelpers';

const stripExt = (n = '') => n.replace(/\.[^/.]+$/, '');

const calculateQty = (dose, days) => {
  const totalDaily =
    (Number(dose.morning) || 0) +
    (Number(dose.noon) || 0) +
    (Number(dose.evening) || 0) +
    (Number(dose.night) || 0);
  return (totalDaily * (Number(days) || 0)).toString();
};

const ANUPAN_SLOT_META = [
  {key: 'morning', apiField: 'morning_anupan'},
  {key: 'noon', apiField: 'afternoon_anupan'},
  {key: 'evening', apiField: 'evening_anupan'},
  {key: 'night', apiField: 'night_anupan'},
];

const createEmptyAnupanSlots = () => ({
  morning: [],
  noon: [],
  evening: [],
  night: [],
});

const normalizeAnupanValue = value => {
  if (Array.isArray(value)) {
    return value
      .map(item => {
        if (!item) return null;
        if (typeof item === 'string') return {id: null, name: item};
        const name = item.name || item.anupan_name || item.label;
        if (!name) return null;
        return {name};
      })
      .filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)
      .map(name => ({name}));
  }

  return [];
};

const buildAnupanSlotsFromSource = source => {
  const slots = createEmptyAnupanSlots();

  slots.morning = normalizeAnupanValue(
    source?.morning_anupan || source?.morningAnupan || source?.anupan,
  );
  slots.noon = normalizeAnupanValue(
    source?.afternoon_anupan || source?.noon_anupan || '',
  );
  slots.evening = normalizeAnupanValue(source?.evening_anupan || '');
  slots.night = normalizeAnupanValue(source?.night_anupan || '');

  const fallback = normalizeAnupanValue(source?.anupan || '');
  if (fallback.length) {
    ANUPAN_SLOT_META.forEach(({key}) => {
      if (!slots[key] || slots[key].length === 0) {
        slots[key] = fallback;
      }
    });
  }

  return slots;
};

const serializeAnupanSlot = slotArr =>
  Array.isArray(slotArr)
    ? slotArr
        .map(item =>
          typeof item === 'string'
            ? item
            : item?.name || item?.anupan || item?.label || '',
        )
        .filter(Boolean)
        .join(', ')
    : '';

const serializeAllAnupans = slots => {
  const allNames = [];
  ANUPAN_SLOT_META.forEach(({key}) => {
    (slots?.[key] || []).forEach(item => {
      const name =
        typeof item === 'string'
          ? item
          : item?.name || item?.anupan || item?.label || '';
      if (name && !allNames.includes(name)) {
        allNames.push(name);
      }
    });
  });
  return allNames.join(', ');
};

export default function AddEditPrescription({navigation, route}) {
  const {
    case_id,
    visit_id = null,
    prescriptionData = null,
    isEdit = false,
  } = route?.params || {};
  const {navigate} = useNavigation();
  const formRef = useRef(null);
  const {user} = useContext(AuthContext);
  // console.log('AddEditPrescription params:', route?.params);
  const [imageBasePath, setimageBasePath] = useState('uploads/patient');
  // State for toggles and complex data
  const [ayushPolicy, setAyushPolicy] = useState(
    prescriptionData?.has_ayush_policy || false,
  );
  const [insurancestatus, setinsuranceStatus] = useState(
    prescriptionData?.insurance_status || false,
  );
  const [adviceTherapy, setAdviceTherapy] = useState(
    prescriptionData?.advice_therapy || false,
  );
  const [therapyFormData, setTherapyFormData] = useState({});
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [editData, setEditData] = useState({});
  const {setLoading, loading} = useLoading();
  const [deletedFileIds, setDeletedFileIds] = useState([]);
  const [deletedSymptomIds, setDeletedSymptomIds] = useState([]);
  const [deletedMedicineIds, setDeletedMedicineIds] = useState([]);

  // Multiple diagnosis selections
  const [ayurvedDiagnoses, setAyurvedDiagnoses] = useState([]);
  const [modernDiagnoses, setModernDiagnoses] = useState([]);
  const [modernSystems, setModernSystems] = useState([]);

  // Tab System (dynamic)
  const tabs = React.useMemo(
    () => [
      {key: 'visitDetail', label: 'Visit Detail'},
      {key: 'history', label: 'History'},
      {key: 'symptoms', label: 'Symptoms'},
      {key: 'medicines', label: 'Medicines'},
    ],
    [],
  );

  const [activeTab, setActiveTab] = useState(tabs[0].key);
  const tabScrollRef = React.useRef(null);
  const tabButtonRefs = React.useRef({});
  const inputRefs = React.useRef({});

  const mainScrollRef = React.useRef(null);
  const formValuesRef = React.useRef(null);

  // Scroll to top whenever activeTab changes (works for both click and swipe)
  useEffect(() => {
    mainScrollRef.current?.scrollTo({y: 0, animated: true});
  }, [activeTab]);

  const goToTab = key => {
    setActiveTab(key);
    scrollToTab(key);
  };

  const scrollToTab = React.useCallback(
    key => {
      const index = tabs.findIndex(t => t.key === key);
      if (index !== -1 && tabScrollRef.current) {
        // Scroll to position: index * (minWidth + gap)
        const position = index * (scale(120) + scale(8));
        tabScrollRef.current.scrollTo({x: position, animated: true});
      }
    },
    [tabs],
  );
  const moveTabByOffset = React.useCallback(
    offset => {
      setActiveTab(prevKey => {
        const currentIndex = tabs.findIndex(t => t.key === prevKey);
        if (currentIndex === -1) return prevKey;

        const nextIndex = currentIndex + offset;

        // bounds: 0 thi niche nai, last thi upar nai
        if (nextIndex < 0 || nextIndex >= tabs.length) {
          return prevKey;
        }

        const newKey = tabs[nextIndex].key;
        scrollToTab(newKey);
        return newKey;
      });
    },
    [tabs, scrollToTab],
  );
  const goNextTab = React.useCallback(
    () => moveTabByOffset(1),
    [moveTabByOffset],
  );

  const goPrevTab = React.useCallback(
    () => moveTabByOffset(-1),
    [moveTabByOffset],
  );

  // Swipe gesture to change tabs
  const swipeResponder = React.useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (evt, gestureState) => {
          const {dx, dy} = gestureState;
          return Math.abs(dx) > 18 && Math.abs(dy) < 15;
        },
        onMoveShouldSetPanResponder: (evt, gestureState) => {
          const {dx, dy} = gestureState;
          return Math.abs(dx) > 18 && Math.abs(dy) < 15;
        },
        onPanResponderTerminationRequest: () => false,
        onPanResponderRelease: (evt, gestureState) => {
          const {dx, vx} = gestureState;
          if (dx <= -50 || (vx < -0.5 && dx < -15)) {
            // swipe left → next tab
            goNextTab();
          } else if (dx >= 50 || (vx > 0.5 && dx > 15)) {
            // swipe right → previous tab
            goPrevTab();
          }
        },
      }),
    [goNextTab, goPrevTab],
  );

  // Symptoms Management
  const [symptoms, setSymptoms] = useState([]);

  const [titleEditModal, setTitleEditModal] = useState({
    visible: false,
    fileId: null,
    tempTitle: '',
  });

  // History form answers: { [groupId]: { [questionId]: answerObject } }
  const [historyAnswers, setHistoryAnswers] = useState({});

  // Medicine Management
  const [medicines, setMedicines] = useState([]);
  const [newMedicineModal, setNewMedicineModal] = useState({
    visible: false,
    name: '',
    medicine_type_id: '',
    company_id: null,
  });
  const [medicineTypes, setMedicineTypes] = useState([]);
  const [savingMedicine, setSavingMedicine] = useState(false);
  const [anupanOptions, setAnupanOptions] = useState([]);
  const addMedicine = async (medicine, rowId) => {
    if (!medicine) return;
    // console.log('addMedicine', medicine, rowId);

    const isObject = typeof medicine === 'object' && medicine !== null;
    const name = isObject ? medicine.name : medicine;
    const medicineId = isObject ? medicine.medicine_id ?? medicine.id : null;

    if (!name || typeof name !== 'string' || !name.trim()) return;

    // If medicineId is blank or null, show modal to insert new medicine
    if (!medicineId) {
      setNewMedicineModal({
        visible: true,
        name: name.trim(),
        medicine_type_id: '',
        source: 'medicine',
        medicineId: rowId,
        company_id: null,
      });
      return;
    }

    // Check if medicine already exists in another row (exclude current row we're updating)
    const existingMedicine = medicines.find(
      med => med.id !== rowId && med.medicine_id === medicineId,
    );
    if (existingMedicine) {
      Alert.alert(
        'Medicine Already Added',
        `${name.trim()} is already added to this prescription.`,
        [{text: 'OK'}],
      );
      return;
    }

    // Fetch last prescription data
    let lastPrescriptionData = null;
    try {
      const doctor_id = user?.id;
      if (doctor_id && medicineId) {
        const response = await api.post(
          'patient/visit/last-medicine-prescription',
          {
            doctor_id,
            medicine_id: medicineId,
          },
        );
        if (response.status === 200 && response.data?.data) {
          lastPrescriptionData = response.data.data;
        }
      }
    } catch (error) {
      console.log('Error fetching last prescription:', error);
      // Continue without last prescription data
    }
    // console.log('medicine:', medicine);
    // console.log('Last prescription data:', lastPrescriptionData);

    /*const newMedicine = {
      id: Date.now() + Math.random(),
      medicine_id: medicineId,
      name: name.trim(),
      composition_name: '',
      medicine_type_id: medicine.medicine_type_id || null,
      dose: {morning: '0', noon: '0', evening: '0', night: '0'},
      days: formDays,
      qty: '0',
      unit: 'Nos',
      timing: 'Before Meal',
      mode: 'Oral',
      anupan: lastPrescriptionData?.anupan || '',
      instructions: '',
      company_name:
        lastPrescriptionData?.company_name ||
        medicine.companies[0]?.name ||
        null,
      company_id:
        lastPrescriptionData?.company_id || medicine.companies[0]?.id || null,
      isComposition: false,
      compositionItems: [],
    };
    // Initial calculation
    newMedicine.qty = calculateQty(newMedicine.dose, newMedicine.days);

    setMedicines(prev => [...prev, newMedicine]);*/
    updateMedItemFromParent(rowId, 'name', name.trim());
    updateMedItemFromParent(rowId, 'medicine_id', medicineId);

    // Auto-fill from last prescription if available
    if (lastPrescriptionData) {
      // Anupan slots
      const anupanFromLast = buildAnupanSlotsFromSource(lastPrescriptionData);
      updateMedItemFromParent(rowId, 'anupanSlots', anupanFromLast);
      updateMedItemFromParent(
        rowId,
        'anupan',
        serializeAllAnupans(anupanFromLast),
      );
      // Dose (morning, noon, evening, night)
      if (lastPrescriptionData.morning_dosage !== undefined) {
        updateMedItemFromParent(
          rowId,
          'dose.morning',
          toStr(lastPrescriptionData.morning_dosage),
        );
      }
      if (lastPrescriptionData.afternoon_dosage !== undefined) {
        updateMedItemFromParent(
          rowId,
          'dose.noon',
          toStr(lastPrescriptionData.afternoon_dosage),
        );
      }
      if (lastPrescriptionData.evening_dosage !== undefined) {
        updateMedItemFromParent(
          rowId,
          'dose.evening',
          toStr(lastPrescriptionData.evening_dosage),
        );
      }
      if (lastPrescriptionData.night_dosage !== undefined) {
        updateMedItemFromParent(
          rowId,
          'dose.night',
          toStr(lastPrescriptionData.night_dosage),
        );
      }

      // Dose Time (morning_time, noon_time, evening_time, night_time)
      if (lastPrescriptionData.morning_time) {
        updateMedItemFromParent(
          rowId,
          'doseTime.morning_time',
          lastPrescriptionData.morning_time,
        );
      }
      if (lastPrescriptionData.afternoon_time) {
        updateMedItemFromParent(
          rowId,
          'doseTime.noon_time',
          lastPrescriptionData.afternoon_time,
        );
      }
      if (lastPrescriptionData.evening_time) {
        updateMedItemFromParent(
          rowId,
          'doseTime.evening_time',
          lastPrescriptionData.evening_time,
        );
      }
      if (lastPrescriptionData.night_time) {
        updateMedItemFromParent(
          rowId,
          'doseTime.night_time',
          lastPrescriptionData.night_time,
        );
      }
      // Dose Timing (morning_timing, noon_timing, evening_timing, night_timing)
      if (lastPrescriptionData.morning_timing) {
        updateMedItemFromParent(
          rowId,
          'doseTiming.morning_timing',
          lastPrescriptionData.morning_timing,
        );
      }
      if (lastPrescriptionData.afternoon_timing) {
        updateMedItemFromParent(
          rowId,
          'doseTiming.noon_timing',
          lastPrescriptionData.afternoon_timing,
        );
      }
      if (lastPrescriptionData.evening_timing) {
        updateMedItemFromParent(
          rowId,
          'doseTiming.evening_timing',
          lastPrescriptionData.evening_timing,
        );
      }
      if (lastPrescriptionData.night_timing) {
        updateMedItemFromParent(
          rowId,
          'doseTiming.night_timing',
          lastPrescriptionData.night_timing,
        );
      }

      // Days, Qty, Unit, Timing, Mode
      if (lastPrescriptionData.days) {
        updateMedItemFromParent(
          rowId,
          'days',
          toStr(lastPrescriptionData.days),
        );
      }
      if (lastPrescriptionData.qty) {
        updateMedItemFromParent(rowId, 'qty', toStr(lastPrescriptionData.qty));
      }
      if (lastPrescriptionData.unit) {
        updateMedItemFromParent(rowId, 'unit', lastPrescriptionData.unit);
      }
      if (lastPrescriptionData.timing) {
        updateMedItemFromParent(rowId, 'timing', lastPrescriptionData.timing);
      }
      if (lastPrescriptionData.mode) {
        updateMedItemFromParent(rowId, 'mode', lastPrescriptionData.mode);
      }

      // Instructions
      if (lastPrescriptionData.instructions) {
        updateMedItemFromParent(
          rowId,
          'instructions',
          lastPrescriptionData.instructions,
        );
      }

      // Company
      updateMedItemFromParent(
        rowId,
        'company_id',
        lastPrescriptionData.company_id || medicine.companies[0]?.id || null,
      );
      updateMedItemFromParent(
        rowId,
        'company_name',
        lastPrescriptionData.company_name ||
          medicine.companies[0]?.name ||
          null,
      );
    } else {
      // Fallback if no last prescription data
      updateMedItemFromParent(
        rowId,
        'company_id',
        medicine.companies[0]?.id || null,
      );
      updateMedItemFromParent(
        rowId,
        'company_name',
        medicine.companies[0]?.name || null,
      );
    }

    // Medicine type
    updateMedItemFromParent(
      rowId,
      'medicine_type_id',
      medicine.medicine_type_id || null,
    );
  };

  const handleSaveNewMedicine = async () => {
    try {
      if (!newMedicineModal.name.trim()) {
        Alert.alert('Error', 'Medicine name is required');
        return;
      }
      if (!newMedicineModal.medicine_type_id) {
        Alert.alert('Error', 'Medicine type is required');
        return;
      }
      if (!newMedicineModal.company_id) {
        Alert.alert('Error', 'Company is required for the medicine');
        return;
      }

      setSavingMedicine(true);

      const formData = new FormData();
      formData.append('name', newMedicineModal.name.trim());
      formData.append('medicine_type_id', newMedicineModal.medicine_type_id);
      if (newMedicineModal.company_id) {
        formData.append('company_id', newMedicineModal.company_id);
      }

      const response = await api.post('setting/medicine', formData);

      if (response.status === 200 || response.status === 201) {
        const savedMedicine = response.data.data;
        AlertSuccess('Success', 'Medicine added successfully!');
        if (newMedicineModal?.source === 'composition') {
          updateCompositionItemFromParent(
            newMedicineModal.medicineId,
            newMedicineModal.compositionItemId,
            'medicine_id',
            savedMedicine.id,
          );
          updateCompositionItemFromParent(
            newMedicineModal.medicineId,
            newMedicineModal.compositionItemId,
            'name',
            savedMedicine.name,
          );
          updateCompositionItemFromParent(
            newMedicineModal.medicineId,
            newMedicineModal.compositionItemId,
            'medicine_type_id',
            newMedicineModal.medicine_type_id,
          );

          // auto company update
          if (savedMedicine.company_id) {
            updateCompositionItemFromParent(
              newMedicineModal.medicineId,
              newMedicineModal.compositionItemId,
              'company_id',
              savedMedicine.company_id,
            );
            updateCompositionItemFromParent(
              newMedicineModal.medicineId,
              newMedicineModal.compositionItemId,
              'company_name',
              savedMedicine.company_name,
            );
          }
        } else {
          // Now add the medicine to the prescription
          /*const formDays = formValuesRef.current?.no_of_days || '1';
          const newMedicine = {
            id: Date.now() + Math.random(),
            medicine_id: savedMedicine.id,
            medicine_type_id: savedMedicine.medicine_type_id,
            name: savedMedicine.name,
            composition_name: '',
            dose: {morning: '0', noon: '0', evening: '0', night: '0'},
            days: formDays,
            qty: '0',
            unit: 'Nos',
            timing: 'Before Meal',
            mode: 'Oral',
            anupan: '',
            instructions: '',
            company_id: savedMedicine.companies[0]?.id || null,
            company_name: savedMedicine.companies[0]?.name || null,
            isComposition: false,
            compositionItems: [],
          };
          newMedicine.qty = calculateQty(newMedicine.dose, newMedicine.days);

          setMedicines(prev => [newMedicine, ...prev]);*/
          updateMedItemFromParent(
            newMedicineModal.medicineId,
            'name',
            savedMedicine.name,
          );
          updateMedItemFromParent(
            newMedicineModal.medicineId,
            'medicine_id',
            savedMedicine.id,
          );
          updateMedItemFromParent(
            newMedicineModal.medicineId,
            'company_id',
            savedMedicine.companies[0]?.id || null,
          );
          updateMedItemFromParent(
            newMedicineModal.medicineId,
            'medicine_type_id',
            newMedicineModal.medicine_type_id,
          );
          updateMedItemFromParent(
            newMedicineModal.medicineId,
            'company_name',
            savedMedicine.companies[0]?.name || null,
          );
        }

        // Close modal
        setNewMedicineModal({
          visible: false,
          name: '',
          medicine_type_id: '',
          company_id: null,
        });
      }
    } catch (error) {
      console.error('Error saving medicine:', error);
      AlertError('Error', 'Failed to save medicine');
    } finally {
      setSavingMedicine(false);
    }
  };

  const validationSchema = Yup.object().shape({
    no_of_days: Yup.string().nullable(),
    icd_code: Yup.string().max(50, 'ICD code must be 50 characters or less'),
    // ayurved_diagnosis_name: Yup.string().required(
    //   'Ayurved diagnosis is required',
    // ),
    // modern_diagnosis_name: Yup.string().required(
    //   'Modern diagnosis is required',
    // ),
    // modern_system_name: Yup.string().required('Modern system is required'),
    date: Yup.string().required('Date is required'),
    next_followup_date: Yup.string().nullable(),
    policy_remarks: Yup.string().when('has_ayush_policy', {
      is: true,
      then: schema =>
        schema.required(
          'Policy remark is required when Ayush Policy is enabled',
        ),
      otherwise: schema => schema.nullable(),
    }),
  });

  const [initialValues, setInitialValues] = useState({
    date: currentDate(),
    case_id: case_id,
    icd_code: '',
    ayurved_diagnosis_name: '',
    modern_diagnosis_name: '',
    modern_system_name: '',
    next_followup_date: '',
    policy_remarks: '',
    no_of_days: '',
    insurance_company_name: '',
    insurance_tpa: '',
    insurance_amount: '',
    insurance_exp_date: '',
    insurance_remarks: '',
    move_to_medicine_bill: false,
  });

  useLayoutEffect(() => {
    navigation.setOptions({
      title: isEdit ? 'Edit Prescription' : 'Add Prescription',
    });
  }, [navigation, isEdit]);

  // Load medicine types on mount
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

  // Load anupan master once (reuse for search + popup)
  useEffect(() => {
    const fetchAnupanList = async () => {
      try {
        const response = await api.get('anupan');
        const rawList =
          (Array.isArray(response.data?.data)
            ? response.data.data
            : response.data) || [];

        if (Array.isArray(rawList)) {
          const normalized = rawList
            .map(item => {
              if (!item) return null;
              const name = item.name;
              if (!name) return null;
              return {name};
            })
            .filter(Boolean);
          setAnupanOptions(normalized);
        }
      } catch (error) {
        console.error('Error fetching anupan list:', error);
      }
    };

    fetchAnupanList();
  }, []);

  // Load prescription data when screen is focused (for edit mode)
  useFocusEffect(
    React.useCallback(() => {
      if (visit_id && isEdit) {
        loadPrescriptionData(visit_id);
      }
      return () => {
        // Cleanup if needed
      };
    }, [visit_id, isEdit]),
  );

  useEffect(() => {
    // Load existing prescription data for copy mode (initial load)
    if (visit_id) {
      // console.log(
      //   'useEffect - loading prescription for visit_id:',
      //   visit_id,
      //   'isEdit:',
      //   isEdit,
      // );
      loadPrescriptionData(visit_id);
    }
  }, [visit_id]);

  const loadPrescriptionData = async visit_id => {
    try {
      setLoading(true);
      // console.log('Loading prescription data for visit_id:', visit_id);
      // If editing, load the full prescription data from API
      const response = await getVisitById(visit_id);
      const data = response.data;
      if (data.status === 200) {
        const prescription = data.data?.data || data.data || {};
        // console.log('Fetched prescription data:', prescription);
        setEditData(prescription);

        setimageBasePath(data.data.image_path);
        const existingFiles =
          prescription.prescription_files?.map(file => {
            const fileType = getFileType(file.file_name, file.file_type);
            const memeType = getFileTypeUpload(file.file_name, file.file_type);
            return {
              id: file.id,
              uri: `${BaseURL}${data.data.image_path}/${file.file_name}`,
              title: file.title || stripExt(file.file_name),
              name: file.file_name,
              type: `${memeType}` || 'application/octet-stream',
              size: null,
              fileType: fileType,
              isExisting: isEdit ? true : false,
              isNew: isEdit ? false : true,
            };
          }) || [];

        setSelectedFiles(existingFiles);

        // Update initial values
        const convertedVisitDate = isEdit
          ? convertDateFormat(prescription.date)
          : currentDate();
        const convertedFollowupDate = isEdit
          ? convertDateFormat(prescription.next_followup_date)
          : ReturnDateByDays(prescription?.no_of_days || 0, prescription.date);
        setInitialValues({
          case_id: case_id,
          date: convertedVisitDate,
          icd_code: toStr(prescription.icd_code),
          ayurved_diagnosis_name: toStr(prescription?.ayurved_diagnosis_name),
          modern_diagnosis_name: toStr(prescription?.modern_diagnosis_name),
          modern_system_name: toStr(prescription?.modern_system_name),

          no_of_days: toStr(prescription?.no_of_days),
          next_followup_date: convertedFollowupDate,
          policy_remarks: toStr(prescription?.policy_remarks),
          insurance_company_name: toStr(prescription?.insurance_company_name),
          insurance_tpa: toStr(prescription?.insurance_tpa),
          insurance_amount: toStr(prescription?.insurance_amount),
          insurance_exp_date: toStr(prescription?.insurance_exp_date),
          insurance_remarks: toStr(prescription?.insurance_remarks),
        });
        const ayuNames = (prescription.ayurved_diagnosis_name || '')
          .split(',')
          .map(s => s.trim())
          .filter(Boolean);

        const modernNames = (prescription.modern_diagnosis_name || '')
          .split(',')
          .map(s => s.trim())
          .filter(Boolean);

        const systemNames = (prescription.modern_system_name || '')
          .split(',')
          .map(s => s.trim())
          .filter(Boolean);

        setAyurvedDiagnoses(ayuNames);
        setModernDiagnoses(modernNames);
        setModernSystems(systemNames);

        setinsuranceStatus(prescription?.insurance_status > 0 ? true : false);
        setAyushPolicy(prescription.has_ayush_policy == 1 ? true : false);
        setAdviceTherapy(prescription.advice_therapy == 1 ? true : false);
        if (prescription.advice_therapies?.length > 0) {
          const therapyData = prescription.advice_therapies[0];

          const transformedSlots = therapyData.group.map(groupItem => ({
            id: groupItem.id,
            sittings: toStr(groupItem.sitting),
            remarks: toStr(groupItem.remarks),
            therapies: Array.isArray(groupItem.item)
              ? groupItem.item.map(it => ({
                  item_id: it?.id,
                  id: it?.therapy_id,
                  name: it?.therapy?.name,
                }))
              : groupItem.item
              ? [
                  {
                    item_id: groupItem.item?.id,
                    id: groupItem.item.therapy_id,
                    name: groupItem.item.therapy?.name,
                  },
                ]
              : [],
            voiceNotes: (groupItem?.voice_notes || []).map(
              (note, noteIndex) => {
                // console.log(
                //   `Processing voice note ${noteIndex} for slot:`,
                //   note,
                // );
                return {
                  id: note.id || `note_${noteIndex}`,
                  name: note.title || `Voice Note ${noteIndex + 1}`,
                  file: `${BaseURL}${data.data.image_path}/${note.file_name}`,
                  path: `${BaseURL}${data.data.image_path}/${note.file_name}`, // Add path property
                  duration: Number.parseInt(note.duration) || 0,
                  timestamp: note.created_at || new Date().toISOString(),
                  isExisting: true,
                };
              },
            ),
          }));
          // console.log('Transformed slots:', transformedSlots);
          const newTherapyFormData = {
            validity: toStr(therapyData.validity_days),
            amount: therapyData.amount,
            custompackagename: therapyData?.package?.name || '',
            shareWithOthers: therapyData.share_with_other == 1 ? true : false,
            selectedPackage: therapyData.package_id
              ? {
                  id: therapyData?.package_id,
                  name: therapyData?.package?.name || 'Package',
                }
              : null,
            slots: transformedSlots,
          };
          // console.log('New therapy form data:', newTherapyFormData);
          setTherapyFormData(newTherapyFormData);
        }

        // Load symptoms data
        if (prescription.symptoms && Array.isArray(prescription.symptoms)) {
          const loadedSymptoms = prescription.symptoms.map(symptom => ({
            id: symptom.id || Date.now() + Math.random(),
            symptom_name: toStr(symptom.symptom_name),
            duration: toStr(symptom.duration),
            duration_unit: toStr(symptom.duration_unit) || 'Days',
            intensity: toStr(symptom.intensity) || '+',
            icd_code: toStr(symptom.icd_code),
          }));
          setSymptoms(loadedSymptoms);
        }

        // Load medicines data
        if (prescription.medicines && Array.isArray(prescription.medicines)) {
          const loadedMedicines = prescription.medicines.map(medicine => {
            const slotAnupans = buildAnupanSlotsFromSource(medicine);

            return {
              id: medicine.id,
              medicine_id: medicine.medicine_id,
              medicine_type_id: medicine.medicine_type_id || null,
              name: toStr(medicine.medicine_name),
              package_type: medicine.package_type,
              dose: {
                morning: toStr(medicine.morning_dosage || '0'),
                noon: toStr(medicine.afternoon_dosage || '0'),
                evening: toStr(medicine.evening_dosage || '0'),
                night: toStr(medicine.night_dosage || '0'),
              },
              doseTime: {
                morning_time: toStr(medicine.morning_time || '06'),
                noon_time: toStr(medicine.afternoon_time || '12'),
                evening_time: toStr(medicine.evening_time || '18'),
                night_time: toStr(medicine.night_time || '21'),
              },
              doseTiming: {
                morning_timing: toStr(medicine.morning_timing || 'Before Meal'),
                noon_timing: toStr(medicine.afternoon_timing || 'Before Meal'),
                evening_timing: toStr(medicine.evening_timing || 'Before Meal'),
                night_timing: toStr(medicine.night_timing || 'Before Meal'),
              },
              days: toStr(medicine.days || '1'),
              qty: toStr(medicine.qty || '0'),
              unit: toStr(medicine.unit || 'Nos'),
              mode: toStr(medicine.mode || 'Oral'),
              anupanSlots: slotAnupans,
              anupan: serializeAllAnupans(slotAnupans),
              instructions: toStr(medicine.instructions || ''),
              company_id: medicine.company_id || null,
              company_name: medicine.company_name || null,
              isComposition: medicine.is_composition ? true : false,
              composition_name: medicine.is_composition
                ? toStr(medicine.composition_name)
                : '',
              compositionItems: Array.isArray(medicine.compositions)
                ? medicine.compositions.map(item => ({
                    id: item.id || Date.now() + Math.random(),
                    medicine_id: item.medicine_id || null,
                    name: toStr(item.medicine_name || ''),
                    medicine_type_id: item.medicine_type_id || null,
                    medicine_type_name: item.medicine_type_name || '',
                    company_id: item.company_id || null,
                    company_name: item.company_name || '',
                    unit: toStr(item.unit || ''),
                    qty: toStr(item.quantity || ''),
                    package_type: item.package_type,
                    ratio: toStr(item.ratio || ''),
                  }))
                : [],
            };
          });
          setMedicines(loadedMedicines);
        }

        // Load history form answers (nested object from API)
        // console.log(
        //   'prescription.history_form_answers',
        //   prescription.history_form_answers,
        // );
        const raw =
          prescription.history_form_answers ?? prescription.historyFormAnswers;
        if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
          setHistoryAnswers(raw);
        } else if (Array.isArray(raw)) {
          // Normalize flat array to nested if backend ever returns array
          const nested = {};
          (raw || []).forEach(item => {
            const gId = item.group_id ?? item.groupId;
            const qId = item.question_id ?? item.questionId;
            if (gId == null || qId == null) return;
            if (!nested[gId]) nested[gId] = {};
            if (!nested[gId][qId]) {
              nested[gId][qId] = {
                type: item.type,
                notes: item.notes ?? null,
              };
            }
            const ans = nested[gId][qId];
            if (item.type === 'TEXT') ans.value_text = item.value_text;
            else if (item.type === 'RADIO') ans.option_id = item.option_id;
            else if (item.type === 'CHECKBOX') {
              ans.option_ids = ans.option_ids || [];
              if (item.option_id) ans.option_ids.push(item.option_id);
            } else if (
              item.type === 'CHECKBOX_WITH_DETAIL' ||
              item.type === 'RADIO_WITH_DETAIL'
            ) {
              ans.selections = ans.selections || [];
              ans.selections.push({
                option_id: item.option_id,
                detail_text: item.detail_text ?? '',
              });
            }
          });
          setHistoryAnswers(nested);
        }
      }
    } catch (error) {
      console.error('Error loading prescription data:', error);
      console.error('Error details:', error.response || error.message);
      AlertError('Error', 'Failed to load prescription data');
    } finally {
      setLoading(false);
    }
  };

  const handleClearPackage = () => {
    // setSelectedPackage(null);
  };

  const showFileSelectionOptions = () => {
    Alert.alert(
      'Select Prescription Files',
      'Choose an option',
      [
        // {text: 'Camera', onPress: () => openCamera()},
        {text: 'Camera', onPress: () => scanDocument()},
        {text: 'Gallery', onPress: () => openGallery(true)},
        {text: 'Upload Document', onPress: () => openDocumentPicker()},
        {text: 'Cancel', style: 'cancel'},
      ],
      {cancelable: true},
    );
  };

  const openCamera = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 1024,
      maxHeight: 1024,
    };

    launchCamera(options, response => {
      if (response.assets && response.assets[0]) {
        addSelectedFile(response.assets[0]);
      }
    });
  };

  const scanDocument = async () => {
    try {
      const {scannedImages} = await DocumentScanner.scanDocument({
        croppedImageQuality: 100,
        maxNumDocuments: 1,
      });

      if (scannedImages.length > 0) {
        addSelectedFile({
          uri: scannedImages[0],
          fileName: 'document.jpg',
          type: 'image/jpeg',
        });
      }
    } catch (e) {
      console.log(e);
    }
  };

  const openGallery = (multiple = false) => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 1024,
      maxHeight: 1024,
      selectionLimit: multiple ? 10 : 1,
    };

    launchImageLibrary(options, response => {
      if (response.assets) {
        response.assets.forEach(asset => {
          addSelectedFile(asset);
        });
      }
    });
  };

  const openDocumentPicker = async () => {
    try {
      const results = await DocumentPicker.pick({
        type: [
          DocumentPicker.types.pdf,
          DocumentPicker.types.doc,
          DocumentPicker.types.docx,
        ],
        allowMultiSelection: true,
      });

      results.forEach(doc => {
        addSelectedFile({
          uri: doc.uri,
          fileName: doc.name,
          name: doc.name,
          type: doc.type,
          size: doc.size,
        });
      });
    } catch (err) {
      if (!DocumentPicker.isCancel(err)) {
        console.error('DocumentPicker Error:', err);
        Alert.alert('Error', 'Failed to pick document');
      }
    }
  };

  const addSelectedFile = file => {
    const fileName =
      file.fileName || file.name || `prescription_${Date.now()}.jpg`;
    const fileType = getFileType(fileName, file.type);

    const newFile = {
      id: Date.now() + Math.random(), // Temporary ID for local files
      uri: file.uri,
      title: stripExt(fileName),
      name: fileName,
      type: file.type || 'application/octet-stream',
      size: file.fileSize || file.size,
      fileType: fileType, // 'image', 'pdf', 'word', or 'document'
      isNew: true, // Flag to identify new files
    };

    setSelectedFiles(prev => [...prev, newFile]);
  };

  const removeSelectedFile = file => {
    Alert.alert('Remove File', 'Are you sure you want to remove this file?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          if (file.isExisting) {
            setDeletedFileIds(prev => [...prev, file.id]);
          }
          setSelectedFiles(prev => prev.filter(f => f.id !== file.id));
        },
      },
    ]);
  };

  const openDocument = async file => {
    await openDocumentHelper(file, setLoading);
  };

  const openTitleEditModal = (fileId, currentTitle) => {
    setTitleEditModal({
      visible: true,
      fileId: fileId,
      tempTitle: currentTitle,
    });
  };

  const closeTitleEditModal = () => {
    setTitleEditModal({
      visible: false,
      fileId: null,
      tempTitle: '',
    });
  };

  const submitTitleChange = () => {
    if (titleEditModal.tempTitle.trim()) {
      setSelectedFiles(prev =>
        prev.map(f =>
          f.id === titleEditModal.fileId
            ? {...f, title: titleEditModal.tempTitle.trim()}
            : f,
        ),
      );
    }
    closeTitleEditModal();
  };

  const submitConfirmRules = [
    {
      key: 'diagnosis_missing',
      when: v =>
        isBlank(v?.ayurved_diagnosis_name) &&
        isBlank(v?.modern_diagnosis_name) &&
        isBlank(v?.modern_system_name),
      alert: {
        title: 'Diagnosis',
        message:
          'You have not filled any diagnosis. Are you sure you want to submit?',
        confirmText: 'Yes, Submit',
        cancelText: 'Cancel',
      },
    },
  ];

  const handleSubmitForm = async (values, {setFieldError}) => {
    const canContinue = await runConfirmations(values, submitConfirmRules);
    if (!canContinue) return;

    const noOfDays = Number(values.no_of_days) || 0;
    if (noOfDays === 0) {
      Alert.alert('Confirm', 'Medicine Days is 0, do you want to proceed?', [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Proceed', onPress: () => performSubmit(values, setFieldError)},
      ]);
      return;
    }
    await performSubmit(values, setFieldError);
  };

  const performSubmit = async (values, setFieldError) => {
    try {
      setLoading(true);

      // Create FormData for multipart upload
      const formData = new FormData();

      formData.append('has_ayush_policy', ayushPolicy ? 1 : 0);
      formData.append('insurance_status', insurancestatus ? 1 : 0);
      formData.append('advice_therapy', adviceTherapy ? 1 : 0);

      Object.entries(values).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          formData.append(key, val);
        }
      });

      if (
        adviceTherapy &&
        therapyFormData &&
        Object.keys(therapyFormData).length > 0
      ) {
        // formData.append('package', therapyFormData.selectPackage);
        formData.append('validity_days', therapyFormData.validity);
        formData.append('amount', therapyFormData.amount);
        formData.append(
          'custom_package_name',
          therapyFormData.custompackagename,
        );
        formData.append(
          'share_with_other',
          therapyFormData.shareWithOthers ? 1 : 0,
        );

        // Selected package
        if (therapyFormData.selectedPackage?.id) {
          formData.append('package_id', therapyFormData.selectedPackage.id);
        }
        if (
          isEdit &&
          Array.isArray(therapyFormData.deletedVoiceNoteIds) &&
          therapyFormData.deletedVoiceNoteIds.length > 0
        ) {
          formData.append(
            'deletedVoiceNoteIds',
            JSON.stringify(therapyFormData.deletedVoiceNoteIds),
          );
        }
        if (
          isEdit &&
          Array.isArray(therapyFormData.deletedTherapyItemIds) &&
          therapyFormData.deletedTherapyItemIds.length > 0
        ) {
          formData.append(
            'deletedTherapyItemIds',
            JSON.stringify(therapyFormData.deletedTherapyItemIds),
          );
        }
        if (
          isEdit &&
          Array.isArray(therapyFormData.deletedSlotIds) &&
          therapyFormData.deletedSlotIds.length > 0
        ) {
          formData.append(
            'deletedSlotIds',
            JSON.stringify(therapyFormData.deletedSlotIds),
          );
        }

        // Slots with therapies
        if (therapyFormData.slots?.length > 0) {
          therapyFormData.slots.forEach((slot, slotIndex) => {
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
              if (slot.voiceNotes && slot.voiceNotes.length > 0) {
                let newNoteIndex = 0;

                slot.voiceNotes.forEach(voiceNote => {
                  // console.log(
                  //   `Processing voice note for slot ${slotIndex}:`,
                  //   voiceNote,
                  // );
                  if (!voiceNote.isExisting) {
                    formData.append(
                      `slots[${slotIndex}][voice_notes][${newNoteIndex}][name]`,
                      voiceNote.name || `Voice Note ${newNoteIndex + 1}`,
                    );
                    formData.append(
                      `slots[${slotIndex}][voice_notes][${newNoteIndex}][duration]`,
                      voiceNote.duration || 0,
                    );
                    formData.append(
                      `slots[${slotIndex}][voice_notes][${newNoteIndex}][file]`,
                      {
                        uri: `file://${voiceNote.path}`,
                        type: 'audio/wav',
                        name: `voice_note_slot_${slotIndex}_${newNoteIndex}_${Date.now()}_${Math.floor(
                          Math.random() * 100000,
                        )}.wav`,
                      },
                    );
                    newNoteIndex++;
                  }
                });
              }
            }
          });
        }
      }

      // Add symptoms data
      if (symptoms.length > 0) {
        symptoms.forEach((symptom, index) => {
          formData.append(
            `symptoms[${index}][symptom_name]`,
            symptom.symptom_name || '',
          );
          formData.append(
            `symptoms[${index}][duration]`,
            symptom.duration || '',
          );
          formData.append(
            `symptoms[${index}][duration_unit]`,
            symptom.duration_unit || 'Days',
          );
          formData.append(
            `symptoms[${index}][intensity]`,
            symptom.intensity || '+',
          );
          formData.append(
            `symptoms[${index}][icd_code]`,
            symptom.icd_code || '',
          );
          // Include symptom ID for existing symptoms (for edit mode)
          if (typeof symptom.id === 'number') {
            formData.append(`symptoms[${index}][id]`, symptom.id);
          }
        });
      }

      // Add deleted symptom IDs for edit mode
      if (isEdit && deletedSymptomIds.length > 0) {
        formData.append('deletedSymptomIds', JSON.stringify(deletedSymptomIds));
      }

      // Add deleted medicine IDs for edit mode
      if (isEdit && deletedMedicineIds.length > 0) {
        formData.append(
          'deletedMedicineIds',
          JSON.stringify(deletedMedicineIds),
        );
      }

      // Add medicines data (skip rows with no medicine name; use contiguous formIndex for backend)
      if (medicines.length > 0) {
        let formIndex = 0;
        medicines.forEach((medicine, index) => {
          const nameTrim = (medicine.name || '').toString().trim();
          const hasCompositionItems =
            medicine.isComposition &&
            (medicine.compositionItems?.length || 0) > 0;
          // Skip only when name is blank AND there are no composition items
          if (nameTrim === '' && !hasCompositionItems) {
            return;
          }

          formData.append(
            `medicines[${formIndex}][medicine_id]`,
            medicine.medicine_id || medicine.id,
          );
          formData.append(`medicines[${formIndex}][name]`, medicine.name || '');
          formData.append(
            `medicines[${formIndex}][package_type]`,
            medicine.package_type || '',
          );
          formData.append(
            `medicines[${formIndex}][medicine_type_id]`,
            medicine.medicine_type_id || '',
          );
          formData.append(
            `medicines[${formIndex}][morning_dosage]`,
            medicine.dose?.morning || '0',
          );
          formData.append(
            `medicines[${formIndex}][afternoon_dosage]`,
            medicine.dose?.noon || '0',
          );
          formData.append(
            `medicines[${formIndex}][evening_dosage]`,
            medicine.dose?.evening || '0',
          );
          formData.append(
            `medicines[${formIndex}][night_dosage]`,
            medicine.dose?.night || '0',
          );
          formData.append(
            `medicines[${formIndex}][morning_time]`,
            medicine.doseTime?.morning_time || '06:00',
          );
          formData.append(
            `medicines[${formIndex}][noon_time]`,
            medicine.doseTime?.noon_time || '12:00',
          );
          formData.append(
            `medicines[${formIndex}][evening_time]`,
            medicine.doseTime?.evening_time || '18:00',
          );
          formData.append(
            `medicines[${formIndex}][night_time]`,
            medicine.doseTime?.night_time || '21:00',
          );
          formData.append(
            `medicines[${formIndex}][morning_timing]`,
            medicine.doseTiming?.morning_timing || 'Before Meal',
          );
          formData.append(
            `medicines[${formIndex}][noon_timing]`,
            medicine.doseTiming?.noon_timing || 'Before Meal',
          );
          formData.append(
            `medicines[${formIndex}][evening_timing]`,
            medicine.doseTiming?.evening_timing || 'Before Meal',
          );
          formData.append(
            `medicines[${formIndex}][night_timing]`,
            medicine.doseTiming?.night_timing || 'Before Meal',
          );
          formData.append(
            `medicines[${formIndex}][days]`,
            medicine.days || '1',
          );
          formData.append(`medicines[${formIndex}][qty]`, medicine.qty || '0');
          formData.append(
            `medicines[${formIndex}][unit]`,
            medicine.unit || 'Nos',
          );
          formData.append(
            `medicines[${formIndex}][timing]`,
            medicine.timing || 'Before Meal',
          );
          formData.append(
            `medicines[${formIndex}][mode]`,
            medicine.mode || 'Oral',
          );

          const slotAnupans = medicine.anupanSlots || createEmptyAnupanSlots();
          ANUPAN_SLOT_META.forEach(({key, apiField}) => {
            formData.append(
              `medicines[${formIndex}][${apiField}]`,
              serializeAnupanSlot(slotAnupans[key]),
            );
          });
          formData.append(
            `medicines[${formIndex}][anupan]`,
            serializeAllAnupans(slotAnupans) || medicine.anupan || '',
          );
          formData.append(
            `medicines[${formIndex}][instructions]`,
            medicine.instructions || '',
          );
          if (medicine.company_id) {
            formData.append(
              `medicines[${formIndex}][company_id]`,
              medicine.company_id,
            );
          }
          if (medicine.company_name) {
            formData.append(
              `medicines[${formIndex}][company_name]`,
              medicine.company_name,
            );
          }

          // Add is_composition flag
          formData.append(
            `medicines[${formIndex}][is_composition]`,
            medicine.isComposition ? 1 : 0,
          );
          formData.append(
            `medicines[${formIndex}][composition_name]`,
            medicine.composition_name || '',
          );

          // Add composition items if applicable
          if (
            medicine.isComposition &&
            medicine.compositionItems &&
            medicine.compositionItems.length > 0
          ) {
            medicine.compositionItems.forEach((item, cIndex) => {
              formData.append(
                `medicines[${formIndex}][composition][${cIndex}][medicine_id]`,
                item.medicine_id || '',
              );
              formData.append(
                `medicines[${formIndex}][composition][${cIndex}][name]`,
                item.name || '',
              );
              formData.append(
                `medicines[${formIndex}][composition][${cIndex}][medicine_type_id]`,
                item.medicine_type_id || '',
              );
              formData.append(
                `medicines[${formIndex}][composition][${cIndex}][company_id]`,
                item.company_id || '',
              );
              formData.append(
                `medicines[${formIndex}][composition][${cIndex}][company_name]`,
                item.company_name || '',
              );
              formData.append(
                `medicines[${formIndex}][composition][${cIndex}][unit]`,
                item.unit || '',
              );
              formData.append(
                `medicines[${formIndex}][composition][${cIndex}][qty]`,
                item.qty || '',
              );
              formData.append(
                `medicines[${formIndex}][composition][${cIndex}][package_type]`,
                item.package_type || '',
              );
              formData.append(
                `medicines[${formIndex}][composition][${cIndex}][ratio]`,
                item.ratio || '',
              );
            });
          }

          // Include medicine ID for existing medicines (for edit mode)
          if (typeof medicine.id === 'number' && isEdit) {
            formData.append(`medicines[${formIndex}][id]`, medicine.id);
          }
          formIndex += 1;
        });
        // console.log(`Appending medicine:`, formData);
      }

      // Add new files to FormData
      const newFiles = selectedFiles.filter(file => file.isNew);
      // console.log('New files to upload:', newFiles);
      newFiles.forEach((file, index) => {
        formData.append(`prescriptionFiles[${index}]`, {
          uri: file.uri,
          type: file.type,
          name: file.name,
        });
        formData.append(
          `prescriptionTitles[${index}]`,
          file.title || 'Prescription',
        );
      });

      // Add existing file IDs (for edit mode)
      const existingFileIds = selectedFiles
        .filter(file => file.isExisting)
        .map(file => file.id);

      if (isEdit && deletedFileIds.length > 0) {
        formData.append('deletedFileIds', JSON.stringify(deletedFileIds));
      }

      if (Object.keys(historyAnswers).length > 0) {
        formData.append('history_form_answers', JSON.stringify(historyAnswers));
      }

      // console.log('Submitting form data:', formData);
      let response;
      if (isEdit && editData?.id) {
        response = await updateVisit(editData.id, formData);
      } else {
        response = await createVisit(formData);
      }
      if (response.status == 200 || response.status == 201) {
        console.log('Prescription saved successfully:', response.data);
        await formRef.current?.resetForm?.({values});
        AlertSuccess(
          'Success',
          response.data.message || 'Prescription saved successfully',
        );
        await new Promise(resolve => setTimeout(resolve, 100));
        if (values.move_to_medicine_bill) {
          navigate(Routes.BillingAddOrUpdate, {
            Id: response.data.data.id,
            mode: 'add',
            type: 'Medicine',
          });
        } else {
          // smartNavigate(Routes.PatientStack);
          navigate(Routes.PatientVisit, {
            case_id: response.data.data.case_id,
            patient_id: response.data.data.patient_id,
            patient_name: response.data.data?.patient_name || '',
          });
        }
      } else {
        AlertError(
          'Error',
          response.data.message || 'Failed to save prescription',
        );
      }
    } catch (error) {
      console.error('Save error:', error);

      // Check if error has specific structure with message (e.g., Monthly prescription limit exceeded)
      if (error?.response?.data?.message) {
        // Show direct alert for non-form-field errors
        AlertError('Error', error.response.data.message);
      } else {
        // Handle form validation errors
        const isHandled = formValidationhandler(error, setFieldError, false);
        if (!isHandled) {
          AlertError('Error', 'Failed to save prescription: ' + error.message);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOpenNewMedicineModal = (params = {}) => {
    setNewMedicineModal({
      visible: true,
      name: params.prefillName || '',
      source: params.source || 'main',
      medicineId: params.medicineId || null,
      compositionItemId: params.compositionItemId || null,
    });
  };

  const updateCompositionItemFromParent = (
    medicineId,
    compositionItemId,
    field,
    value,
  ) => {
    setMedicines(prev =>
      prev.map(med => {
        if (med.id !== medicineId) return med;

        const updatedMed = {...med};
        updatedMed.compositionItems = (updatedMed.compositionItems || []).map(
          item =>
            item.id === compositionItemId ? {...item, [field]: value} : item,
        );
        return updatedMed;
      }),
    );
  };

  const updateMedItemFromParent = (id, field, value) => {
    setMedicines(prev =>
      prev.map(med => {
        if (med.id !== id) return med;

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

        return updatedMed;
      }),
    );
  };

  return (
    <Container style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{flex: 1}}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}>
        {/* Wrap ScrollView with swipe handler so gestures work across all tabs */}
        <View style={{flex: 1}} {...swipeResponder.panHandlers}>
          <ScrollView
            ref={mainScrollRef}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <Formik
              innerRef={formRef}
              initialValues={initialValues}
              enableReinitialize
              validationSchema={validationSchema}
              validate={values => {
                const errors = {};
                medicines.forEach((med, i) => {
                  const nameTrim = (med.name || '').toString().trim();
                  if (!nameTrim) return;
                  const companyTrim = (med.company_name || '')
                    .toString()
                    .trim();
                  if (!companyTrim) {
                    errors[`medicines[${i}].company_name`] =
                      'Company name is required';
                  }
                  if (med.isComposition && med.compositionItems?.length > 0) {
                    med.compositionItems.forEach((item, c) => {
                      const itemName = (item.name || '').toString().trim();
                      if (!itemName) return;
                      const itemCompany = (item.company_name || '')
                        .toString()
                        .trim();
                      if (!itemCompany) {
                        errors[
                          `medicines[${i}].composition[${c}].company_name`
                        ] = 'Company name is required';
                      }
                    });
                  }
                });
                return errors;
              }}
              onSubmit={handleSubmitForm}>
              {({
                handleChange,
                handleBlur,
                handleSubmit,
                setFieldValue,
                values,
                errors,
                touched,
              }) => {
                // Store form values in ref for access outside Formik context
                formValuesRef.current = values;
                return (
                  <>
                    {/* Tab Navigation */}
                    <ScrollView
                      ref={tabScrollRef}
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={styles.tabContainer}
                      contentContainerStyle={styles.tabContentContainer}>
                      {tabs.map(t => (
                        <TouchableOpacity
                          key={t.key}
                          style={[
                            styles.tabButton,
                            activeTab === t.key && styles.activeTab,
                          ]}
                          onPress={() => goToTab(t.key)}>
                          <Text
                            style={[
                              styles.tabText,
                              activeTab === t.key && styles.activeTabText,
                            ]}>
                            {t.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>

                    {/* Tab Content */}
                    {activeTab === 'visitDetail' && (
                      <>
                        {/* File Selection Section */}
                        <PrescriptionFilesSection
                          selectedFiles={selectedFiles}
                          onShowFileSelection={showFileSelectionOptions}
                          onRemoveFile={removeSelectedFile}
                          onOpenDocument={openDocument}
                          onEditTitle={openTitleEditModal}
                        />

                        {/* Diagnosis Section */}
                        <DiagnosisSection
                          ayurvedDiagnoses={ayurvedDiagnoses}
                          setAyurvedDiagnoses={setAyurvedDiagnoses}
                          modernDiagnoses={modernDiagnoses}
                          setModernDiagnoses={setModernDiagnoses}
                          modernSystems={modernSystems}
                          setModernSystems={setModernSystems}
                        />

                        {/* Visit Information */}
                        <VisitInfoSection />

                        {/* Policy & Therapy Section */}
                        <PolicyTherapySection
                          ayushPolicy={ayushPolicy}
                          setAyushPolicy={setAyushPolicy}
                          insurancestatus={insurancestatus}
                          setinsuranceStatus={setinsuranceStatus}
                          adviceTherapy={adviceTherapy}
                          setAdviceTherapy={setAdviceTherapy}
                          therapyFormData={therapyFormData}
                          setTherapyFormData={setTherapyFormData}
                          onClearPackage={handleClearPackage}
                        />
                      </>
                    )}

                    {/* Symptoms Tab */}
                    {activeTab === 'symptoms' && (
                      <SymptomsSection
                        symptoms={symptoms}
                        setSymptoms={setSymptoms}
                        deletedSymptomIds={deletedSymptomIds}
                        setDeletedSymptomIds={setDeletedSymptomIds}
                        isEdit={isEdit}
                        scrollRef={mainScrollRef}
                      />
                    )}

                    {activeTab === 'medicines' && (
                      <MedicinesSection
                        medicines={medicines}
                        setMedicines={setMedicines}
                        deletedMedicineIds={deletedMedicineIds}
                        setDeletedMedicineIds={setDeletedMedicineIds}
                        medicineTypes={medicineTypes}
                        anupanOptions={anupanOptions}
                        isEdit={isEdit}
                        inputRefs={inputRefs}
                        onAddMedicine={addMedicine}
                        onOpenNewMedicineModal={handleOpenNewMedicineModal}
                        updateCompositionItem={updateCompositionItemFromParent}
                        scrollRef={mainScrollRef}
                        medicineErrors={errors}
                      />
                    )}

                    {activeTab === 'history' && (
                      <HistoryFormSection
                        visit_id={visit_id}
                        isEdit={isEdit}
                        historyAnswers={historyAnswers}
                        setHistoryAnswers={setHistoryAnswers}
                        scrollRef={mainScrollRef}
                      />
                    )}

                    {activeTab === 'medicines' && medicines.length > 0 && (
                      <Layout style={styles.card}>
                        <View style={styles.toggleContainer}>
                          <Text bold>Move To Create Medicine Bill ?</Text>
                          <Switch
                            value={values.move_to_medicine_bill}
                            onValueChange={val =>
                              setFieldValue('move_to_medicine_bill', val)
                            }
                            trackColor={{
                              false: '#D1D5DB',
                              true: Colors.LogoColor,
                            }}
                            thumbColor={'#FFFFFF'}
                          />
                        </View>
                      </Layout>
                    )}
                    {/* Save Button - Outside tabs */}
                    <ButtonLinear
                      title={
                        loading ? (
                          <ActivityIndicator color={Colors.White} />
                        ) : isEdit ? (
                          'Update Prescription'
                        ) : (
                          'Save Prescription'
                        )
                      }
                      disabled={loading}
                      style={styles.saveButton}
                      onPress={handleSubmit}
                      white
                    />
                  </>
                );
              }}
            </Formik>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>

      <TitleEditModal
        visible={titleEditModal.visible}
        titleValue={titleEditModal.tempTitle}
        onChangeTitle={text =>
          setTitleEditModal(prev => ({...prev, tempTitle: text}))
        }
        onSubmit={submitTitleChange}
        onClose={closeTitleEditModal}
      />

      <NewMedicineModal
        visible={newMedicineModal.visible}
        medicineName={newMedicineModal.name}
        medicineTypeId={newMedicineModal.medicine_type_id}
        companyId={newMedicineModal.company_id}
        medicineTypes={medicineTypes}
        onChangeName={text =>
          setNewMedicineModal(prev => ({...prev, name: text}))
        }
        onChangeMedicineType={value =>
          setNewMedicineModal(prev => ({...prev, medicine_type_id: value}))
        }
        onChangeCompany={value =>
          setNewMedicineModal(prev => ({...prev, company_id: value}))
        }
        onSave={handleSaveNewMedicine}
        onClose={() =>
          setNewMedicineModal({
            visible: false,
            name: '',
            medicine_type_id: '',
            company_id: null,
          })
        }
        saving={savingMedicine}
      />
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: scale(15),
  },
  saveButton: {
    marginTop: scale(24),
    marginBottom: scale(24),
    backgroundColor: '#0a7d3e',
  },
  // Tab Styles
  tabContainer: {
    marginTop: scale(10),
    backgroundColor: '#fff',
    borderRadius: scale(12),
    marginBottom: scale(16),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabContentContainer: {
    flexDirection: 'row',
    padding: scale(4),
    gap: scale(8),
  },
  tabButton: {
    paddingVertical: scale(8),
    paddingHorizontal: scale(16),
    alignItems: 'center',
    borderRadius: scale(8),
    minWidth: scale(105),
  },
  activeTab: {
    backgroundColor: Colors.LogoColor,
  },
  tabText: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: '#fff',
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: scale(8),
  },
  card: {
    ...Theme.defaultcard,
    marginBottom: scale(16),
  },
});
