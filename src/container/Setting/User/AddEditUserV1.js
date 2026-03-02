import React, {useRef, useState, useEffect, useLayoutEffect} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import DocumentPicker from 'react-native-document-picker';
import Container from '@components/Layout/Container';
import FloatingInputApp from '@components/FloatingInputApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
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

const validationSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  mobile_no: Yup.string()
    .matches(/^[+]?[1-9]\d{1,14}$/, 'Invalid mobile number')
    .required('Mobile number is required'),
  password: Yup.string()
    .min(3, 'Password must be at least 6 characters')
    .required('Password is required'),
  confirm_password: Yup.string()
    .oneOf([Yup.ref('password'), null], 'Passwords must match')
    .required('Confirm password is required'),
  gender: Yup.string().required('Gender is required'),
  department_id: Yup.string().required('Department is required'),
  signature_name: Yup.string().required('Signature name is required'),
});

const AddEditUser = ({route, navigation}) => {
  useCustomBack(Routes.setting.UserList);
  const {userId, mode = 'add', userData = null} = route?.params || {};
  const [selectedSubDepartments, setSelectedSubDepartments] = useState([]);
  const [signatureFile, setSignatureFile] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [subDepartments, setSubDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const mapSubDepartments = data => {
    if (Array.isArray(data?.subdepartment)) {
      return data.subdepartment.map(d => d.doctor_department_id);
    }
    if (Array.isArray(data?.sub_departments)) {
      return data.sub_departments.map(d => d.id);
    }
    return [];
  };
  const [initialValues, setInitialValues] = useState({
    name: userData?.name || '',
    email: userData?.email || '',
    mobile_no: userData?.mobile_no || '',
    password: '',
    confirm_password: '',
    gender: userData?.gender || '',
    department_id: Number(userData?.department_id || ''),
    sub_department_id:
      userData?.sub_department_id || mapSubDepartments(userData),
    signature_name: userData?.signature_name || '',
    signature_file: null,
  });

  useLayoutEffect(() => {
    navigation.setOptions({
      title: mode === 'edit' ? 'Edit User' : 'Add User',
    });
  }, [navigation, mode]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const promises = [
          api.departmentList(),
          api.consultationDepartmentList(),
        ];
        if (mode === 'edit' && userId && !userData) {
          promises.push(api.userDetail(userId));
        }
        const [deptRes, subRes, userRes] = await Promise.all(promises);
        if (deptRes.status === 200) {
          setDepartments(deptRes.data.data || []);
        }
        if (subRes.status === 200) {
          setSubDepartments(subRes.data.data || []);
        }
        if (userRes && userRes.status === 200) {
          const u = userRes.data.data || {};
          setInitialValues(prev => ({
            ...prev,
            name: u.name || '',
            email: u.email || '',
            mobile_no: u.mobile_no || '',
            gender: u.gender || '',
            department_id: Number(u.department_id),
            sub_department_id: u.sub_department_id || mapSubDepartments(u),
            signature_name: u.signature_name || '',
          }));
          if (Array.isArray(u.subdepartment)) {
            setSelectedSubDepartments(
              u.subdepartment.map(sd => ({
                id: sd.doctor_department?.id ?? sd.doctor_department_id,
                name: sd.doctor_department?.name || '',
              })),
            );
          } else if (Array.isArray(u.sub_departments)) {
            setSelectedSubDepartments(u.sub_departments);
          }
        } else if (userData) {
          if (Array.isArray(userData.subdepartment)) {
            setSelectedSubDepartments(
              userData.subdepartment.map(sd => ({
                id: sd.doctor_department?.id ?? sd.doctor_department_id,
                name: sd.doctor_department?.name || '',
              })),
            );
          } else if (Array.isArray(userData.sub_departments)) {
            setSelectedSubDepartments(userData.sub_departments);
          }
        }
      } catch (error) {
        console.error('Error fetching dropdown data:', error);
      }
    };
    fetchData();
  }, []);

  const handleSubmitForm = async values => {
    try {
      setLoading(true);
      const formData = new FormData();
      Object.keys(values).forEach(key => {
        if (key === 'sub_department_id') {
          values[key].forEach(item =>
            formData.append('sub_department_id[]', item),
          );
        } else if (key === 'signature_file' && values[key]) {
          formData.append('signature_file', values[key]);
        } else {
          formData.append(key, values[key]);
        }
      });

      if (mode === 'edit' && userId) {
        await api.updateUser(userId, formData);
        AlertSuccess('Success', 'User updated successfully!');
      } else {
        await api.createUser(formData);
        AlertSuccess('Success', 'User saved successfully!');
      }
      navigation.navigate(Routes.setting.UserList);
    } catch (error) {
      console.error('Error saving user:', error);
      Alert.alert('Error', 'Failed to save user');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSubDepartment = (subDeptId, values, setFieldValue) => {
    const currentSubDepts = values.sub_department_id || [];
    const exists = currentSubDepts.includes(subDeptId);

    if (!exists) {
      const newSubDepts = [...currentSubDepts, subDeptId];
      setFieldValue('sub_department_id', newSubDepts);

      const subDept = subDepartments.find(dept => dept.id === subDeptId);
      if (subDept) {
        const newSelectedSubDepts = [...selectedSubDepartments, subDept];
        setSelectedSubDepartments(newSelectedSubDepts);
      }
    }
  };

  const handleRemoveSubDepartment = (subDeptId, values, setFieldValue) => {
    const filteredSubDepts = values.sub_department_id.filter(
      id => id !== subDeptId,
    );
    setFieldValue('sub_department_id', filteredSubDepts);

    const filteredSelected = selectedSubDepartments.filter(
      dept => dept.id !== subDeptId,
    );
    setSelectedSubDepartments(filteredSelected);
  };

  const handleSelectSignatureFile = async setFieldValue => {
    try {
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.images],
        allowMultiSelection: false,
      });

      if (result && result[0]) {
        setSignatureFile(result[0]);
        setFieldValue('signature_file', result[0]);
      }
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        console.log('User cancelled file picker');
      } else {
        Alert.alert('Error', 'Failed to select file');
      }
    }
  };

  const handleDepartmentChange = (departmentId, setFieldValue) => {
    setFieldValue('department_id', departmentId);
    // Reset sub-departments when department changes
    setFieldValue('sub_department_id', []);
    setSelectedSubDepartments([]);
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
          onSubmit={handleSubmitForm}>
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

                {/* Name */}
                <FloatingInputApp
                  placeholder="Full Name"
                  value={values.name}
                  onChangeText={handleChange('name')}
                  onBlur={handleBlur('name')}
                  errorMessage={touched.name && errors.name}
                  marginTop={5}
                />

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

                {/* Password & Confirm Password */}
                <FloatingInputApp
                  placeholder="Password"
                  value={values.password}
                  onChangeText={handleChange('password')}
                  onBlur={handleBlur('password')}
                  secureTextEntry
                  marginTop={16}
                  errorMessage={touched.password && errors.password}
                />
                <FloatingInputApp
                  placeholder="Confirm Password"
                  value={values.confirm_password}
                  onChangeText={handleChange('confirm_password')}
                  onBlur={handleBlur('confirm_password')}
                  secureTextEntry
                  marginTop={16}
                  errorMessage={
                    touched.confirm_password && errors.confirm_password
                  }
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

              {/* Department Information Card */}
              <Layout style={styles.card}>
                <Text size={20} lineHeight={24} bold marginBottom={16}>
                  Department Information
                </Text>

                {/* Department Dropdown */}
                <FloatingDropdownApp
                  placeholder="Select Department"
                  data={departments}
                  selectedValue={values.department_id}
                  onValueChange={value =>
                    handleDepartmentChange(value, setFieldValue)
                  }
                  errorMessage={touched.department_id && errors.department_id}
                  marginTop={5}
                />

                {/* Sub-Department Dropdown */}
                {values.department_id === 2 && (
                  <>
                    <FloatingDropdownApp
                      placeholder="Select Sub-Department"
                      data={subDepartments}
                      selectedValue=""
                      onValueChange={value =>
                        handleSelectSubDepartment(value, values, setFieldValue)
                      }
                      marginTop={16}
                    />

                    {/* Selected Sub-Departments Chips */}
                    {selectedSubDepartments.length > 0 && (
                      <View style={styles.chipsContainer}>
                        <Text style={styles.chipsLabel}>
                          Selected Sub-Departments:
                        </Text>
                        <View style={styles.chipsWrapper}>
                          {selectedSubDepartments.map(subDept => (
                            <View key={subDept.id} style={styles.chip}>
                              <Text style={styles.chipText}>
                                {subDept.name}
                              </Text>
                              <TouchableOpacity
                                onPress={() =>
                                  handleRemoveSubDepartment(
                                    subDept.id,
                                    values,
                                    setFieldValue,
                                  )
                                }
                                style={styles.chipRemove}>
                                <Feather
                                  name="x"
                                  size={14}
                                  color={Colors.White}
                                />
                              </TouchableOpacity>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                  </>
                )}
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
                <TouchableOpacity
                  style={styles.fileUploadButton}
                  onPress={() => handleSelectSignatureFile(setFieldValue)}>
                  <Feather name="upload" size={20} color={Colors.LogoColor} />
                  <Text style={styles.fileUploadText}>
                    {signatureFile
                      ? signatureFile.name
                      : 'Upload Signature File'}
                  </Text>
                </TouchableOpacity>

                {signatureFile && (
                  <View style={styles.selectedFileContainer}>
                    <Feather name="file" size={16} color={Colors.LogoColor} />
                    <Text style={styles.selectedFileName}>
                      {signatureFile.name}
                    </Text>
                    <TouchableOpacity
                      onPress={() => {
                        setSignatureFile(null);
                        setFieldValue('signature_file', null);
                      }}
                      style={styles.removeFileButton}>
                      <Feather name="x" size={16} color={Colors.Red} />
                    </TouchableOpacity>
                  </View>
                )}
              </Layout>

              {/* Save Button */}
              <ButtonLinear
                title={
                  loading ? (
                    <ActivityIndicator color={Colors.White} />
                  ) : mode === 'edit' ? (
                    'Update User'
                  ) : (
                    'Create User'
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

export default AddEditUser;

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
    marginTop: scale(15),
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
  saveButton: {
    marginTop: scale(24),
    marginBottom: scale(24),
  },
});
