import React, {
  useRef,
  useState,
  useEffect,
  useLayoutEffect,
  useContext,
} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  ActivityIndicator,
  Image,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import DocumentPicker from 'react-native-document-picker';
import Container from '@components/Layout/Container';
import FloatingInputApp from '@components/FloatingInputApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import GenderItem from '@components/UpdateProfile/BasicInformation/GenderItem';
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
import {smartNavigate} from '@configs/NavigationService';

// Gender options for GenderItem component
const GENDERS = [
  {
    id: 'M',
    title: 'Male',
    icon: 'male',
  },
  {
    id: 'F',
    title: 'Female',
    icon: 'female',
  },
  {
    id: 'N/A',
    title: 'Other',
    icon: 'transgender-alt',
  },
];

const activeStatus = [
  {id: 1, name: 'Active'},
  {id: 0, name: 'Inactive'},
];

const yesNo = [
  {id: 1, name: 'Yes'},
  {id: 0, name: 'No'},
];

const MyProfile = ({route, navigation}) => {
  useCustomBack(Routes.AccountStack);
  const {user, updateUser} = useContext(AuthContext);
  // const {userId, mode = 'add', userData = null} = route?.params || {};

  const [signatureFile, setSignatureFile] = useState(null);
  const [aadharFile, setAadharFile] = useState(null);
  const [panFile, setPanFile] = useState(null);
  const [profilePicture, setProfilePicture] = useState(null);
  const [loading, setLoading] = useState(false);
  const userId = user?.id;
  const mode = userId ? 'edit' : 'add';
  const userData = user;

  const validationSchema = Yup.object().shape({
    first_name: Yup.string().required('First name is required'),
    last_name: Yup.string().required('Last name is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    mobile_no: Yup.string()
      .matches(/^[+]?[1-9]\d{1,14}$/, 'Invalid mobile number')
      .required('Mobile number is required'),
    gender: Yup.string().required('Gender is required'),
  });

  const [initialValues, setInitialValues] = useState({
    first_name: userData?.first_name || '',
    last_name: userData?.last_name || '',
    email: userData?.email || '',
    mobile_no: userData?.mobile_no || '',
    gender: userData?.gender || '',
    signature_name: userData?.signature_name || '',
    signature_file: '',
    adharcard_no: userData?.adharcard_no || '',
    adharcard_file: '',
    pancard_no: userData?.pancard_no || '',
    status: userData?.status || true,
    pancard_file: '',
    profile_picture: '',
  });

  useLayoutEffect(() => {
    navigation.setOptions({
      title: mode === 'edit' ? 'My Profile' : 'My Profile',
    });
  }, [navigation, mode]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (mode === 'edit' && userData) {
          setInitialValues({
            ...initialValues,
            first_name: userData?.first_name,
            last_name: userData?.last_name,
            email: userData?.email,
            mobile_no: userData?.mobile_no,
            gender: userData?.gender,
          });
        }
      } catch (e) {
        console.log('Error fetching data:', e);
      }
    };
    fetchData();
  }, []);

  const handleSubmitForm = async (values, setFieldError) => {
    try {
      setLoading(true);
      const formData = new FormData();
      Object.keys(values).forEach(key => {
        if (key === 'signature_file' && values[key]) {
          formData.append('signature_file', values[key]);
        } else if (key === 'adharcard_file' && values[key]) {
          formData.append('adharcard_file', values[key]);
        } else if (key === 'pancard_file' && values[key]) {
          formData.append('pancard_file', values[key]);
        } else if (key === 'profile_picture' && values[key]) {
          formData.append('profile_picture', values[key]);
        } else {
          formData.append(key, values[key]);
        }
      });
      formData.append('profile_update', 1);
      formData.append('status', userData?.status);
      formData.append('has_software_access', userData?.has_software_access);
      // console.log('Form Data:', formData);
      if (userId) {
        const response = await api.updateUser(userId, formData);
        if (response.status === 200) {
          AlertSuccess(
            'Success',
            response.data.message || 'Profile updated successfully',
          );
          // console.log('User updated:', response.data.data);
          await updateUser(response.data.data);
        }
      }
      smartNavigate(Routes.AccountStack);
    } catch (error) {
      // console.log('Error saving user:', error);
      const isHandled = formValidationhandler(error, setFieldError, false);
      if (!isHandled) {
        AlertError('Error', 'Something went wrong ' + error.message);
      }
      // Alert.alert('Error', 'Failed to save user');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectFile = async (fileType, setFieldValue, setFileState) => {
    try {
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.images, DocumentPicker.types.pdf],
        allowMultiSelection: false,
      });

      if (result && result[0]) {
        setFileState(result[0]);
        setFieldValue(fileType, result[0]);
      }
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        console.log('User cancelled file picker');
      } else {
        Alert.alert('Error', 'Failed to select file');
      }
    }
  };

  // const handleDepartmentChange = (departmentId, setFieldValue) => {
  //   setFieldValue('department_id', departmentId);
  //   // Reset sub-departments when department changes
  //   setFieldValue('sub_department_id', []);
  //   setSelectedSubDepartments([]);
  // };

  const FileUploadSection = ({title, file, onPress, onRemove}) => (
    <View style={styles.fileSection}>
      <TouchableOpacity style={styles.fileUploadButton} onPress={onPress}>
        <Feather name="upload" size={20} color={Colors.LogoColor} />
        <Text style={styles.fileUploadText}>
          {file ? file.name : `Upload ${title}`}
        </Text>
      </TouchableOpacity>

      {file && (
        <View style={styles.selectedFileContainer}>
          <Feather name="file" size={16} color={Colors.LogoColor} />
          <Text style={styles.selectedFileName}>{file.name}</Text>
          <TouchableOpacity onPress={onRemove} style={styles.removeFileButton}>
            <Feather name="x" size={16} color={Colors.Red} />
          </TouchableOpacity>
        </View>
      )}
    </View>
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
                <Text size={20} lineHeight={24} bold marginBottom={16}>
                  Basic Information
                </Text>

                {/* First Name & Last Name */}
                <View style={styles.inputRow}>
                  <View style={styles.inputHalf}>
                    <FloatingInputApp
                      placeholder="First Name"
                      value={values.first_name}
                      onChangeText={handleChange('first_name')}
                      onBlur={handleBlur('first_name')}
                      errorMessage={touched.first_name && errors.first_name}
                    />
                  </View>
                  <View style={styles.inputHalf}>
                    <FloatingInputApp
                      placeholder="Last Name"
                      value={values.last_name}
                      onChangeText={handleChange('last_name')}
                      onBlur={handleBlur('last_name')}
                      errorMessage={touched.last_name && errors.last_name}
                    />
                  </View>
                </View>

                {/* Email */}
                <FloatingInputApp
                  placeholder="Email Address"
                  value={values.email}
                  onChangeText={handleChange('email')}
                  onBlur={handleBlur('email')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  errorMessage={touched.email && errors.email}
                  marginTop={16}
                />

                {/* Mobile Number */}
                <FloatingInputApp
                  placeholder="Mobile Number"
                  value={values.mobile_no}
                  onChangeText={handleChange('mobile_no')}
                  onBlur={handleBlur('mobile_no')}
                  keyboardType="phone-pad"
                  errorMessage={touched.mobile_no && errors.mobile_no}
                  marginTop={16}
                />

                {/* Gender Selection */}
                <View style={styles.gendersMain}>
                  <Text
                    size={13}
                    lineHeight={16}
                    medium
                    marginTop={24}
                    marginBottom={16}>
                    Gender
                  </Text>
                  <View style={styles.genders}>
                    {GENDERS.map((item, index) => (
                      <GenderItem
                        key={item.id.toString()}
                        {...item}
                        isChoose={item.id === values.gender}
                        isLastItem={index === GENDERS.length - 1}
                        onPress={() => setFieldValue('gender', item.id)}
                      />
                    ))}
                  </View>
                </View>
                {touched.gender && errors.gender && (
                  <Text style={styles.errorText}>{errors.gender}</Text>
                )}
              </Layout>

              <Layout style={styles.card}>
                <Text size={20} lineHeight={24} bold marginBottom={16}>
                  Profile Picture
                </Text>

                {/* Aadhar Card */}
                {profilePicture && profilePicture.uri && (
                  <Image
                    source={{uri: profilePicture.uri}}
                    style={styles.profileImage}
                  />
                )}
                <FileUploadSection
                  title="Profile Picture"
                  file={profilePicture}
                  onPress={() =>
                    handleSelectFile(
                      'profile_picture',
                      setFieldValue,
                      setProfilePicture,
                    )
                  }
                  onRemove={() => {
                    setProfilePicture(null);
                    setFieldValue('profile_picture', null);
                  }}
                />
              </Layout>

              {/* Document Information Card */}
              <Layout style={styles.card}>
                <Text size={20} lineHeight={24} bold marginBottom={16}>
                  Document Information
                </Text>

                {/* Aadhar Card */}
                <Text style={styles.sectionLabel}>Aadhar Card</Text>
                <FloatingInputApp
                  placeholder="Aadhar Number"
                  value={values.adharcard_no}
                  onChangeText={handleChange('adharcard_no')}
                  onBlur={handleBlur('adharcard_no')}
                  keyboardType="numeric"
                  maxLength={12}
                  errorMessage={touched.adharcard_no && errors.adharcard_no}
                  marginTop={5}
                />
                <FileUploadSection
                  title="Aadhar Card"
                  file={aadharFile}
                  onPress={() =>
                    handleSelectFile(
                      'adharcard_file',
                      setFieldValue,
                      setAadharFile,
                    )
                  }
                  onRemove={() => {
                    setAadharFile(null);
                    setFieldValue('adharcard_file', null);
                  }}
                />

                {/* PAN Card */}
                <Text style={[styles.sectionLabel, {marginTop: scale(20)}]}>
                  PAN Card
                </Text>
                <FloatingInputApp
                  placeholder="PAN Number"
                  value={values.pancard_no}
                  onChangeText={handleChange('pancard_no')}
                  onBlur={handleBlur('pancard_no')}
                  autoCapitalize="characters"
                  maxLength={10}
                  errorMessage={touched.pancard_no && errors.pancard_no}
                  marginTop={5}
                />
                <FileUploadSection
                  title="PAN Card"
                  file={panFile}
                  onPress={() =>
                    handleSelectFile('pancard_file', setFieldValue, setPanFile)
                  }
                  onRemove={() => {
                    setPanFile(null);
                    setFieldValue('pancard_file', null);
                  }}
                />
              </Layout>

              {/* Signature Information Card */}
              <Layout style={styles.card}>
                <Text size={20} lineHeight={24} bold marginBottom={16}>
                  Signature Information
                </Text>

                {/* Signature Name */}
                <FloatingInputApp
                  placeholder="Signature Name"
                  value={values.signature_name}
                  onChangeText={handleChange('signature_name')}
                  onBlur={handleBlur('signature_name')}
                  errorMessage={touched.signature_name && errors.signature_name}
                  marginTop={5}
                />

                {/* Signature File */}
                <FileUploadSection
                  title="Signature"
                  file={signatureFile}
                  onPress={() =>
                    handleSelectFile(
                      'signature_file',
                      setFieldValue,
                      setSignatureFile,
                    )
                  }
                  onRemove={() => {
                    setSignatureFile(null);
                    setFieldValue('signature_file', null);
                  }}
                />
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

export default MyProfile;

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
});
