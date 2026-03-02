'use client';

import {useState, useEffect, useRef} from 'react';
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
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';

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
import {currentDate, calculateAge, prepareDropdownData} from '@utils/helper';
import ImageUpload from '@components/ImageUpload';
import AccordionCard from '@components/AccordionCard';

const step1ValidationSchema = Yup.object({
  first_name: Yup.string().required('First name is required'),
  last_name: Yup.string().required('Last name is required'),
});

// Step 1: Basic Information
const PatientStep1 = ({navigation, route}) => {
  const {
    updateFormData,
    formData,
    software_type = 1,
    settings,
    uniqNumberSetting,
    isEdit = false,
    patientId = null,
  } = route.params || {};
  const {setLoading, loading} = useLoading();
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
  const [step1Loading, setstep1Loading] = useState(false);
  const [profilePicture, setProfilePicture] = useState(null);

  const formRef = useRef(null);

  const [accordionStates, setAccordionStates] = useState({
    additionalInfo: false,
    idProof: false,
    department: true,
    leadSource: false,
  });

  const toggleAccordion = key => {
    setAccordionStates(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const toggleAllAccordions = () => {
    const allExpanded = Object.values(accordionStates).every(state => state);
    const newState = !allExpanded;
    setAccordionStates({
      additionalInfo: newState,
      idProof: newState,
      department: newState,
      leadSource: newState,
    });
  };

  // Fetch Countries on Component Mount
  useEffect(() => {
    const fetchformSettings = async () => {
      try {
        setstep1Loading(true);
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
      } catch (error) {
        console.error('Error fetching Setting:', error);
      } finally {
        setstep1Loading(false);
      }
    };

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

    fetchformSettings();
  }, []);

  const [selectedIdProofFile, setSelectedIdProofFile] = useState(null);

  const [error, setError] = useState('');

  const handleFileSelect = (file, error, setFieldValue) => {
    // console.log('File selected:', file);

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

  // Fetch States Based on Country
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

  // Handle city selection and auto-populate state and country
  const handleCitySelect = async (city, setFieldValue) => {
    setSelectedCity(city);
    setFieldValue('city_id', city.id);
    setFieldValue('city_name', city.name);

    // Fetch state and country based on selected city
    try {
      const locationData = await api.fetchLocationByCity(city.id);
      if (locationData && locationData.data && locationData.data.data) {
        const {state_id, country_id} = locationData.data.data;

        // Set country first to load states
        setFieldValue('country_id', country_id);
        await fetchStates(country_id);

        // Then set state
        setFieldValue('state_id', state_id);
      }
    } catch (error) {
      console.error('Error fetching location by city:', error);
    }
  };

  const OnDoctorByDepartment = async (department, setFieldValue) => {
    setFieldValue('department_id', department);
    setFieldValue('doctor_id', '');

    // Fetch state and country based on selected city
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
    {
      id: 1,
      title: 'Male',
      icon: 'male',
    },
    {
      id: 0,
      title: 'Female',
      icon: 'female',
    },
    {
      id: 2,
      title: 'Other',
      icon: 'transgender-alt',
    },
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

    // Update Formik's fields
    setFieldValue('hnr_name', value);

    if (genderData) {
      setFieldValue('gender', genderData);
    }

    // Optional: sync with global formData if needed
    updateFormData({
      title: value,
      ...(genderData ? {gender: genderData} : {}),
    });
  };

  const initialValues = {
    // Basic Information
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
    // district_id: formData?.district_id || '',
    country_code: (formData?.country_code ?? '91').toString(),
    mobile_no: formData?.mobile_no || '',
    other_country_code: (formData?.other_country_code ?? '91').toString(),
    wa_country_code: (formData?.wa_country_code ?? '91').toString(),
    wa_number: formData?.wa_number || '',
    other_number: formData?.other_number || '',
    email: formData?.email || '',
    occupation: formData?.occupation || '',
    marital_status: formData?.marital_status || '',
    annivarsary_date: formData?.annivarsary_date || '',
    organisation: formData?.organisation || '',
    unique_id: formData?.unique_id || '',
    case_unique_id: formData?.case_unique_id || '',
    daily_no: formData?.daily_no || '',
    monthly_no: formData?.monthly_no || '',
    yearly_no: formData?.yearly_no || '',

    // Additional Information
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
    photopath: formData?.photopath || '',
    photopath_delete: formData?.photopath_delete || '',

    // ID Proof
    id_proof: formData?.id_proof || '',
    id_proof_no: formData?.id_proof_no || '',
    id_proof_photo: formData?.id_proof_photo || '',
    id_proof_issue_date: formData?.id_proof_issue_date || '',
    id_proof_expiry_date: formData?.id_proof_expiry_date || '',

    // Department
    department_id: formData?.department_id || '',
    doctor_id: formData?.doctor_id || '',

    // Lead Source
    reference_from_id: formData?.reference_from_id || '',
    reference_more_info: formData?.reference_more_info || '',
    source_panel_id: formData?.source_panel_id || '',
    therapy: formData?.therapy || '',
    type: formData?.type || '',
  };
  const normId = v => (v == null ? '' : String(v));

  useEffect(() => {
    // Only run if editing and we have a country
    if (!isEdit || !formData) return;

    const cid = formData.country_id;
    const sid = formData.state_id;
    const cityId = formData.city_id;

    // wait until countries have loaded
    if (!countries.length || !cid) return;

    // 1) set country
    formRef.current?.setFieldValue('country_id', cid, false);

    // 2) fetch states, then set state
    (async () => {
      await fetchStates(cid);
      if (sid) {
        formRef.current?.setFieldValue('state_id', sid, false);

        // 3) fetch cities, then set city
        formRef.current?.setFieldValue('city_id', cityId, false);
      }
    })();
  }, [
    isEdit,
    formData?.country_id,
    formData?.state_id,
    formData?.city_id,
    countries.length,
  ]);

  const onSubmit = values => {
    values.name = [
      values.title,
      values.first_name,
      values.middle_name,
      values.last_name,
    ]
      .filter(Boolean)
      .join(' ');
    const merged = {...(formData || {}), ...values};
    if (updateFormData) {
      updateFormData(merged);
    }
    navigation.navigate('PatientStep2', {
      formData: merged,
      updateFormData,
      software_type,
    });
  };

  // Render fields based on software type
  const renderBasicInformation = (
    values,
    handleChange,
    handleBlur,
    setFieldValue,
    touched,
    errors,
  ) => {
    return (
      <>
        <Layout style={styles.card}>
          <Text size={20} lineHeight={24} bold marginBottom={16}>
            Basic Information
          </Text>

          {/* Registration Date - Common for all */}
          <FloatingDatePickerApp
            placeholder={'Registration Date'}
            value={values.registration_date}
            onChangeDate={date => setFieldValue('registration_date', date)}
            marginTop={5}
          />

          {/* Software Type 6 specific fields */}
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
                value={values.mobile}
                onChangeText={handleChange('mobile')}
                onBlur={handleBlur('mobile')}
              />
            </>
          )}

          {/* UHID and OPD fields for software types 1, 4 */}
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

          {/* Daily, Monthly, Yearly No fields for software type 4 */}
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

          {/* Fields for software types 1, 2, 3, 4, 5 */}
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
                  errorMessage={touched.first_name && errors.first_name}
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
                {/* <Text
                size={13}
                lineHeight={16}
                medium
                marginTop={24}
                marginRight={12}
                marginBottom={16}>
                Gender
              </Text> */}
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

              <CityAutocomplete
                title="City"
                marginTop={6}
                value={values.city_name}
                onSelectCity={city => handleCitySelect(city, setFieldValue)}
              />

              <FloatingDropdownApp
                placeholder="State"
                marginTop={10}
                data={states}
                containerStyle={styles.inputHalf}
                selectedValue={values.state_id}
                onValueChange={value => setFieldValue('state_id', value)}
                disabled={true} // Disabled because it's auto-populated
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
                disabled={true} // Disabled because it's auto-populated
              />

              {/* {software_type !== 6 && (
              <FloatingDropdownApp
                placeholder="District"
                marginTop={16}
                data={districts}
                selectedValue={values.district_id}
                onValueChange={value => setFieldValue('district_id', value)}
              />
            )} */}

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
                keyboardType="email-addressline1"
                marginTop={16}
                value={values.email}
                onChangeText={handleChange('email')}
                onBlur={handleBlur('email')}
              />

              <FloatingDropdownApp
                placeholder="Occupation"
                data={occupation}
                selectedValue={values.occupation}
                onValueChange={value => setFieldValue('occupation', value)}
                marginTop={16}
              />

              <FloatingDropdownApp
                placeholder="Marital Status"
                data={maritalstatus}
                selectedValue={values.marital_status}
                onValueChange={value => setFieldValue('marital_status', value)}
                marginTop={16}
              />
              {values.marital_status === 2 && (
                <FloatingDatePickerApp
                  placeholder={'Anniversary Date'}
                  value={values.annivarsary_date}
                  onChangeDate={date => setFieldValue('annivarsary_date', date)}
                  marginTop={16}
                />
              )}
            </>
          )}

          {/* Software Type 6 specific fields */}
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
                keyboardType="email-addressline1"
                marginTop={16}
                value={values.email}
                onChangeText={handleChange('email')}
                onBlur={handleBlur('email')}
              />
              <CityAutocomplete
                title="City"
                marginTop={10}
                value={values.city_name}
                onSelectCity={city => handleCitySelect(city, setFieldValue)}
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
                onValueChange={value => setFieldValue('therapy', value)}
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
        <Layout style={styles.card}>
          <Text size={20} lineHeight={24} bold marginBottom={16}>
            Profile Picture
          </Text>

          {/* Aadhar Card */}
          <ImageUpload
            title="Profile Picture"
            mode="single"
            value={values.photopath}
            onChange={file => setFieldValue('photopath', file)}
            onRemove={() => setFieldValue('photopath_delete', 1)}
          />
        </Layout>
      </>
    );
  };

  const renderAdditionalInformation = (
    values,
    handleChange,
    handleBlur,
    setFieldValue,
  ) => {
    // Only render for software types 1, 2, 3, 4, 5
    if (software_type === 6) return null;

    return (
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

        {/* Treatment Package fields for software types 2, 3, 5 */}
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
              onValueChange={value => setFieldValue('booking_status', value)}
              marginTop={16}
            />
            <View style={styles.inputRow}>
              <FloatingDatePickerApp
                placeholder={'Arrival Date'}
                styleView={styles.inputHalf}
                value={values.arrival_date}
                onChangeDate={date => setFieldValue('arrival_date', date)}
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
                onChangeDate={date => setFieldValue('departure_date', date)}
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
                trackColor={{false: '#D1D5DB', true: Colors.LogoColor}}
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
    );
  };

  const renderIdProof = (values, handleChange, handleBlur, setFieldValue) => {
    // Only render for software types 1, 2, 3, 4, 5
    if (software_type === 6) return null;

    return (
      <AccordionCard
        title="ID Proof"
        isExpanded={accordionStates.idProof}
        onToggle={() => toggleAccordion('idProof')}>
        <FloatingDropdownApp
          placeholder="ID Proof Type"
          data={idProofTypes}
          selectedValue={values.id_proof}
          onValueChange={value => setFieldValue('id_proof', value)}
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
            onChangeDate={date => setFieldValue('id_proof_issue_date', date)}
          />
          <FloatingDatePickerApp
            placeholder={'Expiry'}
            styleView={styles.inputHalf}
            value={values.id_proof_expiry_date}
            onChangeDate={date => setFieldValue('id_proof_expiry_date', date)}
          />
        </View>
      </AccordionCard>
    );
  };

  const renderDepartment = (
    values,
    handleChange,
    handleBlur,
    setFieldValue,
  ) => {
    // Only render for software types 1, 2, 3, 4, 5
    if (software_type === 6) return null;

    return (
      <AccordionCard
        title="Department"
        isExpanded={accordionStates.department}
        onToggle={() => toggleAccordion('department')}>
        {!step1Loading && (
          <FloatingDropdownApp
            placeholder="Consultation Department"
            data={departments}
            selectedValue={values.department_id}
            onValueChange={value => OnDoctorByDepartment(value, setFieldValue)}
            // onValueChange={value => setFieldValue('department_id', value)}
            marginTop={5}
          />
        )}

        <FloatingDropdownApp
          placeholder="Doctor"
          data={doctors}
          selectedValue={values.doctor_id}
          onValueChange={value => setFieldValue('doctor_id', value)}
          marginTop={16}
        />
      </AccordionCard>
    );
  };

  const renderLeadSource = (
    values,
    handleChange,
    handleBlur,
    setFieldValue,
  ) => {
    // Only render for software types 1, 2, 3, 4, 5
    if (software_type === 6) return null;

    return (
      <AccordionCard
        title="Lead Source"
        isExpanded={accordionStates.leadSource}
        onToggle={() => toggleAccordion('leadSource')}>
        <FloatingDropdownApp
          placeholder="Reference From"
          data={referencefroms}
          selectedValue={values.reference_from_id}
          onValueChange={value => setFieldValue('reference_from_id', value)}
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
          onValueChange={value => setFieldValue('source_panel_id', value)}
          marginTop={16}
        />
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
            initialValues={initialValues}
            validationSchema={step1ValidationSchema}
            enableReinitialize
            innerRef={formRef}
            onSubmit={onSubmit}>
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
                {/* {software_type !== 6 && (
                  <View style={styles.accordionControlContainer}>
                    <ButtonLinear
                      white
                      title={
                        Object.values(accordionStates).every(state => state)
                          ? 'Collapse All'
                          : 'Expand All'
                      }
                      onPress={toggleAllAccordions}
                      style={styles.accordionControlButton}
                    />
                  </View>
                )} */}

                {renderBasicInformation(
                  values,
                  handleChange,
                  handleBlur,
                  setFieldValue,
                  touched,
                  errors,
                )}
                {settings?.additional_info &&
                  renderAdditionalInformation(
                    values,
                    handleChange,
                    handleBlur,
                    setFieldValue,
                  )}
                {settings?.id_proof &&
                  renderIdProof(
                    values,
                    handleChange,
                    handleBlur,
                    setFieldValue,
                  )}
                {settings?.department &&
                  !isEdit &&
                  renderDepartment(
                    values,
                    handleChange,
                    handleBlur,
                    setFieldValue,
                  )}
                {settings?.load_source &&
                  renderLeadSource(
                    values,
                    handleChange,
                    handleBlur,
                    setFieldValue,
                  )}

                <ButtonLinear
                  white
                  title={'Continue'}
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

export default PatientStep1;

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
    // marginRight: 60,
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: scale(8),
  },
  profileImage: {
    width: scale(80),
    height: scale(80),
    borderRadius: scale(40),
    marginBottom: scale(10),
  },
  accordionControlContainer: {
    marginBottom: scale(16),
  },
  accordionControlButton: {
    marginTop: scale(8),
  },
});
