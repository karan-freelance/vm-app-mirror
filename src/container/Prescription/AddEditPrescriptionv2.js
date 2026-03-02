'use client';

import React, {useState, useEffect, useLayoutEffect, useContext} from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Switch,
  ScrollView,
  Alert,
  Image,
  FlatList,
  ActivityIndicator,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  PanResponder,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {launchImageLibrary, launchCamera} from 'react-native-image-picker';
import DocumentPicker from 'react-native-document-picker';
import {
  getFileType,
  getFileIcon,
  openDocument as openDocumentHelper,
  getExt,
  getFileTypeUpload,
} from '@utils/fileViewerHelper';
import Container from '@components/Layout/Container';
import Layout from '@components/Layout/Layout';
import Text from '@components/Text';
import FloatingInputApp from '@components/FloatingInputApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import Theme from '@style/Theme';
import TherapyForm from '@components/TherapyForm';
import {AlertSuccess, AlertError} from '@configs/alert';
import {formValidationhandler} from '@utils/validation/formValidationhandler';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import {RadioButtonGroup} from '@components/RadioButtonGroup';
import Icon from '@components/Icon';
import {updateDateByDays} from '@utils/formikHelpers';
import Routes from '@configs/Routes';
import {createVisit, getVisitById, updateVisit} from '@services/patientVisit';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import api from '@configs/api';
import {useLoading} from '@context/LoadingContext';
import {AuthContext} from '@context/AuthContext';
import {convertDateFormat, currentDate, toStr} from '@utils/helper';
import {BaseURL} from '@configs/index';
import {smartNavigate} from '@configs/NavigationService';

const stripExt = (n = '') => n.replace(/\.[^/.]+$/, '');

const buildFileName = (displayName, fallback = '') => {
  const base = String(
    displayName || stripExt(fallback) || 'prescription',
  ).trim();
  const ext = getExt(fallback) || 'jpg';
  return `${base}`;
};

// Validation Schema

