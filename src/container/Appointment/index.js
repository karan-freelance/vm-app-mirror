'use client';

import {useEffect, useState, useLayoutEffect, useMemo, useRef} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import Container from '@components/Layout/Container';
import FloatingInputApp from '@components/FloatingInputApp';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import Feather from 'react-native-vector-icons/Feather';
import scale from '@utils/scale';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useLoading} from '@context/LoadingContext';
import {
  currentDate,
  addMinutes,
  getInitials,
  currentTime,
  convertTo24Hour,
  convertDateFormat,
} from '@utils/helper';
import {AlertError, AlertSuccess} from '@configs/alert';
import api from '@configs/api';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import FloatingTimePickerApp from '@components/FloatingTimePickerApp';
import TherapyModal from '@components/TherapyModal';
import {
  createAppointments,
  updateAppointments,
} from '@services/appointmentServices';
import Routes from '@configs/Routes';
import {formValidationhandler} from '@utils/validation/formValidationhandler';
import useUnsavedChangesGuard from '@hooks/useUnsavedChangesGuard';
import useFormDirtyTracker from '@hooks/useFormDirtyTracker';

const validationSchema = Yup.object().shape({
  type: Yup.string().required('Appointment type is required'),
  date: Yup.string().required('Date is required'),
  start_time: Yup.string().required('Start time is required'),
  duration: Yup.string().required('Duration is required'),
  patient_name: Yup.string().required('Patient name is required'),
});

