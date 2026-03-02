'use client';

import {useState, useEffect, useMemo} from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {getFileType, getFileIcon, openDocument} from '@utils/fileViewerHelper';
import Container from '@components/Layout/Container';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import {AlertSuccess, AlertError} from '@configs/alert';
import Routes from '@configs/Routes';
import {getVisitById, deleteVisit} from '@services/patientVisit';
import {getHistoryFormGroups} from '@services/historyFormMaster';
import {useLoading} from '@context/LoadingContext';
import {BaseURL} from '@configs/index';
import ModalDeleteConfirm from '@components/ModalDeleteConfirm';

const {width: SCREEN_WIDTH} = Dimensions.get('window');

function formatHistoryAnswerDisplay(answer, question) {
  if (!answer || !question) return '';
  const opts = question.options || [];
  const getLabel = id => opts.find(o => o.id === id)?.label ?? '';
  switch (answer.type) {
    case 'TEXT':
      return answer.value_text ?? '';
    case 'RADIO':
      return getLabel(answer.option_id);
    case 'CHECKBOX':
      return (
        (answer.option_ids || []).map(getLabel).filter(Boolean).join(', ') || ''
      );
    case 'CHECKBOX_WITH_DETAIL':
    case 'RADIO_WITH_DETAIL':
      return (
        (answer.selections || [])
          .map(s => {
            const label = getLabel(s.option_id);
            return s.detail_text ? `${label}: ${s.detail_text}` : label;
          })
          .filter(Boolean)
          .join('; ') || ''
      );
    default:
      return '';
  }
}