export default function AddEditPrescription({navigation, route}) {
  const {
    case_id,
    visit_id = null,
    prescriptionData = null,
    isEdit = false,
  } = route?.params || {};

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

  // Tab System (dynamic)
  const tabs = React.useMemo(
    () => [
      {key: 'visitDetail', label: 'Visit Detail'},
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
  const [symptomSearchText, setSymptomSearchText] = useState('');

  const [titleEditModal, setTitleEditModal] = useState({
    visible: false,
    fileId: null,
    tempTitle: '',
  });

  // Medicine Management
  const [medicines, setMedicines] = useState([]);
  const [medicineSearchText, setMedicineSearchText] = useState('');
  const [newMedicineModal, setNewMedicineModal] = useState({
    visible: false,
    name: '',
    medicine_type_id: '',
    company_id: null,
  });
  const [medicineTypes, setMedicineTypes] = useState([]);
  const [savingMedicine, setSavingMedicine] = useState(false);

  const addMedicine = async medicine => {
    if (!medicine) return;

    const isObject = typeof medicine === 'object' && medicine !== null;
    const name = isObject ? medicine.name : medicine;
    const medicineId = isObject ? medicine.id : null;

    if (!name || typeof name !== 'string' || !name.trim()) return;

    // If medicineId is blank or null, show modal to insert new medicine
    if (!medicineId) {
      setNewMedicineModal({
        visible: true,
        name: name.trim(),
        medicine_type_id: '',
        company_id: null,
      });
      return;
    }

    // Check if medicine already exists in the list
    const existingMedicine = medicines.find(
      med => med.medicine_id === medicineId,
    );
    if (existingMedicine) {
      Alert.alert(
        'Medicine Already Added',
        `${name.trim()} is already added to this prescription.`,
        [{text: 'OK'}],
      );
      return;
    }
    // console.log('Adding medicine:', medicine);

    const formDays = formValuesRef.current?.no_of_days || '1';

    // Fetch last prescription data
    let lastPrescriptionData = null;
    try {
      const doctor_id = user?.id;
      if (doctor_id && medicineId) {
        const response = await api.post('patient/visit/last-prescription', {
          doctor_id,
          medicine_id: medicineId,
        });
        if (response.status === 200 && response.data?.data) {
          lastPrescriptionData = response.data.data;
        }
      }
    } catch (error) {
      console.log('Error fetching last prescription:', error);
      // Continue without last prescription data
    }
    // console.log('Last prescription data:', lastPrescriptionData);
    const newMedicine = {
      id: Date.now() + Math.random(),
      medicine_id: medicineId,
      name: name.trim(),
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
    };
    // Initial calculation
    newMedicine.qty = calculateQty(newMedicine.dose, newMedicine.days);

    setMedicines(prev => [newMedicine, ...prev]);
    setMedicineSearchText('');
  };

  const calculateQty = (dose, days) => {
    const totalDaily =
      (Number(dose.morning) || 0) +
      (Number(dose.noon) || 0) +
      (Number(dose.evening) || 0) +
      (Number(dose.night) || 0);
    return (totalDaily * (Number(days) || 0)).toString();
  };

  const updateMedicine = (id, field, value) => {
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

        // Auto-calculate Qty if dose or days change
        if (field === 'days' || field.startsWith('dose')) {
          updatedMed.qty = calculateQty(updatedMed.dose, updatedMed.days);
        }

        return updatedMed;
      }),
    );
  };

  const removeMedicine = id => {
    Alert.alert(
      'Remove Medicine',
      'Are you sure you want to remove this medicine?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            // Track deleted medicine ID if it's an existing medicine (has numeric ID from backend)
            const medicineToDelete = medicines.find(m => m.id === id);
            if (
              medicineToDelete &&
              typeof medicineToDelete.id === 'number' &&
              isEdit
            ) {
              setDeletedMedicineIds(prev => [...prev, medicineToDelete.id]);
            }
            setMedicines(prev => prev.filter(m => m.id !== id));
          },
        },
      ],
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

      setSavingMedicine(true);

      const formData = new FormData();
      formData.append('name', newMedicineModal.name.trim());
      formData.append('medicine_type_id', newMedicineModal.medicine_type_id);
      if (newMedicineModal.company_id) {
        formData.append('company_id', newMedicineModal.company_id);
      }

      // console.log('Saving new medicine with data:', formData);

      const response = await api.post('setting/medicine', formData);

      if (response.status === 200 || response.status === 201) {
        const savedMedicine = response.data.data;
        AlertSuccess('Success', 'Medicine added successfully!');
        // console.log('Saved medicine:', savedMedicine);
        // Now add the medicine to the prescription
        const formDays = formValuesRef.current?.no_of_days || '1';
        const newMedicine = {
          id: Date.now() + Math.random(),
          medicine_id: savedMedicine.id,
          name: savedMedicine.name,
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
        };
        newMedicine.qty = calculateQty(newMedicine.dose, newMedicine.days);

        setMedicines(prev => [newMedicine, ...prev]);
        setMedicineSearchText('');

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
    no_of_days: Yup.string().required('Number of days is required'),
    icd_code: Yup.string().max(50, 'ICD code must be 50 characters or less'),
    ayurved_diagnosis_name: Yup.string().required(
      'Ayurved diagnosis is required',
    ),
    modern_diagnosis_name: Yup.string().required(
      'Modern diagnosis is required',
    ),
    modern_system_name: Yup.string().required('Modern system is required'),
    date: Yup.string().required('Date is required'),
    next_followup_date: Yup.string().required('Follow-up date is required'),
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
      // console.log('Fetched prescription data:', data);
      if (data.status === 200) {
        const prescription = data.data.data || {};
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
          : '';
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
          const loadedMedicines = prescription.medicines.map(medicine => ({
            id: medicine.id,
            medicine_id: medicine.medicine_id,
            name: toStr(medicine.medicine_name),
            dose: {
              morning: toStr(medicine.morning_dosage || '0'),
              noon: toStr(medicine.afternoon_dosage || '0'),
              evening: toStr(medicine.evening_dosage || '0'),
              night: toStr(medicine.night_dosage || '0'),
            },
            days: toStr(medicine.days || '1'),
            qty: toStr(medicine.qty || '0'),
            unit: toStr(medicine.unit || 'Nos'),
            timing: toStr(medicine.timing || 'Before Meal'),
            mode: toStr(medicine.mode || 'Oral'),
            anupan: toStr(medicine.anupan || ''),
            instructions: toStr(medicine.instructions || ''),
            company_id: medicine.company_id || null,
            company_name: medicine.company_name || null,
          }));
          setMedicines(loadedMedicines);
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
        {text: 'Camera', onPress: () => openCamera()},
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

  // Symptoms Management Functions
  const addSymptom = symptomName => {
    if (!symptomName.name || !symptomName.name.trim()) return;

    const newSymptom = {
      id: Date.now() + Math.random(),
      symptom_name: symptomName.name.trim(),
      duration: '',
      duration_unit: 'Days', // Days, Months, Years
      intensity: '+', // +, ++, +++, ++++
      icd_code: symptomName.icd_code || '',
    };

    setSymptoms(prev => [...prev, newSymptom]);
    setSymptomSearchText('');
  };

  const updateSymptom = (id, field, value) => {
    setSymptoms(prev =>
      prev.map(symptom =>
        symptom.id === id ? {...symptom, [field]: value} : symptom,
      ),
    );
  };

  const removeSymptom = id => {
    Alert.alert(
      'Remove Symptom',
      'Are you sure you want to remove this symptom?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            // Track deleted symptom ID if it's an existing symptom (has numeric ID from backend)
            const symptomToDelete = symptoms.find(s => s.id === id);
            if (
              symptomToDelete &&
              typeof symptomToDelete.id === 'number' &&
              isEdit
            ) {
              setDeletedSymptomIds(prev => [...prev, symptomToDelete.id]);
            }
            setSymptoms(prev => prev.filter(s => s.id !== id));
          },
        },
      ],
    );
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

  const handleSubmitForm = async (values, {setFieldError}) => {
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

      // Add medicines data
      if (medicines.length > 0) {
        medicines.forEach((medicine, index) => {
          formData.append(
            `medicines[${index}][medicine_id]`,
            medicine.medicine_id || medicine.id,
          );
          formData.append(`medicines[${index}][name]`, medicine.name || '');
          formData.append(
            `medicines[${index}][morning_dosage]`,
            medicine.dose?.morning || '0',
          );
          formData.append(
            `medicines[${index}][afternoon_dosage]`,
            medicine.dose?.noon || '0',
          );
          formData.append(
            `medicines[${index}][evening_dosage]`,
            medicine.dose?.evening || '0',
          );
          formData.append(
            `medicines[${index}][night_dosage]`,
            medicine.dose?.night || '0',
          );
          formData.append(`medicines[${index}][days]`, medicine.days || '1');
          formData.append(`medicines[${index}][qty]`, medicine.qty || '0');
          formData.append(`medicines[${index}][unit]`, medicine.unit || 'Nos');
          formData.append(
            `medicines[${index}][timing]`,
            medicine.timing || 'Before Meal',
          );
          formData.append(`medicines[${index}][mode]`, medicine.mode || 'Oral');
          formData.append(`medicines[${index}][anupan]`, medicine.anupan || '');
          formData.append(
            `medicines[${index}][instructions]`,
            medicine.instructions || '',
          );
          if (medicine.company_id) {
            formData.append(
              `medicines[${index}][company_id]`,
              medicine.company_id,
            );
          }
          if (medicine.company_name) {
            formData.append(
              `medicines[${index}][company_name]`,
              medicine.company_name,
            );
          }

          // Include medicine ID for existing medicines (for edit mode)
          if (typeof medicine.id === 'number' && isEdit) {
            formData.append(`medicines[${index}][id]`, medicine.id);
          }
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

      console.log('Submitting form data:', formData);
      let response;
      if (isEdit && editData?.id) {
        response = await updateVisit(editData.id, formData);
      } else {
        response = await createVisit(formData);
      }
      if (response.status == 200 || response.status == 201) {
        // console.log('Prescription saved successfully:', response.data);
        AlertSuccess(
          'Success',
          response.data.message || 'Prescription saved successfully',
        );
        smartNavigate(Routes.PatientStack);
      } else {
        AlertError(
          'Error',
          response.data.message || 'Failed to save prescription',
        );
      }
    } catch (error) {
      console.error('Save error:', error);
      const isHandled = formValidationhandler(error, setFieldError, false);
      if (!isHandled) {
        AlertError('Error', 'Failed to save prescription: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const renderSelectedFile = ({item}) => {
    const fileType = item.fileType || getFileType(item.name, item.type);
    const isImage = fileType === 'image';
    const iconConfig = getFileIcon(fileType);

    return (
      <View style={styles.selectedFileContainer}>
        {/* Left: preview */}
        {isImage ? (
          <TouchableOpacity onPress={() => openDocument(item)}>
            <Image source={{uri: item.uri}} style={styles.selectedImage} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => openDocument(item)}
            style={styles.documentIcon}>
            <MaterialCommunityIcons
              name={iconConfig.name}
              size={48}
              color={iconConfig.color}
            />
            <Text style={styles.viewText}>Tap to view</Text>
          </TouchableOpacity>
        )}
        {/* Right: content */}
        <View style={styles.fileRight}>
          {/* Editable title (without extension) */}
          <TouchableOpacity
            style={styles.titleClickable}
            onPress={() => openTitleEditModal(item.id, item.title)}>
            <Text style={styles.titleText} numberOfLines={2}>
              {item.title || 'Tap to add title'}
            </Text>
            <Feather
              name="edit-2"
              size={16}
              color="#666"
              style={styles.editIcon}
            />
          </TouchableOpacity>

          {/* Filename + badges */}
          <View style={styles.metaRow}>
            <Text style={styles.fileName} numberOfLines={1}>
              {item.name}
            </Text>

            <View style={styles.badgeRow}>
              {item.isExisting && (
                <Text style={[styles.badge, styles.badgeExisting]}>
                  Existing
                </Text>
              )}
              {item.isNew && (
                <Text style={[styles.badge, styles.badgeNew]}>New</Text>
              )}
            </View>
          </View>
        </View>
        {/* Remove */}
        <TouchableOpacity
          style={styles.removeBtn}
          onPress={() => removeSelectedFile(item)}
          hitSlop={{top: 8, right: 8, bottom: 8, left: 8}}>
          <Feather name="x" size={18} color="#ef4444" />
        </TouchableOpacity>
      </View>
    );
  };

  const FileSelectionSection = () => (
    <Layout style={styles.card}>
      <Text size={20} lineHeight={24} bold marginBottom={16}>
        Prescription Files
      </Text>

      <TouchableOpacity
        style={styles.selectFilesContainer}
        onPress={showFileSelectionOptions}>
        <Feather name="plus" size={24} color="#0a7d3e" />
        <Text style={styles.selectFilesText}>Select Prescription Files</Text>
        <Text style={styles.selectFilesSubText}>
          Camera • Gallery • Documents (PDF)
        </Text>
      </TouchableOpacity>

      {/* Display selected files */}
      {selectedFiles.length > 0 && (
        <View style={styles.selectedFilesSection}>
          <Text style={styles.selectedFilesTitle}>
            Selected Files ({selectedFiles.length})
          </Text>
          <FlatList
            data={selectedFiles}
            renderItem={renderSelectedFile}
            keyExtractor={item => item.id.toString()}
            scrollEnabled={false}
          />
        </View>
      )}
    </Layout>
  );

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
              initialValues={initialValues}
              enableReinitialize
              validationSchema={validationSchema}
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
                        <FileSelectionSection />

                        {/* Diagnosis Section */}
                        <Layout style={[styles.card, {overflow: 'hidden'}]}>
                          <Text
                            size={20}
                            lineHeight={24}
                            bold
                            marginBottom={16}>
                            Diagnosis Information
                          </Text>

                          <Autocomplete
                            placeholder="Ayurved Diagnosis"
                            value={values.ayurved_diagnosis_name}
                            onSelectItem={item => {
                              setTimeout(() => {
                                setFieldValue(
                                  'ayurved_diagnosis_name',
                                  item.name,
                                );
                              }, 50);
                            }}
                            onChangeText={text => {
                              setFieldValue('ayurved_diagnosis_name', text);
                            }}
                            endpoint="/setting/diagnosis"
                            errorMessage={
                              touched.ayurved_diagnosis_name &&
                              errors.ayurved_diagnosis_name
                            }
                            marginTop={5}
                            zIndex={3000}
                          />
                          <Autocomplete
                            placeholder="Modern Diagnosis"
                            value={values.modern_diagnosis_name}
                            onSelectItem={item => {
                              setFieldValue('modern_diagnosis_name', item.name);
                            }}
                            onChangeText={text => {
                              setFieldValue('modern_diagnosis_name', text);
                            }}
                            endpoint="/setting/modern-diagnosis"
                            errorMessage={
                              touched.modern_diagnosis_name &&
                              errors.modern_diagnosis_name
                            }
                            marginTop={16}
                            zIndex={2000}
                          />
                          <Autocomplete
                            placeholder="Modern System"
                            value={values.modern_system_name}
                            onSelectItem={item => {
                              setFieldValue('modern_system_name', item.name);
                            }}
                            onChangeText={text => {
                              setFieldValue('modern_system_name', text);
                            }}
                            endpoint="/setting/modern-system"
                            errorMessage={
                              touched.modern_system_name &&
                              errors.modern_system_name
                            }
                            marginTop={16}
                            zIndex={9}
                          />
                          <FloatingInputApp
                            placeholder="ICD Code"
                            value={values.icd_code}
                            onChangeText={handleChange('icd_code')}
                            onBlur={handleBlur('icd_code')}
                            errorMessage={touched.icd_code && errors.icd_code}
                            marginTop={16}
                          />
                        </Layout>
                        <Layout style={styles.card}>
                          <Text
                            size={20}
                            lineHeight={24}
                            bold
                            marginBottom={16}>
                            Visit Information
                          </Text>

                          <FloatingDatePickerApp
                            value={values.date}
                            onChangeDate={newDate =>
                              setFieldValue('date', newDate)
                            }
                            placeholder="Visit Date"
                            dateFormat="DD/MM/YYYY"
                            errorMessage={touched.date && errors.date}
                            marginTop={16}
                          />

                          <FloatingInputApp
                            placeholder="Medicine Days"
                            value={values.no_of_days}
                            onChangeText={text => {
                              handleChange('no_of_days')(text);
                              updateDateByDays(
                                values,
                                setFieldValue,
                                'date',
                                'no_of_days',
                                'next_followup_date',
                                'YYYY-MM-DD',
                                text,
                              );
                            }}
                            onBlur={handleBlur('no_of_days')}
                            keyboardType="numeric"
                            errorMessage={
                              touched.no_of_days && errors.no_of_days
                            }
                            marginTop={16}
                          />

                          <FloatingDatePickerApp
                            value={values.next_followup_date}
                            onChangeDate={newDate =>
                              setFieldValue('next_followup_date', newDate)
                            }
                            placeholder="Next Followup Date"
                            dateFormat="DD/MM/YYYY"
                            errorMessage={
                              touched.next_followup_date &&
                              errors.next_followup_date
                            }
                            marginTop={16}
                            style={{marginBottom: scale(16)}}
                          />
                        </Layout>

                        {/* Policy & Therapy Section */}
                        <Layout style={styles.card}>
                          <Text
                            size={20}
                            lineHeight={24}
                            bold
                            marginBottom={16}>
                            Policy & Therapy
                          </Text>

                          {/* Ayush Policy */}
                          <View style={styles.toggleRow}>
                            <Text bold size={15} lineHeight={scale.font(20)}>
                              Ayush Policy
                            </Text>
                            <Switch
                              trackColor={{false: '#ccc', true: '#0a7d3e'}}
                              thumbColor="#fff"
                              ios_backgroundColor="#ccc"
                              onValueChange={value => {
                                setAyushPolicy(value);
                                if (!value) {
                                  setFieldValue('policy_remarks', '');
                                }
                              }}
                              value={ayushPolicy}
                            />
                          </View>

                          {ayushPolicy && (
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
                                placeholder="Policy Remark"
                                value={values.policy_remarks}
                                onChangeText={handleChange('policy_remarks')}
                                onBlur={handleBlur('policy_remarks')}
                                errorMessage={
                                  touched.policy_remarks &&
                                  errors.policy_remarks
                                }
                                marginTop={16}
                              />
                              <View style={styles.toggleRow}>
                                <Text
                                  bold
                                  size={15}
                                  lineHeight={scale.font(20)}>
                                  Proccess Insurance Claim ?
                                </Text>
                                <Switch
                                  trackColor={{false: '#ccc', true: '#0a7d3e'}}
                                  thumbColor="#fff"
                                  ios_backgroundColor="#ccc"
                                  onValueChange={value => {
                                    setinsuranceStatus(value);
                                  }}
                                  value={insurancestatus}
                                />
                              </View>
                            </>
                          )}

                          <View style={styles.toggleRow}>
                            <Text bold size={15} lineHeight={scale.font(20)}>
                              Advice Therapy
                            </Text>
                            <Switch
                              trackColor={{false: '#ccc', true: '#0a7d3e'}}
                              thumbColor="#fff"
                              ios_backgroundColor="#ccc"
                              value={adviceTherapy}
                              onValueChange={value => {
                                setAdviceTherapy(value);
                                if (!value) {
                                  handleClearPackage();
                                }
                              }}
                            />
                          </View>

                          <TherapyForm
                            visible={adviceTherapy}
                            value={therapyFormData}
                            onChange={setTherapyFormData}
                          />
                        </Layout>
                      </>
                    )}

                    {/* Symptoms Tab */}
                    {activeTab === 'symptoms' && (
                      <Layout style={[styles.card, {zIndex: 10000}]}>
                        <Text size={20} lineHeight={24} bold marginBottom={16}>
                          Symptoms
                        </Text>

                        {/* Search and Add Section */}
                        <View style={styles.symptomSearchContainer}>
                          <View style={styles.symptomSearchWrapper}>
                            <Autocomplete
                              placeholder="Search Symptoms"
                              value={symptomSearchText}
                              onSelectItem={item => {
                                addSymptom(item);
                              }}
                              onChangeText={setSymptomSearchText}
                              endpoint="/setting/symptoms/search"
                              allowFreeText={true}
                              zIndex={5000}
                            />
                          </View>
                          <TouchableOpacity
                            style={styles.addButton}
                            onPress={() => addSymptom(symptomSearchText)}>
                            <Feather
                              name="plus"
                              size={scale(20)}
                              color="#fff"
                            />
                          </TouchableOpacity>
                        </View>

                        {/* Symptoms List */}
                        {symptoms.map((symptom, index) => (
                          <View key={symptom.id} style={styles.symptomCard}>
                            {/* Symptom Name */}
                            <View style={styles.symptomField}>
                              <View style={styles.symptomHeaderRow}>
                                <Text style={styles.symptomLabel}>
                                  Symptom {index + 1}:
                                </Text>
                                <TouchableOpacity
                                  style={styles.deleteSymptomButton}
                                  onPress={() => removeSymptom(symptom.id)}>
                                  <Icon
                                    name="trash-2"
                                    iconType="Feather"
                                    size={scale(16)}
                                    color="#fff"
                                  />
                                </TouchableOpacity>
                              </View>
                              <Autocomplete
                                placeholder="Select Symptom"
                                value={symptom.symptom_name}
                                onSelectItem={item => {
                                  updateSymptom(
                                    symptom.id,
                                    'symptom_name',
                                    item.name,
                                  );
                                }}
                                onChangeText={text => {
                                  updateSymptom(
                                    symptom.id,
                                    'symptom_name',
                                    text,
                                  );
                                }}
                                endpoint="/setting/symptoms"
                                allowFreeText={true}
                                zIndex={4000 - index}
                              />
                            </View>

                            {/* Duration and Unit in same row */}
                            <View style={styles.symptomField}>
                              <Text style={styles.symptomLabel}>Duration:</Text>
                              <View style={styles.durationRow}>
                                <View style={styles.durationInput}>
                                  <TextInput
                                    style={styles.durationTextInput}
                                    // placeholder="Duration"
                                    value={symptom.duration}
                                    onChangeText={text =>
                                      updateSymptom(
                                        symptom.id,
                                        'duration',
                                        text,
                                      )
                                    }
                                    keyboardType="numeric"
                                  />
                                </View>
                                <View style={styles.durationUnitGroup}>
                                  <RadioButtonGroup
                                    items={[
                                      {id: 'Days', name: 'Days'},
                                      {id: 'Months', name: 'Months'},
                                      {id: 'Years', name: 'Years'},
                                    ]}
                                    selectedValue={symptom.duration_unit}
                                    onSelectionChange={value =>
                                      updateSymptom(
                                        symptom.id,
                                        'duration_unit',
                                        value,
                                      )
                                    }
                                    horizontal={true}
                                    showRadioIcon={false}
                                    buttonStyle={styles.radioButtonStyle}
                                    selectedButtonStyle={
                                      styles.radioButtonStyle
                                    }
                                    customHeight={scale(32)}
                                    testID="durationUnitRadioGroup"
                                    textStyle={{fontSize: scale.font(11)}}
                                    selectedTextStyle={{
                                      fontSize: scale.font(11),
                                    }}
                                    style={{flexWrap: 'nowrap'}}
                                  />
                                </View>
                              </View>
                            </View>

                            {/* Intensity */}
                            <View style={styles.symptomField}>
                              <Text style={styles.symptomLabel}>
                                Intensity:
                              </Text>
                              <RadioButtonGroup
                                items={[
                                  {id: 'None', name: 'None'},
                                  {id: 'Mild', name: 'Mild'},
                                  {id: 'Moderate', name: 'Moderate'},
                                  {id: 'Severe', name: 'Severe'},
                                ]}
                                selectedValue={symptom.intensity}
                                onSelectionChange={value =>
                                  updateSymptom(symptom.id, 'intensity', value)
                                }
                                horizontal={true}
                                buttonStyle={styles.radioButtonStyle}
                                selectedButtonStyle={styles.radioButtonStyle}
                                showRadioIcon={false}
                                customHeight={scale(32)}
                                testID="intensityRadioGroup"
                                textStyle={{fontSize: scale.font(11)}}
                                selectedTextStyle={{fontSize: scale.font(11)}}
                              />
                            </View>

                            {/* ICD Code */}
                            <View style={styles.symptomField}>
                              <FloatingInputApp
                                placeholder="ICD Code"
                                value={symptom.icd_code}
                                onChangeText={text =>
                                  updateSymptom(symptom.id, 'icd_code', text)
                                }
                                marginTop={scale(8)}
                              />
                            </View>
                          </View>
                        ))}
                      </Layout>
                    )}

                    {activeTab === 'medicines' && (
                      <Layout style={[styles.card, {zIndex: 10000}]}>
                        <Text size={20} lineHeight={24} bold marginBottom={16}>
                          Medicines
                        </Text>

                        {/* Search Medicine */}
                        <View style={styles.symptomSearchContainer}>
                          <View style={styles.symptomSearchWrapper}>
                            <Autocomplete
                              placeholder="Search Medicine"
                              value={medicineSearchText}
                              onSelectItem={item => {
                                addMedicine(item);
                              }}
                              onChangeText={setMedicineSearchText}
                              endpoint="/setting/medicine"
                              allowFreeText={true}
                              zIndex={5000}
                            />
                          </View>
                          <TouchableOpacity
                            style={styles.addButton}
                            onPress={() => addMedicine(medicineSearchText)}>
                            <Feather
                              name="plus"
                              size={scale(20)}
                              color="#fff"
                            />
                          </TouchableOpacity>
                        </View>

                        {/* Medicine List */}
                        {medicines.map((medicine, index) => (
                          <View key={medicine.id} style={styles.medicineCard}>
                            {/* Header: Name + Delete */}
                            <View style={styles.medicineHeader}>
                              <View style={styles.medicineHeaderLeft}>
                                <Text style={styles.medicineName}>
                                  {medicine.name}
                                </Text>
                                <View style={styles.companyAutocomplete}>
                                  <Autocomplete
                                    placeholder="Company"
                                    value={medicine.company_name}
                                    onSelectItem={item => {
                                      updateMedicine(
                                        medicine.id,
                                        'company_id',
                                        item.id || null,
                                      );
                                      updateMedicine(
                                        medicine.id,
                                        'company_name',
                                        item.name || item,
                                      );
                                    }}
                                    endpoint="/setting/company"
                                    allowFreeText={true}
                                    minLength={1}
                                    zIndex={9000 - index}
                                  />
                                </View>
                              </View>
                              <TouchableOpacity
                                style={styles.deleteMedicineButton}
                                onPress={() => removeMedicine(medicine.id)}>
                                <Feather
                                  name="trash-2"
                                  size={scale(18)}
                                  color="#ef4444"
                                />
                              </TouchableOpacity>
                            </View>

                            {/* Row 1: Dose (M-A-E-N) */}
                            <View style={styles.medicineRow}>
                              <View style={styles.doseContainer}>
                                <Text style={styles.rowLabel}>Dose</Text>
                                <View style={styles.doseInputs}>
                                  {['morning', 'noon', 'evening', 'night'].map(
                                    (time, i) => (
                                      <View key={time} style={styles.doseBlock}>
                                        <Text style={styles.doseLabel}>
                                          {time === 'noon'
                                            ? 'A'
                                            : time.charAt(0).toUpperCase()}
                                        </Text>
                                        <TextInput
                                          ref={el =>
                                            (inputRefs.current[
                                              `${medicine.id}_${time}`
                                            ] = el)
                                          }
                                          style={styles.doseInput}
                                          value={medicine.dose[time]}
                                          onChangeText={text =>
                                            updateMedicine(
                                              medicine.id,
                                              `dose.${time}`,
                                              text,
                                            )
                                          }
                                          keyboardType="numeric"
                                          selectTextOnFocus
                                          returnKeyType="next"
                                          blurOnSubmit={false}
                                          onSubmitEditing={() => {
                                            const nextTime = [
                                              'morning',
                                              'noon',
                                              'evening',
                                              'night',
                                            ][i + 1];
                                            const nextKey = nextTime
                                              ? `${medicine.id}_${nextTime}`
                                              : `${medicine.id}_days`;
                                            inputRefs.current[nextKey]?.focus();
                                          }}
                                        />
                                      </View>
                                    ),
                                  )}
                                </View>
                              </View>
                            </View>

                            {/* Row 2: Unit, Qty, Days */}
                            <View style={styles.medicineRow}>
                              <View style={styles.flex1}>
                                <Text style={styles.rowLabel}>Unit</Text>

                                {/* <Text>{medicine.unit}</Text> */}
                                <TextInput
                                  ref={el =>
                                    (inputRefs.current[`${medicine.id}_unit`] =
                                      el)
                                  }
                                  style={styles.commonInput}
                                  value={medicine.unit}
                                  onChangeText={text =>
                                    updateMedicine(medicine.id, 'unit', text)
                                  }
                                  selectTextOnFocus
                                />
                              </View>
                              <View
                                style={[styles.flex1, {marginHorizontal: 8}]}>
                                <Text style={styles.rowLabel}>Qty</Text>
                                <View style={styles.staticInput}>
                                  <Text>{medicine.qty}</Text>
                                </View>
                              </View>
                              <View style={styles.flex1}>
                                <Text style={styles.rowLabel}>Days</Text>
                                <TextInput
                                  ref={el =>
                                    (inputRefs.current[`${medicine.id}_days`] =
                                      el)
                                  }
                                  style={styles.commonInput}
                                  value={medicine.days}
                                  onChangeText={text =>
                                    updateMedicine(medicine.id, 'days', text)
                                  }
                                  keyboardType="numeric"
                                  selectTextOnFocus
                                />
                              </View>
                            </View>

                            {/* Row 3: Timing & Mode */}
                            <View style={styles.medicineRow}>
                              <View style={[styles.flex1, {marginRight: 8}]}>
                                {/* <Text style={styles.rowLabel}>Timing</Text> */}
                                <FloatingDropdownApp
                                  data={[
                                    {id: 'Before Meal', name: 'Before Meal'},
                                    {id: 'After Meal', name: 'After Meal'},
                                    {
                                      id: 'Empty Stomach',
                                      name: 'Empty Stomach',
                                    },
                                  ]}
                                  selectedValue={medicine.timing}
                                  onValueChange={value =>
                                    updateMedicine(medicine.id, 'timing', value)
                                  }
                                  placeholder="Timing"
                                  style={{height: 40}}
                                  marginTop={scale(10)}
                                />
                              </View>
                              <View style={styles.flex1}>
                                {/* <Text style={styles.rowLabel}>Mode</Text> */}
                                <FloatingDropdownApp
                                  data={[
                                    {id: 'Oral', name: 'Oral'},
                                    {id: 'Injection', name: 'Injection'},
                                    {id: 'External', name: 'External'},
                                  ]}
                                  selectedValue={medicine.mode}
                                  onValueChange={value =>
                                    updateMedicine(medicine.id, 'mode', value)
                                  }
                                  placeholder="Mode"
                                  style={{height: 40}}
                                  marginTop={scale(10)}
                                />
                              </View>
                            </View>

                            {/* Row 4: Anupan/Instructions */}
                            <View style={styles.medicineRow}>
                              <View style={styles.flex1}>
                                {/* <Text style={styles.rowLabel}>
                                  Anupan / Instructions
                                </Text> */}
                                <Autocomplete
                                  placeholder="Anupan / Instructions"
                                  value={medicine.anupan}
                                  onSelectItem={item =>
                                    updateMedicine(
                                      medicine.id,
                                      'anupan',
                                      item.name,
                                    )
                                  }
                                  onChangeText={text =>
                                    updateMedicine(medicine.id, 'anupan', text)
                                  }
                                  // endpoint="/setting/anupan"
                                  allowFreeText={true}
                                  zIndex={1000}
                                  marginTop={scale(10)}
                                />
                              </View>
                            </View>
                          </View>
                        ))}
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

      <Modal
        visible={titleEditModal.visible}
        transparent={true}
        animationType="fade"
        onRequestClose={closeTitleEditModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Title</Text>

            <TextInput
              style={styles.modalInput}
              value={titleEditModal.tempTitle}
              onChangeText={text =>
                setTitleEditModal(prev => ({...prev, tempTitle: text}))
              }
              placeholder="Enter title"
              multiline={true}
              numberOfLines={3}
              textAlignVertical="top"
              autoFocus={true}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={closeTitleEditModal}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.submitButton]}
                onPress={submitTitleChange}>
                <Text style={styles.submitButtonText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* New Medicine Modal */}
      <Modal
        visible={newMedicineModal.visible}
        transparent={true}
        animationType="fade"
        onRequestClose={() =>
          setNewMedicineModal({
            visible: false,
            name: '',
            medicine_type_id: '',
            company_id: null,
          })
        }>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{flex: 1}}>
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, {maxHeight: '80%'}]}>
              <Text style={styles.modalTitle}>Add New Medicine</Text>

              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}>
                <View style={{marginTop: scale(16), paddingBottom: scale(200)}}>
                  <FloatingInputApp
                    placeholder="Medicine Name"
                    value={newMedicineModal.name}
                    onChangeText={text =>
                      setNewMedicineModal(prev => ({...prev, name: text}))
                    }
                    marginTop={scale(0)}
                  />

                  <FloatingDropdownApp
                    placeholder="Select Medicine Type"
                    data={medicineTypes}
                    selectedValue={newMedicineModal.medicine_type_id}
                    onValueChange={value =>
                      setNewMedicineModal(prev => ({
                        ...prev,
                        medicine_type_id: value,
                      }))
                    }
                    marginTop={scale(16)}
                  />

                  <View style={{marginTop: scale(16)}}>
                    <Autocomplete
                      placeholder="Company"
                      value=""
                      onSelectItem={item => {
                        setNewMedicineModal(prev => ({
                          ...prev,
                          company_id: item.id || item.name || item,
                        }));
                      }}
                      endpoint="/setting/company"
                      allowFreeText={true}
                      minLength={1}
                      zIndex={10000}
                    />
                  </View>
                </View>
              </ScrollView>

              <View style={[styles.modalButtons, {marginTop: scale(24)}]}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() =>
                    setNewMedicineModal({
                      visible: false,
                      name: '',
                      medicine_type_id: '',
                      company_id: null,
                    })
                  }>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalButton, styles.submitButton]}
                  onPress={handleSaveNewMedicine}
                  disabled={savingMedicine}>
                  {savingMedicine ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={styles.submitButtonText}>Save</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: scale(15),
  },
  card: {
    ...Theme.defaultcard,
    marginBottom: scale(16),
  },
  selectFilesContainer: {
    borderWidth: 2,
    borderColor: '#0a7d3e',
    borderStyle: 'dashed',
    borderRadius: scale(8),
    padding: scale(30),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fffe',
  },
  selectFilesText: {
    color: '#0a7d3e',
    marginTop: scale(8),
    fontSize: scale.font(16),
    fontWeight: '600',
  },
  selectFilesSubText: {
    color: '#666',
    marginTop: scale(4),
    fontSize: scale.font(12),
  },
  selectedFilesSection: {
    marginTop: scale(16),
  },
  selectedFilesTitle: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(8),
  },
  selectedFileContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    marginBottom: 10,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    position: 'relative',
    gap: 12,
  },

  selectedImage: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
  },

  documentIcon: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewText: {
    fontSize: 9,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  fileRight: {
    flex: 1,
  },
  titleInput: {
    // FloatingInputApp wrapper—keeps it compact
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fileInfo: {
    flex: 1,
    marginLeft: scale(12),
  },
  fileName: {
    flex: 1,
    fontSize: 13,
    color: '#374151',
  },

  badgeRow: {
    flexDirection: 'row',
    gap: 6,
  },
  fileSize: {
    fontSize: scale.font(12),
    color: '#666',
    marginTop: scale(2),
  },
  badgeExisting: {
    fontSize: scale.font(10),
    color: '#0a7d3e',
    backgroundColor: '#e8f5ee',
    paddingHorizontal: scale(6),
    paddingVertical: scale(2),
    borderRadius: scale(4),
    alignSelf: 'flex-start',
    marginTop: scale(4),
  },
  badgeNew: {
    fontSize: scale.font(10),
    color: '#ff6b35',
    backgroundColor: '#fff4f0',
    paddingHorizontal: scale(6),
    paddingVertical: scale(2),
    borderRadius: scale(4),
    alignSelf: 'flex-start',
    marginTop: scale(4),
  },
  removeBtn: {
    padding: scale(8),
    backgroundColor: '#fff',
    borderRadius: scale(20),
    borderWidth: 1,
    borderColor: '#ff4444',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: scale(8),
  },
  saveButton: {
    marginTop: scale(24),
    marginBottom: scale(24),
    backgroundColor: '#0a7d3e',
  },
  titleClickable: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
    marginBottom: 8,
  },
  titleText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  editIcon: {
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: Colors.LogoColorLightShade,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
    minHeight: 80,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  submitButton: {
    backgroundColor: Colors.LogoColor,
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '500',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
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
  // Symptoms Styles
  symptomSearchContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: scale(16),
    gap: scale(8),
    zIndex: 9999,
  },
  symptomSearchWrapper: {
    flex: 1,
    zIndex: 9999,
  },
  addButton: {
    backgroundColor: Colors.LogoColor,
    width: scale(48),
    height: scale(48),
    borderRadius: scale(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  symptomCard: {
    backgroundColor: '#ffffffff',
    borderRadius: scale(10),
    padding: scale(12), // Reduced from 16
    marginBottom: scale(10), // Reduced from 12
    borderWidth: 1,
    borderColor: '#e0e0e0',
    overflow: 'hidden',
    position: 'relative',
  },
  symptomHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(8),
  },
  deleteSymptomButton: {
    position: 'absolute',
    top: scale(-10),
    right: scale(0),
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
    backgroundColor: '#e53935',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    elevation: 3,
  },
  symptomField: {
    marginBottom: scale(8),
  },
  symptomLabel: {
    fontSize: scale.font(12),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(4),
    width: scale(100),
  },
  durationRow: {
    flexDirection: 'row',
    gap: scale(6),
    // marginBottom: scale(12),
    alignItems: 'center',
  },
  durationInput: {
    width: scale(60),
  },
  durationTextInput: {
    borderWidth: 1,
    borderColor: '#969696ff',
    borderRadius: scale(6),
    paddingVertical: scale(4),
    paddingHorizontal: scale(6),
    fontSize: scale.font(13),
    color: '#333',
    backgroundColor: '#fff',
    textAlign: 'center',
    height: scale(32),
  },
  durationUnitGroup: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'nowrap',
  },
  radioButtonStyle: {
    flex: 1,
    minWidth: 0,
    paddingVertical: scale(4),
    paddingHorizontal: scale(4),
    marginHorizontal: scale(1),
    borderRadius: scale(6),
  },
  // Medicine Styles
  medicineCard: {
    backgroundColor: '#fff',
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: '#e0e0e0',
    padding: scale(12),
    marginBottom: scale(12),
  },
  medicineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: scale(12),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: scale(8),
  },
  medicineHeaderLeft: {
    flex: 1,
    marginRight: scale(8),
  },
  companyAutocomplete: {
    marginTop: scale(8),
  },
  medicineName: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: '#333',
  },
  deleteMedicineButton: {
    padding: scale(4),
  },
  medicineRow: {
    flexDirection: 'row',
    marginBottom: scale(12),
    alignItems: 'flex-end',
  },
  doseContainer: {
    flex: 1,
  },
  doseInputs: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: scale(6),
    overflow: 'hidden',
  },
  doseBlock: {
    flex: 1,
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#ccc',
    paddingVertical: scale(4),
  },
  doseLabel: {
    fontSize: scale.font(10),
    color: '#666',
    marginBottom: scale(2),
  },
  doseInput: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: '#333',
    padding: 0,
    textAlign: 'center',
    width: '100%',
  },
  flex1: {
    flex: 1,
  },
  rowLabel: {
    fontSize: scale.font(12),
    color: '#666',
    marginBottom: scale(4),
  },
  commonInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: scale(6),
    paddingVertical: scale(8),
    paddingHorizontal: scale(8),
    fontSize: scale.font(14),
    color: '#333',
    textAlign: 'center',
    backgroundColor: '#fff',
  },
  staticInput: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: scale(6),
    paddingVertical: scale(8),
    paddingHorizontal: scale(8),
    backgroundColor: '#f9f9f9',
    alignItems: 'center',
    height: scale(38),
  },
});