const Appointment = () => {
  const navigation = useNavigation();
  const {setLoading} = useLoading();
  const {params} = useRoute();
  const {
    mode = 'add',
    appointmentId,
    calendarPrefill = {},
    patient_id,
  } = params || {};

  useLayoutEffect(() => {
    navigation.setOptions({
      title: mode === 'edit' ? 'Edit Appointment' : 'Add Appointment',
    });
  }, [mode]);

  const {dirtyRef, markFormDirty} = useFormDirtyTracker();
  const formRef = useRef(null);

  // data lists
  const [departments, setDepartments] = useState([]);
  const [users, setUsers] = useState([]);
  const [appFormSetting, setappFormSetting] = useState([]);
  const [TherapyFormSetting, setTherapyFormSetting] = useState([]);
  const [TherapyModuleId, setTherapyModuleId] = useState(5);
  const [rooms, setRooms] = useState([]);
  const [selectedTherapies, setSelectedTherapies] = useState([]);
  const [unavailableDoctorIds, setUnavailableDoctorIds] = useState([]);
  const [unavailableTherapistIds, setUnavailableTherapistIds] = useState([]);
  const [unavailableRoomIds, setUnavailableRoomIds] = useState([]);
  const [inquiryData, setInquiryData] = useState(null);
  const [editData, setEditData] = useState(editData);
  const [showTherapyModal, setShowTherapyModal] = useState(false);

  // Initialize selectedTherapies from editData
  useEffect(() => {
    if (mode === 'edit' && appointmentId) {
      (async () => {
        try {
          setLoading(true);
          const res = await api.get(`appointments/${appointmentId}`);

          if (res.status === 200 && res.data?.data) {
            setEditData(res.data.data); // aa data AppointmentResource nu che
          }
        } catch (error) {
          console.log('Error fetching appointment detail:', error);
          // tu tara AlertError use karta hoy to:
          // AlertError(error);
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [mode, appointmentId]);

  // Fetch inquiry by patient_id if provided
  useEffect(() => {
    if (patient_id) {
      (async () => {
        try {
          setLoading(true);
          const response = await api.get(
            `inquiry/search?patient_id=${patient_id}`,
          );
          if (response.status === 200 && response.data.data) {
            const inquiry = response.data.data[0];
            setInquiryData({
              patient_name: inquiry.name || '',
              mobile_no: inquiry.phone || '',
              inquiry_id: inquiry.id || '',
            });
          }
        } catch (error) {
          console.log('Error fetching inquiry:', error);
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [patient_id]);

  // fetch dept & user
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const [deptRes, userRes, appForm] = await Promise.all([
          api.consultationDepartmentList(),
          api.userList(),
          api.get('setting/appointment-form'),
        ]);
        if (deptRes.status === 200) setDepartments(deptRes.data.data || []);
        if (userRes.status === 200) setUsers(userRes.data.data || []);
        if (appForm.status === 200) {
          const formSettings = appForm.data.data || {};
          setappFormSetting(formSettings.appointment);
          setTherapyFormSetting(formSettings.therapy);
          setRooms(formSettings.room);
          setTherapyModuleId(formSettings.therapy_module_id);
        }
        // const rooms = ['Room 1', 'Room 2', 'Room 3', 'Room 4', 'Room 5'];
        // setRooms(rooms.map((r, index) => ({id: index + 1, name: r})));
      } catch (e) {
        console.log('fetch error:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSelectTherapy = therapy => {
    if (!selectedTherapies.some(item => item.id === therapy.id)) {
      const therapyWithDays = {
        ...therapy,
        duration: therapy.duration?.toString() || '30',
      };
      setSelectedTherapies([...selectedTherapies, therapyWithDays]);
    }
  };

  const handleDeleteTherapy = therapyId => {
    setSelectedTherapies(
      selectedTherapies.filter(therapy => therapy.id !== therapyId),
    );
  };

  const handleTherapyDaysChange = (therapyId, duration) => {
    setSelectedTherapies(
      selectedTherapies.map(therapy =>
        therapy.id === therapyId ? {...therapy, duration} : therapy,
      ),
    );
  };

  // Open therapy modal
  const openTherapyModal = () => {
    setShowTherapyModal(true);
  };

  // Close therapy modal
  const closeTherapyModal = () => {
    setShowTherapyModal(false);
  };

  // Handle adding therapies from modal
  const handleAddTherapiesFromModal = therapies => {
    setSelectedTherapies(prev => {
      const newTherapies = therapies
        .filter(therapy => !prev.some(item => item.id === therapy.id))
        .map(therapy => ({
          ...therapy,
          duration: therapy.duration?.toString() || '30',
        }));
      return [...prev, ...newTherapies];
    });
  };

  // Get existing therapy IDs
  const getExistingTherapyIds = () => {
    return selectedTherapies.map(t => t.id);
  };
  // console.log('appFormSetting:', appFormSetting);
  const initialValues = useMemo(() => {
    if (mode === 'edit' && editData?.id) {
      // console.log('editData:', editData);
      return {
        id: editData.id,
        type: editData.type ?? 0,
        patient_name: editData.patient_name || '',
        mobile_no: editData.mobile_no || '',
        inquiry_id: editData.inquiry_id || '',
        date: editData.date || currentDate(),
        start_time: convertTo24Hour(editData.start_time) || currentTime(),
        duration: editData.duration?.toString() || '15',
        end_time: convertTo24Hour(editData.end_time) || '',
        consultation_department_id: editData.consultation_department_id || [],
        doctor_id: editData.doctorIds
          ? Array.isArray(editData.doctorIds)
            ? editData.doctorIds
            : [editData.doctorIds]
          : [],
        therapies: editData.therapies || [],
        therapist_id: editData.therapistIds
          ? editData.therapistIds.map(id => {
              const t = users.find(th => th.id === id);
              return t ? {id: t.id, name: t.name} : {id};
            })
          : [],

        room_id: editData.roomId || editData.room_id || '',
        remarks: editData.remarks || '',
      };
    }
    return {
      type: calendarPrefill.type ?? (patient_id ? 0 : 0),
      patient_name: inquiryData?.patient_name || '',
      mobile_no: inquiryData?.mobile_no || '',
      inquiry_id: inquiryData?.inquiry_id || '',
      date: calendarPrefill.date ?? currentDate(),
      start_time: calendarPrefill.start_time ?? currentTime(),
      duration: appFormSetting.calender_slot_duration?.toString() || '15',
      end_time: '',
      consultation_department_id:
        calendarPrefill.consultation_department_id ?? [],
      doctor_id: [],
      therapies: [],
      therapist_id: [],
      room_id: calendarPrefill.roomId ?? '',
      remarks: '',
    };
  }, [
    mode,
    editData,
    appFormSetting,
    calendarPrefill,
    inquiryData,
    patient_id,
  ]);
  useEffect(() => {
    if (
      mode === 'edit' &&
      editData?.therapies &&
      Array.isArray(editData.therapies)
    ) {
      const therapies = editData.therapies.map(t => ({
        id: t.therapy_id || t.id,
        name: t.therapy_name || t.name,
        duration: t.duration?.toString() || '30',
        rate: t.rate || '0',
      }));
      setSelectedTherapies(therapies);
    }
  }, [mode, editData]);

  const handleSubmitForm = async (values, setFieldError, setSubmitting) => {
    try {
      setLoading(true);
      const payload = {
        ...values,
        end_time: convertTo24Hour(values.end_time),
        therapist_id: values.therapist_id?.map(t => t.id) || [],
      };
      values.end_time = convertTo24Hour(values.end_time);
      let response;
      if (mode === 'edit' && values.id) {
        response = await updateAppointments(values.id, payload);
      } else {
        response = await createAppointments(payload);
      }

      if (response.status == 200) {
        await formRef.current?.resetForm?.({values});
        dirtyRef.current = false;
        AlertSuccess(
          'Success',
          response.data.message ||
            `Appointment ${
              mode === 'edit' ? 'updated' : 'saved'
            } successfully!`,
        );
        await new Promise(resolve => setTimeout(resolve, 100));
        navigation.navigate(Routes.CalendarView);
      } else {
        AlertError(
          'Error',
          response.data.message ||
            `Failed to ${mode === 'edit' ? 'update' : 'save'} appointment`,
        );
      }
    } catch (e) {
      // console.log('Error response:', e);
      const isHandled = formValidationhandler(e, setFieldError, false);
      if (!isHandled) {
        AlertError('Error', 'Something went wrong ' + e.message);
      }
      AlertError(
        'Error',
        `Failed to ${mode === 'edit' ? 'update' : 'save'} appointment`,
      );
    } finally {
      setLoading(false);
      if (setSubmitting) setSubmitting(false);
    }
  };

  const updateEndTime = (start, duration, setFieldValue) => {
    if (start && duration) {
      const end = addMinutes(start, Number(duration));
      // const end24Hour = convertTo24Hour(end);
      setFieldValue('end_time', end);
    }
  };

  useUnsavedChangesGuard({
    targetRoute: Routes.CalendarView,
    isDirtyRef: dirtyRef,
  });

  return (
    <Container style={styles.container}>
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0} // header height approx
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <Formik
            innerRef={formRef}
            enableReinitialize={true}
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={(values, {setFieldError, setSubmitting}) => {
              handleSubmitForm(values, setFieldError, setSubmitting);
            }}>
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
              // filter users by department
              const selectedDeptIds = Array.isArray(
                values.consultation_department_id,
              )
                ? values.consultation_department_id
                : [];

              const filteredUsers = users.filter(u =>
                u.sub_department_id?.some(id => selectedDeptIds.includes(id)),
              );
              const therapyUsers = users.filter(u =>
                u.department_id?.includes(TherapyModuleId),
              );

              // Moved useEffect to the top level
              useEffect(() => {
                if (values.type === 0) {
                  // console.log(appFormSetting);
                  setFieldValue(
                    'duration',
                    appFormSetting.calender_slot_duration?.toString() || '15',
                  );
                  updateEndTime(
                    values.start_time,
                    appFormSetting.calender_slot_duration?.toString() || '15',
                    setFieldValue,
                  );
                } else if (values.type === 1 && selectedTherapies.length) {
                  const total = selectedTherapies.reduce((a, t) => {
                    const d = Number(t.duration ?? t.default_duration ?? 30);
                    return a + (isNaN(d) ? 0 : d);
                  }, 0);
                  setFieldValue('duration', String(total));
                  setFieldValue(
                    'therapies',
                    selectedTherapies.map(t => ({
                      therapy_id: t.id,
                      duration: t.duration || '30',
                      rate: t.rate || '0',
                    })),
                  );
                  updateEndTime(values.start_time, total, setFieldValue);
                }
              }, [
                values.type,
                values.doctors,
                values.therapist_id,
                values.start_time,
                selectedTherapies,
              ]);

              useEffect(() => {
                if (mode !== 'add' || !calendarPrefill) return;

                // Room auto-select (Rooms view)
                if (calendarPrefill.roomId && !values.room_id) {
                  setFieldValue('room_id', calendarPrefill.roomId);
                }

                // Doctor auto-select (Consultation view)
                if (
                  calendarPrefill.doctorId &&
                  values.type === 0 &&
                  filteredUsers.length
                ) {
                  // const doctor = filteredUsers.find(
                  //   u => u.id === calendarPrefill.doctorId,
                  // );
                  // if (doctor) {
                  setFieldValue('doctor_id', [calendarPrefill.doctorId]);
                  // }
                }

                // Therapist auto-select (Therapist view)
                if (
                  calendarPrefill.therapistId &&
                  values.type === 1 &&
                  values.therapist_id.length === 0 &&
                  users.length
                ) {
                  const therapist = users.find(
                    u => u.id === calendarPrefill.therapistId,
                  );
                  if (therapist) {
                    setFieldValue('therapist_id', [therapist]);
                  }
                }
              }, [calendarPrefill, mode, users, values.type]);

              useEffect(() => {
                const {
                  date,
                  start_time,
                  end_time,
                  type,
                  duration,
                  consultation_department_id,
                } = values;

                if (!date || !start_time || !duration) {
                  setUnavailableDoctorIds([]);
                  setUnavailableTherapistIds([]);
                  setUnavailableRoomIds([]);
                  return;
                }

                let isActive = true;

                (async () => {
                  try {
                    const res = await api.get('appointments/availability', {
                      date,
                      start_time,
                      end_time,
                      duration,
                      type,
                      consultation_department_id,
                      appointment_id: values.id, // edit case Only
                    });

                    if (!isActive) return;

                    const data = res?.data?.data || {};
                    // console.log('Availability data:', data);
                    setUnavailableDoctorIds(
                      (data.doctors || []).map(id => Number(id)), // 👈 normalize
                    );
                    setUnavailableTherapistIds(
                      (data.therapists || []).map(id => Number(id)),
                    );
                    setUnavailableRoomIds(
                      (data.rooms || []).map(id => Number(id)),
                    );
                  } catch (e) {
                    console.log('availability error', e);
                    setUnavailableDoctorIds([]);
                    setUnavailableTherapistIds([]);
                    setUnavailableRoomIds([]);
                  }
                })();

                return () => {
                  isActive = false;
                };
              }, [
                values.date,
                values.start_time,
                values.end_time,
                values.type,
                values.duration,
                JSON.stringify(values.consultation_department_id),
              ]);

              const doctorOptions = filteredUsers.map(d => ({
                id: d.id,
                name: d.name,
                disabled: unavailableDoctorIds.includes(d.id),
              }));

              const therapistOptions = therapyUsers.map(t => ({
                id: t.id,
                name: t.name,
                disabled: unavailableTherapistIds.includes(t.id),
              }));
              // console.log('unavailableTherapistIds:', unavailableTherapistIds);
              // console.log('therapistOptions:', therapistOptions);

              const roomOptions = rooms.map(r => ({
                id: r.id,
                name: r.name,
                disabled: unavailableRoomIds.includes(r.id),
              }));
              // console.log('unavailableRoomIds:', unavailableRoomIds);
              // console.log('roomOptions:', roomOptions);

              return (
                <View style={styles.formContainer}>
                  <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                      <Feather
                        name="clipboard"
                        size={scale.font(18)}
                        color={Colors.LogoColor}
                      />
                      <Text style={styles.sectionTitle}>Appointment Type</Text>
                    </View>

                    <View style={styles.tabContainer}>
                      {['Consultation', 'Therapy'].map((type, index) => {
                        const typeValue = index === 0 ? 0 : 1; // 0 = Consultation, 1 = Therapy
                        const active = values.type === typeValue;

                        return (
                          <TouchableOpacity
                            key={type}
                            onPress={() => setFieldValue('type', typeValue)}
                            style={[styles.tab, active && styles.activeTab]}
                            activeOpacity={0.7}>
                            <Feather
                              name={typeValue === 0 ? 'user-check' : 'heart'}
                              size={scale.font(18)}
                              color={active ? Colors.White : Colors.LogoColor}
                              style={styles.tabIcon}
                            />
                            <Text
                              style={[
                                styles.tabText,
                                active && styles.activeTabText,
                              ]}>
                              {type}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                      <Feather
                        name="user"
                        size={scale.font(18)}
                        color={Colors.LogoColor}
                      />
                      <Text style={styles.sectionTitle}>Patient Detail</Text>
                    </View>

                    <View style={[styles.card, {zIndex: 10000}]}>
                      <Autocomplete
                        placeholder="Patient Name"
                        searchKey="search_name"
                        value={values.patient_name}
                        onSelectItem={patient => {
                          if (patient?.id) {
                            // Selected from API - set all fields
                            setFieldValue('patient_name', patient.name);
                            setFieldValue('inquiry_id', patient.id);
                            setFieldValue('mobile_no', patient.phone || '');
                          } else if (typeof patient === 'string') {
                            // Manual input - only update name
                            setFieldValue('patient_name', patient);
                          }
                        }}
                        onChangeText={text => {
                          // Update patient_name as user types (for validation)
                          setFieldValue('patient_name', text);
                          // Don't clear inquiry_id immediately - user might be editing existing name
                        }}
                        zIndex={2000}
                        endpoint="/inquiry/search"
                        clearInput={false}
                        errorMessage={
                          touched.patient_name && errors.patient_name
                        }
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
                    </View>
                  </View>

                  <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                      <Feather
                        name="calendar"
                        size={scale.font(18)}
                        color={Colors.LogoColor}
                      />
                      <Text style={styles.sectionTitle}>Schedule</Text>
                    </View>

                    <View style={styles.card}>
                      <FloatingDatePickerApp
                        placeholder="Appointment Date"
                        value={values.date}
                        onChangeDate={v => setFieldValue('date', v)}
                        errorMessage={touched.date && errors.date}
                      />

                      <View style={styles.timeRow}>
                        <View style={styles.timeInput}>
                          <FloatingTimePickerApp
                            placeholder="Start Time"
                            value={values.start_time}
                            isShowIcon={false}
                            onChangeTime={val => {
                              setFieldValue('start_time', val);
                              updateEndTime(
                                val,
                                values.duration,
                                setFieldValue,
                              );
                            }}
                            errorMessage={
                              touched.start_time && errors.start_time
                            }
                          />
                        </View>
                        {values.type === 0 && (
                          <View style={styles.timeInput}>
                            <FloatingInputApp
                              placeholder="Duration (min)"
                              value={values.duration}
                              keyboardType="numeric"
                              onChangeText={val => {
                                setFieldValue('duration', val);
                                updateEndTime(
                                  values.start_time,
                                  val,
                                  setFieldValue,
                                );
                              }}
                              onBlur={handleBlur('duration')}
                              errorMessage={touched.duration && errors.duration}
                            />
                          </View>
                        )}
                        {values.type === 1 && (
                          <View style={styles.timeInput}>
                            <FloatingInputApp
                              placeholder="End Time"
                              value={values.end_time}
                              editable={false}
                              style={styles.disabledInput}
                            />
                          </View>
                        )}
                      </View>
                      {values.type === 0 && (
                        <View style={styles.endTimeContainer}>
                          <FloatingInputApp
                            placeholder="End Time"
                            value={values.end_time}
                            editable={false}
                            style={styles.disabledInput}
                          />
                        </View>
                      )}
                    </View>
                  </View>
                  {values.type === 0 && (
                    <>
                      <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                          <Feather
                            name="briefcase"
                            size={scale.font(18)}
                            color={Colors.LogoColor}
                          />
                          <Text style={styles.sectionTitle}>Department</Text>
                          {touched.consultation_department_id &&
                            errors.consultation_department_id && (
                              <Text style={styles.sectionError}>*</Text>
                            )}
                        </View>

                        <View style={styles.card}>
                          <FloatingDropdownApp
                            placeholder="Select Department"
                            data={departments}
                            selectedValue=""
                            onValueChange={val => {
                              if (
                                !values.consultation_department_id.includes(val)
                              ) {
                                setFieldValue('consultation_department_id', [
                                  ...values.consultation_department_id,
                                  val,
                                ]);
                              }
                            }}
                          />

                          {values.consultation_department_id.length > 0 && (
                            <View style={styles.chipContainer}>
                              {departments
                                .filter(d =>
                                  values.consultation_department_id
                                    .map(id => Number(id))
                                    .includes(d.id),
                                )
                                .map(d => (
                                  <View key={d.id} style={styles.chip}>
                                    <Text style={styles.chipText}>
                                      {d.name}
                                    </Text>
                                    <TouchableOpacity
                                      onPress={() =>
                                        setFieldValue(
                                          'consultation_department_id',
                                          values.consultation_department_id.filter(
                                            i => Number(i) !== d.id,
                                          ),
                                        )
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
                          )}
                        </View>
                      </View>

                      <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                          <Feather
                            name="user-plus"
                            size={scale.font(18)}
                            color={Colors.LogoColor}
                          />
                          <Text style={styles.sectionTitle}>Doctors</Text>
                        </View>

                        <View style={styles.card}>
                          <FloatingDropdownApp
                            placeholder="Select Doctor"
                            data={doctorOptions}
                            selectedValue=""
                            onValueChange={userId => {
                              const user = users.find(u => u.id === userId);
                              if (
                                user &&
                                !values.doctor_id.some(d => d.id === userId)
                              ) {
                                setFieldValue('doctor_id', [
                                  ...values.doctor_id,
                                  userId,
                                ]);
                              }
                            }}
                            errorMessage={touched.doctor_id && errors.doctor_id}
                          />
                          {values.doctor_id.length > 0 && (
                            <View style={styles.chipContainer}>
                              {users
                                .filter(d =>
                                  values.doctor_id
                                    .map(id => Number(id))
                                    .includes(d.id),
                                )
                                .map(u => (
                                  <View key={u.id} style={styles.chip}>
                                    <Feather
                                      name="user"
                                      size={scale.font(12)}
                                      color="#fff"
                                      style={styles.chipIcon}
                                    />
                                    <Text style={styles.chipText}>
                                      {u.name ||
                                        `${u.first_name} ${u.last_name}`}
                                    </Text>
                                    <TouchableOpacity
                                      onPress={() =>
                                        setFieldValue(
                                          'doctor_id',
                                          values.doctor_id.filter(
                                            d => Number(d) !== u.id,
                                          ),
                                        )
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
                          )}
                        </View>
                      </View>
                    </>
                  )}

                  {values.type === 1 && (
                    <>
                      <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                          <Feather
                            name="heart"
                            size={scale.font(18)}
                            color={Colors.LogoColor}
                          />
                          <Text style={styles.sectionTitle}>Therapy</Text>
                        </View>

                        <View style={styles.card}>
                          <Autocomplete
                            placeholder="Search therapy"
                            onSelectItem={handleSelectTherapy}
                            endpoint="/setting/therapy"
                            clearInput={true}
                            zIndex={2000}
                            isShowIcon={true}
                            icon={
                              <Feather
                                name="list"
                                size={20}
                                color={Colors.primary}
                              />
                            }
                            iconPress={openTherapyModal}
                          />

                          <View style={styles.selectedTherapiesContainer}>
                            {selectedTherapies.map(therapy => (
                              <View key={therapy.id} style={styles.therapyTag}>
                                {/* <View style={styles.therapyIconContainer}>
                                        <Text style={styles.therapyInitials}>
                                            {getInitials(therapy.name)}
                                        </Text>
                                    </View> */}
                                <Text style={styles.therapyTagText}>
                                  {therapy.name}
                                </Text>

                                {/* Days Input */}
                                <View style={styles.daysContainer}>
                                  <Text style={styles.daysLabel}>Min:</Text>
                                  <TextInput
                                    style={styles.daysInput}
                                    value={therapy.duration}
                                    onChangeText={text =>
                                      handleTherapyDaysChange(therapy.id, text)
                                    }
                                    keyboardType="numeric"
                                    maxLength={3}
                                  />
                                </View>

                                <TouchableOpacity
                                  onPress={() =>
                                    handleDeleteTherapy(therapy.id)
                                  }
                                  style={styles.deleteTherapyButton}>
                                  <Feather
                                    name="trash-2"
                                    size={16}
                                    color="#ff5252"
                                  />
                                </TouchableOpacity>
                              </View>
                            ))}
                          </View>
                        </View>
                      </View>
                      <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                          <Feather
                            name="heart"
                            size={scale.font(18)}
                            color={Colors.LogoColor}
                          />
                          <Text style={styles.sectionTitle}>Therapists</Text>
                        </View>

                        <View style={styles.card}>
                          <FloatingDropdownApp
                            placeholder="Select Therapist"
                            data={therapistOptions}
                            selectedValue=""
                            onValueChange={userId => {
                              const user = users.find(u => u.id === userId);
                              if (
                                user &&
                                !values.therapist_id.some(t => t.id === userId)
                              ) {
                                setFieldValue('therapist_id', [
                                  ...values.therapist_id,
                                  user,
                                ]);
                              }
                            }}
                            errorMessage={
                              touched.therapist_id && errors.therapist_id
                            }
                          />

                          {values.therapist_id.length > 0 && (
                            <View style={styles.chipContainer}>
                              {values.therapist_id.map(u => (
                                <View key={u.id} style={styles.chip}>
                                  <Feather
                                    name="user"
                                    size={scale.font(12)}
                                    color="#fff"
                                    style={styles.chipIcon}
                                  />
                                  <Text style={styles.chipText}>
                                    {u.name || `${u.first_name} ${u.last_name}`}
                                  </Text>
                                  <TouchableOpacity
                                    onPress={() =>
                                      setFieldValue(
                                        'therapist_id',
                                        values.therapist_id.filter(
                                          t => t.id !== u.id,
                                        ),
                                      )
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
                          )}

                          <View style={styles.roomDivider} />

                          <View style={styles.roomHeader}>
                            <Feather
                              name="home"
                              size={scale.font(16)}
                              color={Colors.LogoColor}
                            />
                            <Text style={styles.sectionTitle}>
                              Room Selection
                            </Text>
                          </View>

                          <FloatingDropdownApp
                            placeholder="Select Room"
                            data={roomOptions}
                            selectedValue={values.room_id}
                            onValueChange={val => setFieldValue('room_id', val)}
                            errorMessage={touched.room_id && errors.room_id}
                          />
                        </View>
                      </View>
                    </>
                  )}

                  <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                      <Feather
                        name="edit-3"
                        size={scale.font(18)}
                        color={Colors.LogoColor}
                      />
                      <Text style={styles.sectionTitle}>Additional Notes</Text>
                    </View>

                    <View style={styles.card}>
                      <FloatingInputApp
                        placeholder="Add any special notes..."
                        value={values.remarks}
                        onChangeText={handleChange('remarks')}
                        onBlur={handleBlur('remarks')}
                        multiline
                        numberOfLines={4}
                        style={styles.remarksInput}
                      />
                    </View>
                  </View>

                  <ButtonLinear
                    title={
                      mode === 'edit'
                        ? 'Update Appointment'
                        : 'Save Appointment'
                    }
                    style={styles.saveButton}
                    onPress={handleSubmit}
                    white
                  />
                </View>
              );
            }}
          </Formik>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Therapy Selection Modal */}
      <TherapyModal
        visible={showTherapyModal}
        onClose={closeTherapyModal}
        onAddTherapies={handleAddTherapiesFromModal}
        existingTherapyIds={getExistingTherapyIds()}
        slotIndex={null}
      />
    </Container>
  );
};

export default Appointment;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.Background || '#f8f9fa',
  },
  formContainer: {
    padding: scale(16),
  },
  section: {
    marginBottom: scale(24),
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(12),
    paddingHorizontal: scale(4),
  },
  sectionTitle: {
    fontSize: scale.font(16),
    fontWeight: '700',
    color: Colors.TextPrimary || '#1a1a1a',
    marginLeft: scale(8),
    letterSpacing: 0.3,
  },
  sectionError: {
    fontSize: scale.font(18),
    color: Colors.Error || '#ef4444',
    marginLeft: scale(4),
    fontWeight: '700',
  },
  card: {
    backgroundColor: Colors.White || '#ffffff',
    borderRadius: scale(12),
    padding: scale(16),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: scale(12),
    paddingHorizontal: scale(4),
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(14),
    paddingHorizontal: scale(16),
    borderRadius: scale(12),
    backgroundColor: Colors.White || '#ffffff',
    borderWidth: 2,
    borderColor: Colors.LogoColor || '#0066cc',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  activeTab: {
    backgroundColor: Colors.LogoColor || '#0066cc',
    shadowColor: Colors.LogoColor || '#0066cc',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  tabIcon: {
    marginRight: scale(6),
  },
  tabText: {
    fontSize: scale.font(15),
    color: Colors.LogoColor || '#0066cc',
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  activeTabText: {
    color: Colors.White || '#ffffff',
    fontWeight: '700',
  },
  timeRow: {
    flexDirection: 'row',
    gap: scale(12),
    marginTop: scale(12),
  },
  timeInput: {
    flex: 1,
  },
  endTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: scale(12),
  },
  endTimeIcon: {
    position: 'absolute',
    left: scale(12),
    zIndex: 10,
  },
  disabledInput: {
    backgroundColor: Colors.GrayLight || '#f3f4f6',
    color: Colors.Gray || '#6b7280',
    opacity: 0.8,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
    marginTop: scale(16),
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.LogoColor || '#0066cc',
    borderRadius: scale(20),
    paddingVertical: scale(8),
    paddingLeft: scale(14),
    paddingRight: scale(10),
    shadowColor: Colors.LogoColor || '#0066cc',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  chipIcon: {
    marginRight: scale(6),
  },
  chipText: {
    color: Colors.White || '#ffffff',
    fontSize: scale.font(14),
    fontWeight: '600',
    marginRight: scale(6),
    letterSpacing: 0.2,
  },
  chipClose: {
    padding: scale(2),
    marginLeft: scale(2),
  },
  roomDivider: {
    height: 1,
    backgroundColor: Colors.GrayLight || '#e5e7eb',
    marginVertical: scale(16),
  },
  roomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(12),
  },
  roomLabel: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: Colors.Gray || '#6b7280',
    marginLeft: scale(8),
    letterSpacing: 0.2,
  },
  remarksInput: {
    minHeight: scale(100),
    textAlignVertical: 'top',
    paddingTop: scale(12),
  },
  saveButton: {
    marginTop: scale(8),
    marginBottom: scale(40),
    borderRadius: scale(12),
    shadowColor: Colors.LogoColor || '#0066cc',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  selectedTherapiesContainer: {
    marginVertical: 12,
  },
  therapyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.White,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: Colors.Gray,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  therapyIconContainer: {
    backgroundColor: '#e8f5ee',
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  therapyInitials: {
    color: '#0a7d3e',
    fontSize: 14,
    fontWeight: 'bold',
  },
  therapyTagText: {
    color: '#333',
    fontSize: 15,
    flex: 1,
    fontWeight: '500',
  },
  daysContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
    backgroundColor: '#eef8f2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.LogoColor,
  },
  daysLabel: {
    color: Colors.LogoColor,
    fontSize: 12,
    fontWeight: '600',
    marginRight: 6,
  },
  daysInput: {
    backgroundColor: 'white',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
    width: 56,
    height: 32,
    textAlign: 'center',
    paddingHorizontal: 0,
    paddingVertical: 0,
    color: '#0a7d3e',
    fontWeight: 'bold',
    includeFontPadding: false,
  },
  deleteTherapyButton: {
    padding: 8,
    backgroundColor: '#fff0f0',
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
