'use client';

import {useState, useEffect} from 'react';
import {View, StyleSheet, ScrollView, Image, Switch} from 'react-native';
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

const step1ValidationSchema = Yup.object({
  name: Yup.string().required('Name is required'),
});

// Step 1: Basic Information
const PatientStep1 = ({navigation, route}) => {
  const {updateFormData, formData, software_type = 1} = route.params || {};
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [idProofTypes, setIdProofTypes] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [sourcePanels, setSourcePanels] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const [attendant, setAttendant] = useState(false);
  const [bookingStatuses, setBookingStatuses] = useState([]);
  const [therapies, setTherapies] = useState([]);
  const [billTypes, setBillTypes] = useState([]);

  // Fetch Countries on Component Mount
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await api.country();
        setCountries(response.data.data);
      } catch (error) {
        console.error('Error fetching country:', error);
      }
    };

    // Mock data for dropdowns
    setCategories([
      {id: '1', name: 'General'},
      {id: '2', name: 'OBC'},
      {id: '3', name: 'SC'},
      {id: '4', name: 'ST'},
    ]);

    setIdProofTypes([
      {id: '1', name: 'Aadhar Card'},
      {id: '2', name: 'PAN Card'},
      {id: '3', name: 'Driving License'},
      {id: '4', name: 'Passport'},
    ]);

    setDepartments([
      {id: '1', name: 'Cardiology'},
      {id: '2', name: 'Neurology'},
      {id: '3', name: 'Orthopedics'},
      {id: '4', name: 'Pediatrics'},
    ]);

    setDoctors([
      {id: '1', name: 'Dr. John Smith'},
      {id: '2', name: 'Dr. Sarah Johnson'},
      {id: '3', name: 'Dr. Michael Brown'},
    ]);

    setSourcePanels([
      {id: '1', name: 'Website'},
      {id: '2', name: 'Social Media'},
      {id: '3', name: 'Referral'},
      {id: '4', name: 'Walk-in'},
    ]);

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

    fetchCountries();
  }, []);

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
  ];

  const initialValues = {
    // Basic Information
    registration_date: formData?.registration_date || '',
    name: formData?.name || '',
    birthday: formData?.birthday || '',
    age: formData?.age || '',
    gender: formData?.gender || {id: 1, title: 'Male', icon: 'male'},
    address: formData?.address || '',
    city_id: formData?.city_id || '',
    city_name: formData?.city_name || '',
    state_id: formData?.state_id || '',
    country_id: formData?.country_id || '',
    area: formData?.area || '',
    pincode: formData?.pincode || '',
    district_id: formData?.district_id || '',
    mobile: formData?.mobile || '',
    other_mobile: formData?.other_mobile || '',
    email: formData?.email || '',
    occupation: formData?.occupation || '',
    marital_status: formData?.marital_status || '',
    organisation: formData?.organisation || '',
    uhid_no: formData?.uhid_no || '',
    opd_no: formData?.opd_no || '',
    daily_no: formData?.daily_no || '',
    monthly_no: formData?.monthly_no || '',
    yearly_no: formData?.yearly_no || '',

    // Additional Information
    category_id: formData?.category_id || '',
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

    // ID Proof
    id_proof_type: formData?.id_proof_type || '',
    id_proof_no: formData?.id_proof_no || '',
    id_proof_photo: formData?.id_proof_photo || '',
    id_issue_date: formData?.id_issue_date || '',
    id_expiry_date: formData?.id_expiry_date || '',

    // Department
    consultation_dept: formData?.consultation_dept || '',
    doctor: formData?.doctor || '',

    // Lead Source
    reference_from: formData?.reference_from || '',
    source_panel: formData?.source_panel || '',
    therapy: formData?.therapy || '',
    type: formData?.type || '',
  };

  const onSubmit = values => {
    if (updateFormData) {
      updateFormData(values);
    }
    navigation.navigate('PatientStep2', {
      formData: values,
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
      <View style={styles.card}>
        <Text size={20} lineHeight={24} bold marginBottom={16}>
          Basic Information
        </Text>

        {/* Registration Date - Common for all */}
        <FloatingInputApp
          placeholder={'Registration Date'}
          value={values.registration_date}
          onChangeText={handleChange('registration_date')}
          onBlur={handleBlur('registration_date')}
          marginTop={16}
          iconLeft={
            <Image
              source={require('images/ic_calendar.png')}
              style={Theme.icons}
            />
          }
          isShowIconLeft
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

        {/* Fields for software types 1, 2, 3, 4, 5 */}
        {software_type !== 6 && (
          <>
            <FloatingInputApp
              placeholder={'Name'}
              value={values.name}
              onChangeText={handleChange('name')}
              onBlur={handleBlur('name')}
              errorMessage={touched.name && errors.name}
              marginTop={16}
            />

            <View style={styles.inputRow}>
              <FloatingInputApp
                placeholder={'Birthday'}
                value={values.birthday}
                styleView={styles.inputHalf}
                onChangeText={handleChange('birthday')}
                onBlur={handleBlur('birthday')}
                iconLeft={
                  <Image
                    source={require('images/ic_calendar.png')}
                    style={Theme.icons}
                  />
                }
                isShowIconLeft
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

            <Text
              size={13}
              lineHeight={16}
              medium
              marginTop={24}
              marginBottom={16}>
              Gender
            </Text>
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

            <FloatingInputApp
              placeholder={'Address'}
              marginTop={24}
              value={values.address}
              onChangeText={handleChange('address')}
              onBlur={handleBlur('address')}
              iconLeft={
                <Image
                  source={require('images/ic_pin_map.png')}
                  style={Theme.icons}
                />
              }
              isShowIconLeft
            />

            <CityAutocomplete
              title="City"
              marginTop={10}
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

            {software_type !== 6 && (
              <FloatingDropdownApp
                placeholder="District"
                marginTop={16}
                data={districts}
                selectedValue={values.district_id}
                onValueChange={value => setFieldValue('district_id', value)}
              />
            )}

            <FloatingInputApp
              placeholder={'Mobile'}
              keyboardType="phone-pad"
              marginTop={16}
              value={values.mobile}
              onChangeText={handleChange('mobile')}
              onBlur={handleBlur('mobile')}
            />

            <FloatingInputApp
              placeholder={'Other Mobile'}
              keyboardType="phone-pad"
              marginTop={16}
              value={values.other_mobile}
              onChangeText={handleChange('other_mobile')}
              onBlur={handleBlur('other_mobile')}
            />

            <FloatingInputApp
              placeholder={'Email'}
              keyboardType="email-address"
              marginTop={16}
              value={values.email}
              onChangeText={handleChange('email')}
              onBlur={handleBlur('email')}
            />

            <FloatingInputApp
              placeholder={'Occupation'}
              marginTop={16}
              value={values.occupation}
              onChangeText={handleChange('occupation')}
              onBlur={handleBlur('occupation')}
            />

            <FloatingInputApp
              placeholder={'Marital Status'}
              marginTop={16}
              value={values.marital_status}
              onChangeText={handleChange('marital_status')}
              onBlur={handleBlur('marital_status')}
            />

            <FloatingInputApp
              placeholder={'Organisation'}
              marginTop={16}
              value={values.organisation}
              onChangeText={handleChange('organisation')}
              onBlur={handleBlur('organisation')}
            />
          </>
        )}

        {/* UHID and OPD fields for software types 1, 4 */}
        {(software_type === 1 || software_type === 4) && (
          <View style={styles.inputRow}>
            <FloatingInputApp
              placeholder={'UHID No'}
              styleView={styles.inputHalf}
              value={values.uhid_no}
              onChangeText={handleChange('uhid_no')}
              onBlur={handleBlur('uhid_no')}
            />
            <FloatingInputApp
              placeholder={'OPD No'}
              styleView={styles.inputHalf}
              value={values.opd_no}
              onChangeText={handleChange('opd_no')}
              onBlur={handleBlur('opd_no')}
            />
          </View>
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
              keyboardType="email-address"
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
            <FloatingInputApp
              placeholder={'Reference From'}
              value={values.reference_from}
              onChangeText={handleChange('reference_from')}
              onBlur={handleBlur('reference_from')}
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
      </View>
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
      <View style={styles.card}>
        <Text size={20} lineHeight={24} bold marginBottom={16}>
          Additional Information
        </Text>

        <FloatingDropdownApp
          placeholder="Category"
          data={categories}
          selectedValue={values.category_id}
          onValueChange={value => setFieldValue('category_id', value)}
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
              <FloatingInputApp
                placeholder={'Arrival Date'}
                styleView={styles.inputHalf}
                value={values.arrival_date}
                onChangeText={handleChange('arrival_date')}
                onBlur={handleBlur('arrival_date')}
                iconLeft={
                  <Image
                    source={require('images/ic_calendar.png')}
                    style={Theme.icons}
                  />
                }
                isShowIconLeft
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
              <FloatingInputApp
                placeholder={'Departure Date'}
                styleView={styles.inputHalf}
                value={values.departure_date}
                onChangeText={handleChange('departure_date')}
                onBlur={handleBlur('departure_date')}
                iconLeft={
                  <Image
                    source={require('images/ic_calendar.png')}
                    style={Theme.icons}
                  />
                }
                isShowIconLeft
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
      </View>
    );
  };

  const renderIdProof = (values, handleChange, handleBlur, setFieldValue) => {
    // Only render for software types 1, 2, 3, 4, 5
    if (software_type === 6) return null;

    return (
      <View style={styles.card}>
        <Text size={20} lineHeight={24} bold marginBottom={16}>
          ID Proof
        </Text>

        <FloatingDropdownApp
          placeholder="ID Proof Type"
          data={idProofTypes}
          selectedValue={values.id_proof_type}
          onValueChange={value => setFieldValue('id_proof_type', value)}
          marginTop={16}
        />

        <FloatingInputApp
          placeholder={'ID Proof No'}
          marginTop={16}
          value={values.id_proof_no}
          onChangeText={handleChange('id_proof_no')}
          onBlur={handleBlur('id_proof_no')}
        />

        <FloatingInputApp
          placeholder={'ID Proof Photo'}
          marginTop={16}
          value={values.id_proof_photo}
          onChangeText={handleChange('id_proof_photo')}
          onBlur={handleBlur('id_proof_photo')}
        />

        <View style={styles.inputRow}>
          <FloatingInputApp
            placeholder={'Date of Issue'}
            styleView={styles.inputHalf}
            value={values.id_issue_date}
            onChangeText={handleChange('id_issue_date')}
            onBlur={handleBlur('id_issue_date')}
            iconLeft={
              <Image
                source={require('images/ic_calendar.png')}
                style={Theme.icons}
              />
            }
            isShowIconLeft
          />
          <FloatingInputApp
            placeholder={'Expiry Date'}
            styleView={styles.inputHalf}
            value={values.id_expiry_date}
            onChangeText={handleChange('id_expiry_date')}
            onBlur={handleBlur('id_expiry_date')}
            iconLeft={
              <Image
                source={require('images/ic_calendar.png')}
                style={Theme.icons}
              />
            }
            isShowIconLeft
          />
        </View>
      </View>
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
      <View style={styles.card}>
        <Text size={20} lineHeight={24} bold marginBottom={16}>
          Department
        </Text>

        <FloatingDropdownApp
          placeholder="Consultation Department"
          data={departments}
          selectedValue={values.consultation_dept}
          onValueChange={value => setFieldValue('consultation_dept', value)}
        />

        <FloatingDropdownApp
          placeholder="Doctor"
          data={doctors}
          selectedValue={values.doctor}
          onValueChange={value => setFieldValue('doctor', value)}
          marginTop={16}
        />
      </View>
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
      <View style={styles.card}>
        <Text size={20} lineHeight={24} bold marginBottom={16}>
          Lead Source
        </Text>

        <FloatingInputApp
          placeholder={'Reference From'}
          value={values.reference_from}
          onChangeText={handleChange('reference_from')}
          onBlur={handleBlur('reference_from')}
        />

        <FloatingDropdownApp
          placeholder="Source Panel"
          data={sourcePanels}
          selectedValue={values.source_panel}
          onValueChange={value => setFieldValue('source_panel', value)}
          marginTop={16}
        />
      </View>
    );
  };

  return (
    <Container style={styles.container}>
      <Formik
        initialValues={initialValues}
        validationSchema={step1ValidationSchema}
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
            {renderBasicInformation(
              values,
              handleChange,
              handleBlur,
              setFieldValue,
              touched,
              errors,
            )}
            {renderAdditionalInformation(
              values,
              handleChange,
              handleBlur,
              setFieldValue,
            )}
            {renderIdProof(values, handleChange, handleBlur, setFieldValue)}
            {renderDepartment(values, handleChange, handleBlur, setFieldValue)}
            {renderLeadSource(values, handleChange, handleBlur, setFieldValue)}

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
    ...Theme.card,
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
  genders: {
    ...Theme.flexRow,
    ...Theme.center,
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: scale(8),
  },
});