export default function ViewPrescription({navigation, route}) {
  const {visit_id, case_id} = route?.params || {};
  const {setLoading} = useLoading();
  const [prescription, setPrescription] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [allVisits, setAllVisits] = useState([]);
  const [currentVisitIndex, setCurrentVisitIndex] = useState(-1);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [docLoading, setDocLoading] = useState(false);
  const [historyFormGroups, setHistoryFormGroups] = useState([]);

  useEffect(() => {
    if (visit_id) {
      fetchPrescription();
    }
  }, [visit_id]);

  // When prescription has history form answers, fetch groups for labels
  useEffect(() => {
    let mounted = true;
    const raw =
      prescription?.history_form_answers ?? prescription?.historyFormAnswers;
    const hasAny =
      (raw &&
        typeof raw === 'object' &&
        !Array.isArray(raw) &&
        Object.keys(raw).length > 0) ||
      (Array.isArray(raw) && raw.length > 0);
    if (!hasAny || !prescription) {
      setHistoryFormGroups([]);
      return () => {};
    }
    const load = async () => {
      try {
        const res = await getHistoryFormGroups({enabled_only: 1});
        if (mounted && res?.status === 200 && Array.isArray(res.data?.data)) {
          setHistoryFormGroups(res.data.data);
        }
      } catch (e) {
        console.error('ViewPrescription history form groups:', e);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [
    prescription?.id,
    prescription?.history_form_answers,
    prescription?.historyFormAnswers,
  ]);

  const fetchPrescription = async () => {
    try {
      setLoading(true);
      const response = await getVisitById(visit_id);
      // console.log('Full response:', response.data);
      if (response.data.status === 200) {
        const data = response.data.data.data || response.data.data;
        const all_visits = response.data.data.all_visits || [];
        // console.log('Prescription data:', data);
        // console.log('All visits:', all_visits);
        setPrescription({
          ...data,
          image_path: response.data.data.image_path,
        });
        setAllVisits(all_visits);
        // Find the current visit index
        const currentIndex = all_visits.findIndex(v => v.id === visit_id);
        setCurrentVisitIndex(currentIndex >= 0 ? currentIndex : 0);
        // console.log('Current visit index:', currentIndex);
      }
    } catch (error) {
      console.error('Error fetching prescription:', error);
      AlertError('Error', 'Failed to load prescription');
    } finally {
      setLoading(false);
    }
  };

  // Normalize history_form_answers to nested { [groupId]: { [questionId]: answer } }
  const historyAnswers = useMemo(() => {
    const raw =
      prescription?.history_form_answers ?? prescription?.historyFormAnswers;
    if (!raw) return {};
    if (typeof raw === 'object' && !Array.isArray(raw)) return raw;
    if (!Array.isArray(raw)) return {};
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
    return nested;
  }, [prescription?.history_form_answers, prescription?.historyFormAnswers]);

  const hasHistoryAnswers =
    Object.keys(historyAnswers).length > 0 &&
    Object.values(historyAnswers).some(
      qMap => Object.keys(qMap || {}).length > 0,
    );

  const handleEdit = () => {
    navigation.navigate(Routes.addEditPrescription, {
      case_id,
      visit_id,
      prescriptionData: prescription,
      isEdit: true,
    });
  };

  const handleCopy = () => {
    navigation.navigate(Routes.addEditPrescription, {
      case_id,
      visit_id,
      prescriptionData: prescription,
      isEdit: false,
    });
  };

  const confirmDelete = () => {
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    try {
      setLoading(true);
      await deleteVisit(visit_id);
      AlertSuccess('Success', 'Prescription deleted successfully');

      // Navigate to next or previous prescription if available, otherwise go back
      if (currentVisitIndex < allVisits.length - 1) {
        // Has next visit - navigate to next
        const nextVisit = allVisits[currentVisitIndex + 1];
        navigation.replace(Routes.ViewPrescription, {
          visit_id: nextVisit.id,
          case_id,
        });
      } else if (currentVisitIndex > 0) {
        // Has previous visit - navigate to previous
        const prevVisit = allVisits[currentVisitIndex - 1];
        navigation.replace(Routes.ViewPrescription, {
          visit_id: prevVisit.id,
          case_id,
        });
      } else {
        // No other visits - go back
        navigation.goBack();
      }
    } catch (error) {
      AlertError('Error', 'Failed to delete prescription');
    } finally {
      setLoading(false);
      setShowDeleteModal(false);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
  };

  const handlePrevious = () => {
    if (currentVisitIndex > 0 && allVisits.length > 0) {
      const prevVisit = allVisits[currentVisitIndex - 1];
      console.log('Navigating to previous visit:', prevVisit.id);
      navigation.replace(Routes.ViewPrescription, {
        visit_id: prevVisit.id,
        case_id,
      });
    }
  };

  const handleNext = () => {
    if (currentVisitIndex >= 0 && currentVisitIndex < allVisits.length - 1) {
      const nextVisit = allVisits[currentVisitIndex + 1];
      console.log('Navigating to next visit:', nextVisit.id);
      navigation.replace(Routes.ViewPrescription, {
        visit_id: nextVisit.id,
        case_id,
      });
    }
  };

  const formatTime = time => {
    if (!time) return '-';
    const [hStr = '', m = '00'] = time.split(':');
    const hNum = parseInt(hStr, 10);
    if (Number.isNaN(hNum)) return time;
    const hour12 = hNum % 12 || 12;
    const suffix = hNum >= 12 ? 'PM' : 'AM';
    return `${hour12}${m !== '00' ? `:${m}` : ''} ${suffix}`;
  };

  if (!prescription) {
    return;
  }

  const images = prescription.prescription_files || [];
  const hasImages = images.length > 0;
  const imagePath = prescription.image_path || 'uploads/patient';

  return (
    <Container style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Files Section (Images & Documents) */}
        {hasImages && (
          <View style={styles.imageSection}>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={event => {
                const index = Math.round(
                  event.nativeEvent.contentOffset.x / SCREEN_WIDTH,
                );
                setCurrentImageIndex(index);
              }}>
              {images.map((file, index) => {
                const fullUrl = `${BaseURL}${imagePath}/${file.file_name}`;
                const fileType = getFileType(file.file_name, file.mime_type);
                const icon = getFileIcon(fileType);

                return (
                  <TouchableOpacity
                    key={index}
                    style={styles.imageContainer}
                    onPress={() =>
                      openDocument(
                        {
                          uri: fullUrl,
                          name: file.file_name,
                          isExisting: true,
                        },
                        setDocLoading,
                      )
                    }
                    disabled={docLoading}
                    activeOpacity={0.8}>
                    {fileType === 'image' ? (
                      <Image
                        source={{uri: fullUrl}}
                        style={styles.image}
                        resizeMode="contain"
                      />
                    ) : (
                      <View style={styles.documentPreview}>
                        <MaterialCommunityIcons
                          name={icon.name}
                          size={scale(80)}
                          color={icon.color}
                        />
                        <Text style={styles.documentFileName}>
                          {file.file_name}
                        </Text>
                      </View>
                    )}
                    {file.title && (
                      <View style={styles.imageTitleOverlay}>
                        <Text style={styles.imageTitleText}>{file.title}</Text>
                      </View>
                    )}
                    {docLoading && (
                      <View style={styles.loadingOverlay}>
                        <ActivityIndicator size="large" color="#fff" />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* File Counter */}
            {images.length > 1 && (
              <View style={styles.imageCounter}>
                <Text style={styles.imageCounterText}>
                  {currentImageIndex + 1} / {images.length}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Prescription Details */}
        <View style={styles.detailsSection}>
          {/* Header Info */}
          <View style={styles.headerCard}>
            <View style={styles.row}>
              <Text style={styles.label}>Visit Date:</Text>
              <Text style={styles.value}>
                {prescription.date || prescription.visit_date || 'N/A'}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Patient:</Text>
              <Text style={styles.value}>
                {prescription.patient.full_name || 'N/A'}
              </Text>
            </View>
            {prescription.patient.mobile && (
              <View style={styles.row}>
                <Text style={styles.label}>Mobile:</Text>
                <Text style={styles.value}>
                  {prescription.patient.mobile_no}
                </Text>
              </View>
            )}
          </View>

          {/* Chief Complaints */}
          {prescription.chief_complaint && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Feather name="activity" size={18} color={Colors.LogoColor} />
                <Text style={styles.cardTitle}>Chief Complaints</Text>
              </View>
              <Text style={styles.cardContent}>
                {prescription.chief_complaint}
              </Text>
            </View>
          )}

          {/* Symptoms */}
          {prescription.symptoms && prescription.symptoms.length > 0 && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <MaterialCommunityIcons
                  name="stethoscope"
                  size={18}
                  color={Colors.LogoColor}
                />
                <Text style={styles.cardTitle}>Symptoms</Text>
              </View>
              {prescription.symptoms.map((symptom, index) => (
                <View key={index} style={styles.symptomItem}>
                  <View style={styles.symptomMainRow}>
                    <View style={styles.symptomNameSection}>
                      <Text style={styles.symptomName}>
                        {symptom.symptom_name || 'N/A'}
                      </Text>
                    </View>
                    <View style={styles.symptomMetaSection}>
                      {symptom.intensity && (
                        <Text style={styles.symptomMeta} numberOfLines={1}>
                          {symptom.intensity}
                        </Text>
                      )}
                      {symptom.duration && (
                        <Text style={styles.symptomMeta} numberOfLines={1}>
                          {symptom.duration} {symptom.duration_unit || 'Days'}
                        </Text>
                      )}
                    </View>
                  </View>
                  {symptom.icd_code && (
                    <Text style={styles.symptomDetail}>
                      ICD Code: {symptom.icd_code}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* Diagnosis */}
          {(prescription.ayurved_diagnosis_name ||
            prescription.modern_diagnosis_name) && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Feather name="clipboard" size={18} color={Colors.LogoColor} />
                <Text style={styles.cardTitle}>Diagnosis</Text>
              </View>
              {prescription.ayurved_diagnosis_name && (
                <Text style={styles.cardContent}>
                  Ayurved: {prescription.ayurved_diagnosis_name}
                </Text>
              )}
              {prescription.modern_diagnosis_name && (
                <Text style={styles.cardContent}>
                  Modern: {prescription.modern_diagnosis_name}
                </Text>
              )}
            </View>
          )}

          {/* History (form answers) - same card style as Symptoms / Medicines */}
          {hasHistoryAnswers && historyFormGroups.length > 0 && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Feather name="file-text" size={18} color={Colors.LogoColor} />
                <Text style={styles.cardTitle}>History</Text>
              </View>
              {historyFormGroups
                .filter(
                  g =>
                    historyAnswers[g.id] &&
                    Object.keys(historyAnswers[g.id]).length > 0,
                )
                .map(group => (
                  <View key={group.id} style={styles.historyGroup}>
                    <Text style={styles.historyGroupTitle}>{group.title}</Text>
                    {(group.questions || []).map(q => {
                      const answer = historyAnswers[group.id]?.[q.id] ?? null;
                      if (!answer) return null;
                      const display = formatHistoryAnswerDisplay(answer, q);
                      if (display === '' && !answer.notes) return null;
                      return (
                        <View key={q.id} style={styles.historyItem}>
                          <View style={styles.historyItemRow}>
                            <Text
                              style={styles.historyItemLabel}
                              numberOfLines={2}>
                              {q.question}
                            </Text>
                            {display ? (
                              <Text
                                style={styles.historyItemValue}
                                numberOfLines={2}>
                                {display}
                              </Text>
                            ) : null}
                          </View>
                          {answer.notes ? (
                            <Text style={styles.historyItemNotes}>
                              Notes: {answer.notes}
                            </Text>
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                ))}
            </View>
          )}

          {/* Medicines */}
          {prescription.medicines && prescription.medicines.length > 0 && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Feather name="package" size={18} color={Colors.LogoColor} />
                <Text style={styles.cardTitle}>Medicines</Text>
              </View>
              {prescription.medicines.map((med, index) => {
                const compositionItems = med.compositions || [];
                const isComposition =
                  (med.is_composition === 1 ||
                    med.is_composition === true ||
                    med.is_composition === '1') &&
                  compositionItems.length > 0;
                const doseSlots = [
                  {
                    key: 'morning',
                    label: 'Morning',
                    dose: med.morning_dosage,
                    time: med.morning_time,
                    timing: med.morning_timing,
                    anupan: med.morning_anupan,
                  },
                  {
                    key: 'noon',
                    label: 'Noon',
                    dose: med.afternoon_dosage,
                    time: med.afternoon_time,
                    timing: med.afternoon_timing,
                    anupan: med.afternoon_anupan,
                  },
                  {
                    key: 'evening',
                    label: 'Evening',
                    dose: med.evening_dosage,
                    time: med.evening_time,
                    timing: med.evening_timing,
                    anupan: med.evening_anupan,
                  },
                  {
                    key: 'night',
                    label: 'Night',
                    dose: med.night_dosage,
                    time: med.night_time,
                    timing: med.night_timing,
                    anupan: med.night_anupan,
                  },
                ].filter(slot => slot.dose > 0);

                return (
                  <View key={index} style={styles.medicineItem}>
                    {med.is_composition ? (
                      <>
                        <View style={styles.medicineNameRow}>
                          <Text style={styles.medicineName}>
                            {med.composition_name || 'Composition'}
                          </Text>
                        </View>
                      </>
                    ) : (
                      <>
                        <View style={styles.medicineNameRow}>
                          <Text style={styles.medicineName}>
                            {med.medicine_name || 'N/A'}
                          </Text>
                        </View>

                        {med.company_name && (
                          <Text style={styles.medicineCompany}>
                            Company: {med.company_name}
                          </Text>
                        )}

                        <Text style={styles.medicineCompany}>
                          Type : {med.medicine_type_name}
                        </Text>
                        <Text style={styles.medicineCompany}>
                          Packing : {med.package_type_name}
                        </Text>
                      </>
                    )}

                    {isComposition && (
                      <View style={styles.compositionCard}>
                        {/* <View style={styles.compositionHeaderRow}>
                          <Text style={styles.compositionTitle}></Text>
                          <Text style={styles.compositionCount}>
                            {compositionItems.length} items
                          </Text>
                        </View> */}
                        {compositionItems.map((comp, compIndex) => (
                          <View
                            key={`${med.id || index}-${compIndex}`}
                            style={styles.compositionItemRow}>
                            <View style={styles.compositionItemTop}>
                              <Text style={styles.compositionItemName}>
                                {comp.name || comp.medicine_name || 'N/A'}
                              </Text>
                              {comp.ratio ? (
                                <Text style={styles.compositionItemRatio}>
                                  {comp.ratio}%
                                </Text>
                              ) : null}
                            </View>
                            <View style={styles.compositionBadgesRow}>
                              {(comp.medicine_type_name ||
                                comp.medicine_type_id) && (
                                <Text style={styles.compositionBadge}>
                                  Type:{' '}
                                  {comp.medicine_type_name ||
                                    comp.medicine_type_id}
                                </Text>
                              )}
                              {comp.company_name && (
                                <Text style={styles.compositionBadge}>
                                  {comp.company_name}
                                </Text>
                              )}
                            </View>
                            <View style={styles.compositionMetaRow}>
                              {(comp.quantity || comp.unit) && (
                                <Text style={styles.compositionMeta}>
                                  Qty: {comp.quantity || '-'} {comp.unit || ''}
                                </Text>
                              )}
                              {comp.package_type && (
                                <Text style={styles.compositionMeta}>
                                  Pack: {comp.package_type_name}
                                </Text>
                              )}
                            </View>
                          </View>
                        ))}
                      </View>
                    )}

                    <View style={styles.medicineDetailsGrid}>
                      {/* Dose / Time / Timing - Enhanced Table Layout */}
                      {doseSlots.length > 0 ? (
                        <View style={styles.doseTableContainer}>
                          <View style={styles.doseTableHeader}>
                            <Text
                              style={[
                                styles.doseTableCell,
                                styles.doseTableHeaderCell,
                                {flex: 1.2},
                              ]}>
                              Time
                            </Text>
                            <Text
                              style={[
                                styles.doseTableCell,
                                styles.doseTableHeaderCell,
                                {flex: 1},
                              ]}>
                              Dose
                            </Text>
                            <Text
                              style={[
                                styles.doseTableCell,
                                styles.doseTableHeaderCell,
                                {flex: 1.3},
                              ]}>
                              Timing
                            </Text>
                          </View>
                          {doseSlots.map((slot, idx) => (
                            <View key={slot.key}>
                              <View
                                style={[
                                  styles.doseTableRow,
                                  idx % 2 === 0 && styles.doseTableRowAlt,
                                ]}>
                                <Text
                                  style={[styles.doseTableCell, {flex: 1.2}]}>
                                  <Text style={styles.doseTimeLabel}>
                                    {slot.label}
                                  </Text>
                                  {'\n'}
                                  <Text style={styles.doseTimeValue}>
                                    {formatTime(slot.time)}
                                  </Text>
                                </Text>
                                <Text style={[styles.doseTableCell, {flex: 1}]}>
                                  <Text style={styles.doseDoseValue}>
                                    {slot.dose || '0'}
                                  </Text>
                                </Text>
                                <Text
                                  style={[styles.doseTableCell, {flex: 1.3}]}>
                                  <Text style={styles.doseTimingValue}>
                                    {slot.timing || 'Before Meal'}
                                  </Text>
                                </Text>
                              </View>
                              {slot.anupan ? (
                                <View style={styles.doseTableAnupanRow}>
                                  <Text style={styles.doseTableAnupanLabel}>
                                    Anupan
                                  </Text>
                                  <Text style={styles.doseTableAnupanValue}>
                                    {slot.anupan}
                                  </Text>
                                </View>
                              ) : null}
                            </View>
                          ))}
                        </View>
                      ) : (
                        <View style={styles.medicineDetailRow}>
                          <Text style={styles.medicineDetailLabel}>Dose:</Text>
                          <Text style={styles.medicineDetailValue}>-</Text>
                        </View>
                      )}
                      {/* Days, Qty, Unit */}
                      <View style={styles.medicineDetailRow}>
                        <Text style={styles.medicineDetailLabel}>Days:</Text>
                        <Text style={styles.medicineDetailValue}>
                          {med.days || 'N/A'}
                        </Text>
                      </View>
                      <View style={styles.medicineDetailRow}>
                        <Text style={styles.medicineDetailLabel}>
                          Quantity:
                        </Text>
                        <Text style={styles.medicineDetailValue}>
                          {med.qty || '0'} {med.unit || 'Nos'}
                        </Text>
                      </View>
                      {/* Mode */}
                      {med.mode && (
                        <View style={styles.medicineDetailRow}>
                          <Text style={styles.medicineDetailLabel}>Mode:</Text>
                          <Text style={styles.medicineDetailValue}>
                            {med.mode}
                          </Text>
                        </View>
                      )}
                      {/* Slot-wise Anupan */}

                      {/* <View style={styles.medicineDetailRow}>
                        <Text style={styles.medicineDetailLabel}>Anupan:</Text>
                        <Text style={styles.medicineDetailValue}>
                          {med.anupan}
                        </Text>
                      </View> */}

                      {/* Instructions */}
                      {med.instructions && (
                        <View style={styles.medicineDetailRow}>
                          <Text style={styles.medicineDetailLabel}>
                            Instructions:
                          </Text>
                          <Text style={styles.medicineDetailValue}>
                            {med.instructions}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {/* Old medicines section - for backward compatibility */}
          {prescription.advice_medicines &&
            prescription.advice_medicines.length > 0 &&
            (!prescription.medicines ||
              prescription.medicines.length === 0) && (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Feather name="package" size={18} color={Colors.LogoColor} />
                  <Text style={styles.cardTitle}>Medicines</Text>
                </View>
                {prescription.advice_medicines.map((med, index) => (
                  <View key={index} style={styles.medicineItem}>
                    <Text style={styles.medicineName}>
                      {med.medicine?.name || med.medicine_name || 'N/A'}
                    </Text>
                    {med.dosage && (
                      <Text style={styles.medicineDetail}>
                        Dosage: {med.dosage}
                      </Text>
                    )}
                    {med.frequency && (
                      <Text style={styles.medicineDetail}>
                        Frequency: {med.frequency}
                      </Text>
                    )}
                    {med.duration && (
                      <Text style={styles.medicineDetail}>
                        Duration: {med.duration}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            )}

          {/* Therapies */}
          {prescription.advice_therapies &&
            prescription.advice_therapies.length > 0 && (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Feather name="activity" size={18} color={Colors.LogoColor} />
                  <Text style={styles.cardTitle}>Therapies</Text>
                </View>
                {prescription.advice_therapies.map(
                  (therapyGroup, groupIndex) => (
                    <View key={groupIndex}>
                      {therapyGroup.group &&
                        therapyGroup.group.map((slot, slotIndex) => (
                          <View
                            key={`${groupIndex}-${slotIndex}`}
                            style={styles.therapyItem}>
                            {slot.item && Array.isArray(slot.item) ? (
                              slot.item.map((therapy, tIndex) => (
                                <Text key={tIndex} style={styles.therapyName}>
                                  {therapy.therapy?.name ||
                                    therapy.name ||
                                    'N/A'}
                                </Text>
                              ))
                            ) : slot.item ? (
                              <Text style={styles.therapyName}>
                                {slot.item.therapy?.name ||
                                  slot.item.name ||
                                  'N/A'}
                              </Text>
                            ) : null}
                            {slot.sitting && (
                              <Text style={styles.therapyDetail}>
                                Sittings: {slot.sitting}
                              </Text>
                            )}
                            {slot.remarks && (
                              <Text style={styles.therapyDetail}>
                                Remarks: {slot.remarks}
                              </Text>
                            )}
                          </View>
                        ))}
                    </View>
                  ),
                )}
              </View>
            )}

          {/* Follow-up Date */}
          {prescription.next_followup_date && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Feather name="calendar" size={18} color={Colors.LogoColor} />
                <Text style={styles.cardTitle}>Follow-up Date</Text>
              </View>
              <Text style={styles.cardContent}>
                {prescription.next_followup_date}
              </Text>
            </View>
          )}

          {/* Notes */}
          {prescription.notes && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Feather name="file-text" size={18} color={Colors.LogoColor} />
                <Text style={styles.cardTitle}>Notes</Text>
              </View>
              <Text style={styles.cardContent}>{prescription.notes}</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Action Buttons - Fixed at Bottom */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[
            styles.actionButton,
            currentVisitIndex <= 0 && styles.actionButtonDisabled,
          ]}
          onPress={handlePrevious}
          disabled={currentVisitIndex <= 0}>
          <Feather name="chevron-left" size={scale(20)} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={handleEdit}>
          <Feather name="edit" size={scale(20)} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={handleCopy}>
          <Feather name="copy" size={scale(20)} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={confirmDelete}>
          <Feather name="trash-2" size={scale(20)} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            currentVisitIndex >= allVisits.length - 1 &&
              styles.actionButtonDisabled,
          ]}
          onPress={handleNext}
          disabled={currentVisitIndex >= allVisits.length - 1}>
          <Feather name="chevron-right" size={scale(20)} color="#fff" />
        </TouchableOpacity>
      </View>

      <ModalDeleteConfirm
        visible={showDeleteModal}
        onCancel={cancelDelete}
        onConfirm={handleDelete}
        message="Are you sure you want to delete this prescription?"
      />
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  imageSection: {
    position: 'relative',
    backgroundColor: '#fff',
  },
  imageContainer: {
    width: SCREEN_WIDTH,
    minHeight: SCREEN_WIDTH * 1.2,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: undefined,
    aspectRatio: 0.75,
  },
  documentPreview: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: scale(32),
  },
  documentFileName: {
    marginTop: scale(16),
    fontSize: scale.font(14),
    color: '#666',
    textAlign: 'center',
    fontWeight: '600',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageCounter: {
    position: 'absolute',
    top: scale(16),
    right: scale(16),
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
    borderRadius: scale(16),
  },
  imageCounterText: {
    color: '#fff',
    fontSize: scale.font(12),
    fontWeight: '600',
  },
  imageTitleOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: scale(16),
    paddingVertical: scale(12),
  },
  imageTitleText: {
    color: '#fff',
    fontSize: scale.font(14),
    fontWeight: '600',
    textAlign: 'center',
  },
  detailsSection: {
    padding: scale(16),
    paddingBottom: scale(100),
  },
  headerCard: {
    backgroundColor: '#fff',
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: scale(16),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: scale(8),
  },
  label: {
    fontSize: scale.font(14),
    color: '#666',
    fontWeight: '500',
  },
  value: {
    fontSize: scale.font(14),
    color: '#333',
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: scale(12),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(12),
    paddingBottom: scale(8),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  cardTitle: {
    fontSize: scale.font(16),
    fontWeight: '700',
    color: '#333',
    marginLeft: scale(8),
  },
  cardContent: {
    fontSize: scale.font(14),
    color: '#555',
    lineHeight: scale(20),
  },
  historyGroup: {
    marginBottom: scale(16),
  },
  historyGroupTitle: {
    fontSize: scale.font(14),
    fontWeight: '700',
    color: Colors.LogoColorLightShade,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: scale(10),
  },
  historyItem: {
    backgroundColor: Colors.White,
    borderRadius: scale(10),
    padding: scale(14),
    marginBottom: scale(12),
    borderLeftWidth: 4,
    borderLeftColor: Colors.LogoColor,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  historyItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  historyItemLabel: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#1a1a1a',
    lineHeight: scale(20),
    flex: 1,
    marginRight: scale(12),
  },
  historyItemValue: {
    fontSize: scale.font(14),
    color: '#555',
    lineHeight: scale(20),
    flexShrink: 0,
    textAlign: 'right',
  },
  historyItemNotes: {
    fontSize: scale.font(12),
    color: '#888',
    fontStyle: 'italic',
    marginTop: scale(6),
  },
  symptomItem: {
    backgroundColor: Colors.White,
    borderRadius: scale(10),
    padding: scale(14),
    marginBottom: scale(12),
    borderLeftWidth: 4,
    borderLeftColor: Colors.LogoColor,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  symptomMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  symptomNameSection: {
    flex: 1,
    marginRight: scale(8),
  },
  symptomMetaSection: {
    flexDirection: 'row',
    gap: scale(6),
    flexShrink: 0,
  },
  symptomContent: {
    flex: 1,
    marginBottom: scale(8),
  },
  symptomHeader: {
    marginBottom: scale(6),
  },
  symptomNumber: {
    fontSize: scale.font(12),
    fontWeight: '600',
    color: Colors.LogoColorLightShade,
    textTransform: 'uppercase',
  },
  symptomName: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#1a1a1a',
    lineHeight: scale(20),
  },
  symptomMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(12),
  },
  symptomMeta: {
    fontSize: scale.font(11),
    fontWeight: '600',
    color: Colors.LogoColor,
    backgroundColor: Colors.LightGray,
    paddingHorizontal: scale(8),
    paddingVertical: scale(3),
    borderRadius: scale(4),
    overflow: 'hidden',
    minWidth: scale(50),
    textAlign: 'center',
  },
  symptomDetail: {
    fontSize: scale.font(12),
    color: '#888',
    marginTop: scale(4),
    fontStyle: 'italic',
  },
  medicineItem: {
    backgroundColor: Colors.White,
    borderRadius: scale(10),
    padding: scale(14),
    marginBottom: scale(10),
    borderLeftWidth: 4,
    borderLeftColor: Colors.LogoColor,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  medicineNameRow: {
    marginBottom: scale(8),
  },
  medicineName: {
    fontSize: scale.font(16),
    fontWeight: '700',
    color: '#333',
  },
  medicineCompany: {
    fontSize: scale.font(13),
    color: '#666',
    fontStyle: 'italic',
    marginBottom: scale(10),
  },
  medicineDetailsGrid: {
    marginTop: scale(4),
  },
  medicineDetailRow: {
    flexDirection: 'row',
    marginBottom: scale(6),
    alignItems: 'flex-start',
  },
  medicineDetailLabel: {
    fontSize: scale.font(13),
    fontWeight: '600',
    color: '#555',
    width: scale(90),
    flexShrink: 0,
  },
  medicineDetailValue: {
    fontSize: scale.font(13),
    color: '#333',
    flex: 1,
    flexWrap: 'wrap',
  },
  perDoseWrapper: {
    flex: 1,
    minWidth: 0,
  },
  perDoseChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
  },
  perDoseChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scale(8),
    paddingHorizontal: scale(10),
    borderRadius: scale(10),
    backgroundColor: '#f7f8fb',
    borderWidth: 1,
    borderColor: '#e4e7ee',
    minWidth: scale(150),
    flexShrink: 1,
  },
  perDoseChipLabel: {
    fontSize: scale.font(12),
    fontWeight: '700',
    color: '#1f2937',
    marginRight: scale(8),
  },
  perDoseChipValue: {
    fontSize: scale.font(12),
    color: '#334155',
    flexShrink: 1,
  },
  medicineDetail: {
    fontSize: scale.font(13),
    color: '#666',
    marginTop: scale(2),
  },
  compositionCard: {
    borderRadius: scale(10),
    marginBottom: scale(12),
  },
  compositionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(10),
  },
  compositionTitle: {
    fontSize: scale.font(14),
    fontWeight: '700',
    color: '#1f2937',
  },
  compositionCount: {
    fontSize: scale.font(12),
    color: '#6b7280',
    fontWeight: '600',
  },
  compositionItemRow: {
    backgroundColor: Colors.White,
    borderRadius: scale(8),
    padding: scale(10),
    marginBottom: scale(8),
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  compositionItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(6),
  },
  compositionItemName: {
    fontSize: scale.font(14),
    fontWeight: '700',
    color: '#1f2937',
    flex: 1,
    marginRight: scale(8),
  },
  compositionItemRatio: {
    fontSize: scale.font(12),
    color: Colors.LogoColor,
    fontWeight: '700',
  },
  compositionBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(6),
    marginBottom: scale(4),
  },
  compositionBadge: {
    fontSize: scale.font(11),
    color: '#374151',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    borderRadius: scale(6),
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  compositionMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(10),
  },
  compositionMeta: {
    fontSize: scale.font(12),
    color: '#4b5563',
    fontWeight: '600',
  },
  therapyItem: {
    backgroundColor: '#f9f9f9',
    borderRadius: scale(8),
    padding: scale(12),
    marginBottom: scale(8),
    borderLeftWidth: 3,
    borderLeftColor: Colors.LogoColor,
  },
  therapyName: {
    fontSize: scale.font(15),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(4),
  },
  therapyDetail: {
    fontSize: scale.font(13),
    color: '#666',
    marginTop: scale(2),
  },
  actionButtons: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: scale(10),
    paddingHorizontal: scale(6),
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.LogoColor,
    paddingVertical: scale(12),
    marginHorizontal: scale(3),
    borderRadius: scale(8),
    minWidth: scale(44),
    minHeight: scale(44),
  },
  actionButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.6,
  },
  deleteButton: {
    backgroundColor: '#e53935',
  },
  // ============ Improved Dose Slots Table Styles ============
  doseTableContainer: {
    marginTop: scale(12),
    marginBottom: scale(12),
    borderRadius: scale(10),
    overflow: 'hidden',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  doseTableHeader: {
    flexDirection: 'row',
    backgroundColor: Colors.LogoColor,
    paddingVertical: scale(12),
    paddingHorizontal: scale(12),
    borderBottomWidth: 2,
    borderBottomColor: Colors.LogoColorLightShade,
  },
  doseTableRow: {
    flexDirection: 'row',
    paddingVertical: scale(14),
    paddingHorizontal: scale(12),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  doseTableRowAlt: {
    backgroundColor: '#f9fbff',
  },
  doseTableCell: {
    fontSize: scale.font(13),
    color: '#333',
    flexDirection: 'column',
  },
  doseTableHeaderCell: {
    color: '#fff',
    fontWeight: '700',
    fontSize: scale.font(13),
  },
  doseTableAnupanRow: {
    flexDirection: 'row',
    paddingHorizontal: scale(12),
    paddingVertical: scale(8),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#ffffff',
    gap: scale(8),
  },
  doseTableAnupanLabel: {
    fontSize: scale.font(12),
    fontWeight: '700',
    color: '#1f2937',
    width: scale(60),
  },
  doseTableAnupanValue: {
    fontSize: scale.font(12),
    color: '#334155',
    flex: 1,
    flexWrap: 'wrap',
  },
  doseTimeLabel: {
    fontSize: scale.font(12),
    fontWeight: '700',
    color: '#1f2937',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  doseTimeValue: {
    fontSize: scale.font(13),
    fontWeight: '600',
    color: Colors.LogoColor,
    marginTop: scale(2),
  },
  doseDoseValue: {
    fontSize: scale.font(14),
    fontWeight: '700',
    color: '#1f2937',
    textAlign: 'center',
  },
  doseTimingValue: {
    fontSize: scale.font(12),
    color: '#555',
    fontWeight: '500',
  },
});
