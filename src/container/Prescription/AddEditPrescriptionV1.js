'use client';

import React, {useState, useEffect, useLayoutEffect} from 'react';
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
import {updateDateByDays} from '@utils/formikHelpers';
import Routes from '@configs/Routes';
import {createVisit, getVisitById, updateVisit} from '@services/patientVisit';
import {useLoading} from '@context/LoadingContext';
import {convertDateFormat, currentDate, toStr} from '@utils/helper';
import {BaseURL} from '@configs/index';
import {smartNavigate} from '@configs/NavigationService';

// Example package data for demo (replace with your API!)
const EXAMPLE_PACKAGES = [
  {
    id: 1,
    name: 'Diabetes Care',
    validity: '30',
    amount: '1500',
    share_with_others: true,
    therapies: [
      {id: 1, name: 'Jalneti'},
      {id: 2, name: 'Nasyam'},
    ],
    sittings: '3',
  },
  {
    id: 2,
    name: 'Stress Relief',
    validity: '21',
    amount: '2000',
    share_with_others: false,
    therapies: [
      {id: 3, name: 'Shirodhara'},
      {id: 4, name: 'Abhyanga'},
    ],
    sittings: '4',
  },
];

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
  console.log('AddEditPrescription params:', {
    case_id,
    visit_id,
    prescriptionData: prescriptionData ? 'exists' : 'null',
    isEdit,
  });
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

  const [titleEditModal, setTitleEditModal] = useState({
    visible: false,
    fileId: null,
    tempTitle: '',
  });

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

  // Load prescription data when screen is focused (for edit mode)
  useFocusEffect(
    React.useCallback(() => {
      if (visit_id && isEdit) {
        console.log(
          'Screen focused - loading prescription for visit_id:',
          visit_id,
        );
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
            return {
              id: file.id,
              uri: `${BaseURL}${data.data.image_path}/${file.file_name}`,
              title: file.title || stripExt(file.file_name),
              name: file.file_name,
              type: file.file_type || 'application/octet-stream',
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
                  console.log(
                    `Processing voice note for slot ${slotIndex}:`,
                    voiceNote,
                  );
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

      // Add new files to FormData
      const newFiles = selectedFiles.filter(file => file.isNew);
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
        )}{' '}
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
      <ScrollView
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
            return (
              <>
                {/* File Selection Section */}
                <FileSelectionSection />

                {/* Diagnosis Section */}
                <Layout style={[styles.card, {overflow: 'hidden'}]}>
                  <Text size={20} lineHeight={24} bold marginBottom={16}>
                    Diagnosis Information
                  </Text>

                  <Autocomplete
                    placeholder="Ayurved Diagnosis"
                    value={values.ayurved_diagnosis_name}
                    onSelectItem={item => {
                      setTimeout(() => {
                        setFieldValue('ayurved_diagnosis_name', item.name);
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
                      touched.modern_system_name && errors.modern_system_name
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
                  <Text size={20} lineHeight={24} bold marginBottom={16}>
                    Visit Information
                  </Text>

                  <FloatingDatePickerApp
                    value={values.date}
                    onChangeDate={newDate => setFieldValue('date', newDate)}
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
                    errorMessage={touched.no_of_days && errors.no_of_days}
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
                      touched.next_followup_date && errors.next_followup_date
                    }
                    marginTop={16}
                    style={{marginBottom: scale(16)}}
                  />
                </Layout>

                {/* Policy & Therapy Section */}
                <Layout style={styles.card}>
                  <Text size={20} lineHeight={24} bold marginBottom={16}>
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
                          touched.policy_remarks && errors.policy_remarks
                        }
                        marginTop={16}
                      />
                      <View style={styles.toggleRow}>
                        <Text bold size={15} lineHeight={scale.font(20)}>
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
                    packageList={EXAMPLE_PACKAGES}
                  />
                </Layout>

                {/* Save Button */}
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
});
