'use client';

import {useState, useEffect, useLayoutEffect, useContext} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import Container from '@components/Layout/Container';
import FloatingInputApp from '@components/FloatingInputApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Colors from '@configs/Colors';
import Feather from 'react-native-vector-icons/Feather';
import scale from '@utils/scale';
import Text from '@components/Text';
import Layout from '@components/Layout/Layout';
import Theme from '@style/Theme';
import api from '@configs/api';
import Routes from '@configs/Routes';
import {AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import {formValidationhandler} from '@utils/validation/formValidationhandler';
import {AuthContext} from '@context/AuthContext';
import {CheckboxButtonGroup} from '@components/CheckboxButtonGroup';
import {AlertError} from '@configs/alert'; // Declare AlertError variable
import FloatingTimePickerApp from '@components/FloatingTimePickerApp';
import {smartNavigate} from '@configs/NavigationService';

const DoctorProfile = ({route, navigation}) => {
  useCustomBack(Routes.AccountStack);
  const {user} = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const validationSchema = Yup.object().shape({
    registration_no: Yup.string().required('Registration No is required'),
    degree: Yup.string().required('Degree is required'),
  });

  const [initialValues, setInitialValues] = useState({
    registration_no: '',
    degree: '',
    instagram: '',
    facebook: '',
    twitter: '',
    linkedin: '',
    youtube: '',
    consultation_fees: '',
    followup_days: '',
    followup_fees: '',
  });

  const [SelectedDay, setSelectedDay] = useState([]);
  const [consultingSessions, setConsultingSessions] = useState({});

  useLayoutEffect(() => {
    navigation.setOptions({
      title: 'Doctor Profile',
    });
  }, [navigation]);

  useEffect(() => {
    const fetchUserProfile = async id => {
      try {
        const response = await api.doctorProfile(id);
        const data = response.data.data;
        const profile = data.user;
        const consulting_sessions = data.consulting_sessions;
        const consulting_days = data.consulting_days;
        setInitialValues({
          ...initialValues,
          registration_no: profile?.registration_no || '',
          degree: profile?.degree || '',
          instagram: profile?.instagram || '',
          facebook: profile?.facebook || '',
          twitter: profile?.twitter || '',
          linkedin: profile?.linkedin || '',
          youtube: profile?.youtube || '',
          consultation_fees: (data?.consultation_fees || '').toString(),
          followup_days: (data?.followup_days || '').toString(),
          followup_fees: (data?.followup_fees || '').toString(),
        });
        setSelectedDay(consulting_days || []);
        setConsultingSessions(consulting_sessions || {});
      } catch (error) {
        console.error('Error fetching doctor profile Detail:', error);
      }
    };
    fetchUserProfile(user.id);
  }, [user]);

  // Initialize sessions when days are selected
  useEffect(() => {
    const newSessions = {...consultingSessions};

    SelectedDay.forEach(dayId => {
      if (!newSessions[dayId]) {
        newSessions[dayId] = [
          {
            id: 1,
            sessionNumber: 1,
            startTime: '',
            endTime: '',
          },
        ];
      }
    });

    // Remove sessions for unselected days
    Object.keys(newSessions).forEach(dayId => {
      if (!SelectedDay.includes(Number.parseInt(dayId))) {
        delete newSessions[dayId];
      }
    });

    setConsultingSessions(newSessions);
  }, [SelectedDay]);

  const addSession = dayId => {
    setConsultingSessions(prev => {
      const daySessions = prev[dayId] || [];
      const newSessionNumber = daySessions.length + 1;
      const newSession = {
        id: Date.now(),
        sessionNumber: newSessionNumber,
        startTime: '',
        endTime: '',
      };

      return {
        ...prev,
        [dayId]: [...daySessions, newSession],
      };
    });
  };

  const removeSession = (dayId, sessionId) => {
    setConsultingSessions(prev => {
      const daySessions = prev[dayId] || [];
      const updatedSessions = daySessions
        .filter(session => session.id !== sessionId)
        .map((session, index) => ({
          ...session,
          sessionNumber: index + 1,
        }));

      return {
        ...prev,
        [dayId]: updatedSessions,
      };
    });
  };

  const updateSessionTime = (dayId, sessionId, field, value) => {
    setConsultingSessions(prev => {
      const daySessions = prev[dayId] || [];
      const updatedSessions = daySessions.map(session =>
        session.id === sessionId ? {...session, [field]: value} : session,
      );

      return {
        ...prev,
        [dayId]: updatedSessions,
      };
    });
  };

  const handleSubmitForm = async (values, setFieldError) => {
    try {
      setLoading(true);
      const formData = new FormData();
      Object.keys(values).forEach(key => {
        formData.append(key, values[key]);
      });

      // Add consulting sessions data
      formData.append('consulting_days', JSON.stringify(SelectedDay));
      formData.append(
        'consulting_sessions',
        JSON.stringify(consultingSessions),
      );
      // console.log('Form Data:', formData);
      await api.updateDoctorProfile(user.id, formData);
      AlertSuccess('Success', 'Profile updated successfully!');

      smartNavigate(Routes.AccountStack);
    } catch (error) {
      const isHandled = formValidationhandler(error, setFieldError, false);
      if (!isHandled) {
        AlertError('Error', 'Something went wrong ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const daysOfWeek = [
    {id: 1, name: 'Monday'},
    {id: 2, name: 'Tuesday'},
    {id: 3, name: 'Wednesday'},
    {id: 4, name: 'Thursday'},
    {id: 5, name: 'Friday'},
    {id: 6, name: 'Saturday'},
    {id: 0, name: 'Sunday'},
  ];

  const getDayName = dayId => {
    return daysOfWeek.find(day => day.id === dayId)?.name || '';
  };

  const renderSessionsForDay = dayId => {
    const sessions = consultingSessions[dayId] || [];

    return (
      <View style={styles.daySessionsContainer}>
        <View style={styles.dayHeader}>
          <Text size={16} bold color={Colors.LogoColor}>
            {getDayName(dayId)}
          </Text>
          <TouchableOpacity
            style={styles.addSessionButton}
            onPress={() => addSession(dayId)}>
            <Feather name="plus" size={16} color={Colors.LogoColor} />
            <Text size={12} color={Colors.LogoColor} marginLeft={4}>
              Add Session
            </Text>
          </TouchableOpacity>
        </View>

        {sessions.map((session, index) => (
          <View key={session.id} style={styles.sessionContainer}>
            <View style={styles.sessionHeader}>
              <Text size={14} bold marginBottom={8}>
                Session {session.sessionNumber}
              </Text>
              {session.sessionNumber > 1 && (
                <TouchableOpacity
                  style={styles.deleteSessionButton}
                  onPress={() => removeSession(dayId, session.id)}>
                  <Feather name="trash-2" size={16} color={Colors.Red} />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.timeInputsRow}>
              <View style={styles.timeInputContainer}>
                <FloatingTimePickerApp
                  placeholder="Start Time"
                  value={session.startTime}
                  isShowIcon={false}
                  onChangeTime={value =>
                    updateSessionTime(dayId, session.id, 'startTime', value)
                  }
                />
              </View>
              <View style={styles.timeInputContainer}>
                <FloatingTimePickerApp
                  placeholder="End Time"
                  value={session.endTime}
                  isShowIcon={false}
                  onChangeTime={value =>
                    updateSessionTime(dayId, session.id, 'endTime', value)
                  }
                />
              </View>
            </View>
          </View>
        ))}
      </View>
    );
  };

  return (
    <Container style={styles.container}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Formik
          initialValues={initialValues}
          enableReinitialize
          validationSchema={validationSchema}
          onSubmit={(values, {setFieldError}) => {
            handleSubmitForm(values, setFieldError);
          }}>
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            setFieldValue,
            values,
            errors,
            touched,
          }) => (
            <>
              {/* Basic Information Card */}
              <Layout style={styles.card}>
                <FloatingInputApp
                  placeholder="Registration No"
                  value={values.registration_no}
                  onChangeText={handleChange('registration_no')}
                  onBlur={handleBlur('registration_no')}
                  errorMessage={
                    touched.registration_no && errors.registration_no
                  }
                />

                <FloatingInputApp
                  placeholder="Degree"
                  value={values.degree}
                  onChangeText={handleChange('degree')}
                  onBlur={handleBlur('degree')}
                  errorMessage={touched.degree && errors.degree}
                  marginTop={16}
                />
              </Layout>

              {/* Social Media Information Card */}
              <Layout style={styles.card}>
                <Text size={20} lineHeight={24} bold marginBottom={16}>
                  Social Media Information
                </Text>

                <FloatingInputApp
                  placeholder="Instagram"
                  value={values.instagram}
                  onChangeText={handleChange('instagram')}
                  onBlur={handleBlur('instagram')}
                  errorMessage={touched.instagram && errors.instagram}
                  marginTop={16}
                />
                <FloatingInputApp
                  placeholder="Facebook"
                  value={values.facebook}
                  onChangeText={handleChange('facebook')}
                  onBlur={handleBlur('facebook')}
                  errorMessage={touched.facebook && errors.facebook}
                  marginTop={16}
                />
                <FloatingInputApp
                  placeholder="Twitter"
                  value={values.twitter}
                  onChangeText={handleChange('twitter')}
                  onBlur={handleBlur('twitter')}
                  errorMessage={touched.twitter && errors.twitter}
                  marginTop={16}
                />
                <FloatingInputApp
                  placeholder="LinkedIn"
                  value={values.linkedin}
                  onChangeText={handleChange('linkedin')}
                  onBlur={handleBlur('linkedin')}
                  errorMessage={touched.linkedin && errors.linkedin}
                  marginTop={16}
                />
                <FloatingInputApp
                  placeholder="YouTube"
                  value={values.youtube}
                  onChangeText={handleChange('youtube')}
                  onBlur={handleBlur('youtube')}
                  errorMessage={touched.youtube && errors.youtube}
                  marginTop={16}
                />
              </Layout>

              <Layout style={styles.card}>
                <Text size={20} lineHeight={24} bold marginBottom={16}>
                  Consultation Charges
                </Text>

                <FloatingInputApp
                  placeholder="Consultation Fees"
                  value={values.consultation_fees}
                  onChangeText={handleChange('consultation_fees')}
                  onBlur={handleBlur('consultation_fees')}
                  errorMessage={
                    touched.consultation_fees && errors.consultation_fees
                  }
                  marginTop={16}
                />
                <View style={styles.inputRow}>
                  <FloatingInputApp
                    placeholder="Followup Days"
                    value={values.followup_days}
                    onChangeText={handleChange('followup_days')}
                    onBlur={handleBlur('followup_days')}
                    errorMessage={touched.followup_days && errors.followup_days}
                    // marginTop={16}
                    styleView={styles.inputHalf}
                  />
                  <FloatingInputApp
                    placeholder="Followup Fees"
                    value={values.followup_fees}
                    onChangeText={handleChange('followup_fees')}
                    onBlur={handleBlur('followup_fees')}
                    errorMessage={touched.followup_fees && errors.followup_fees}
                    // marginTop={16}
                    styleView={styles.inputHalf}
                  />
                </View>
              </Layout>

              {/* Consulting Timing Card */}
              <Layout style={styles.card}>
                <Text size={20} lineHeight={24} bold marginBottom={16}>
                  Consulting Timing
                </Text>

                <CheckboxButtonGroup
                  title="Consulting Days"
                  items={daysOfWeek}
                  selectedValues={SelectedDay}
                  onSelectionChange={setSelectedDay}
                  multiSelect={true}
                  testID="consulting-days-checkbox"
                  marginTop={scale(16)}
                />

                {/* Sessions for selected days */}
                {SelectedDay.length > 0 && (
                  <View style={styles.sessionsSection}>
                    <Text size={18} bold marginTop={24} marginBottom={16}>
                      Session Timings
                    </Text>
                    {SelectedDay.map(dayId => renderSessionsForDay(dayId))}
                  </View>
                )}
              </Layout>

              {/* Save Button */}
              <ButtonLinear
                title={
                  loading ? (
                    <ActivityIndicator color={Colors.White} />
                  ) : (
                    'Save Profile'
                  )
                }
                disabled={loading}
                style={styles.saveButton}
                onPress={handleSubmit}
                white
              />
            </>
          )}
        </Formik>
      </ScrollView>
    </Container>
  );
};

export default DoctorProfile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: scale(20),
  },
  card: {
    ...Theme.defaultcard,
    marginBottom: scale(16),
  },
  inputRow: {
    flexDirection: 'row',
    marginTop: scale(16),
    justifyContent: 'space-between',
  },
  inputHalf: {
    width: '48%',
  },
  profilePictureSection: {
    alignItems: 'center',
    marginBottom: scale(16),
  },
  profileImage: {
    width: scale(80),
    height: scale(80),
    borderRadius: scale(40),
    marginBottom: scale(10),
  },
  sectionLabel: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: Colors.Black,
    marginBottom: scale(8),
  },
  gendersMain: {
    marginTop: scale(15),
    marginBottom: scale(-2),
  },
  genders: {
    ...Theme.flexRow,
    ...Theme.center,
  },
  errorText: {
    color: Colors.Red,
    fontSize: scale.font(12),
    marginTop: scale(4),
    marginLeft: scale(4),
  },
  chipsContainer: {
    marginTop: scale(15),
  },
  chipsLabel: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: Colors.Black,
    marginBottom: scale(8),
  },
  chipsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.LogoColor,
    borderRadius: scale(20),
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
    marginBottom: scale(4),
  },
  chipText: {
    color: Colors.White,
    fontSize: scale.font(12),
    fontWeight: '500',
    marginRight: scale(6),
  },
  chipRemove: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: scale(10),
    width: scale(20),
    height: scale(20),
    justifyContent: 'center',
    alignItems: 'center',
  },
  fileSection: {
    marginTop: scale(8),
  },
  fileUploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.LogoColor,
    borderStyle: 'dashed',
    borderRadius: scale(8),
    paddingVertical: scale(16),
    paddingHorizontal: scale(12),
    backgroundColor: Colors.White,
  },
  fileUploadText: {
    marginLeft: scale(8),
    color: Colors.LogoColor,
    fontSize: scale.font(14),
    fontWeight: '500',
  },
  selectedFileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.White,
    borderRadius: scale(8),
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    marginTop: scale(8),
    borderLeftWidth: 3,
    borderLeftColor: Colors.LogoColor,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  selectedFileName: {
    flex: 1,
    marginLeft: scale(8),
    color: Colors.Black,
    fontSize: scale.font(14),
  },
  removeFileButton: {
    padding: scale(4),
    backgroundColor: '#fff0f0',
    borderRadius: scale(12),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: scale(12),
    marginTop: scale(16),
  },
  flex: {
    flex: 1,
  },
  switchRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderColor: '#ccc',
    paddingHorizontal: scale(10),
    paddingVertical: scale(0),
    borderRadius: scale(8),
  },
  saveButton: {
    marginTop: scale(24),
    marginBottom: scale(24),
  },
  // New styles for consulting sessions
  sessionsSection: {
    marginTop: scale(16),
  },
  daySessionsContainer: {
    marginBottom: scale(20),
    backgroundColor: '#f8f9fa',
    borderRadius: scale(8),
    padding: scale(5),
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(16),
  },
  addSessionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.White,
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
    borderRadius: scale(20),
    borderWidth: 1,
    borderColor: Colors.LogoColor,
  },
  sessionContainer: {
    backgroundColor: Colors.White,
    borderRadius: scale(8),
    padding: scale(16),
    marginBottom: scale(12),
    borderLeftWidth: 3,
    borderLeftColor: Colors.LogoColor,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(12),
  },
  deleteSessionButton: {
    backgroundColor: '#ffebee',
    padding: scale(8),
    borderRadius: scale(20),
  },
  timeInputsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: scale(5),
  },
  timeInputContainer: {
    flex: 1,
  },
});
