import React, {
  useRef,
  useState,
  useEffect,
  useLayoutEffect,
  useCallback,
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
import {useFocusEffect} from '@react-navigation/native';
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
import {AlertError, AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import {Switch} from 'react-native-gesture-handler';
import {RadioButtonGroup} from '@components/RadioButtonGroup';
import {formValidationhandler} from '@utils/validation/formValidationhandler';
import {GetAllRoles} from '@services/roles';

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

const AddEditUser = ({route, navigation}) => {
  const {
    userId,
    mode = 'add',
    userData = null,
    backauthenticate = false,
  } = route?.params || {};
  if (!backauthenticate) useCustomBack(Routes.setting.UserList);
  const [selectedSubDepartments, setSelectedSubDepartments] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [signatureFile, setSignatureFile] = useState(null);
  const [aadharFile, setAadharFile] = useState(null);
  const [panFile, setPanFile] = useState(null);
  const [profilePicture, setProfilePicture] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [subDepartments, setSubDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedBranches, setSelectedBranches] = useState([]);
  const [isActive, setIsActive] = useState(true);
  const [softwareAccess, setSoftwareAccess] = useState(1);
  const [ROLES, setROLES] = useState([]);
  const [BRANCHES, setBRANCHES] = useState([]);
  const [selectedDepartments, setSelectedDepartments] = useState([]);

  const mapSubDepartments = data => {
    if (Array.isArray(data?.subdepartment)) {
      return data.subdepartment.map(d => d.doctor_department_id);
    }
    if (Array.isArray(data?.sub_departments)) {
      return data.sub_departments.map(d => d.id);
    }
    return [];
  };

  const validationSchema = Yup.object().shape({
    first_name: Yup.string().required('First name is required'),
    last_name: Yup.string().required('Last name is required'),
    email: Yup.string()
      .nullable()
      .test('email-format', 'Invalid email', function (value) {
        // Only validate email format if email is provided
        if (!value || value === '') return true;
        return /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value);
      })
      .test(
        'email-or-mobile',
        'Email or Mobile number is required',
        function (value) {
          const {mobile_no} = this.parent;
          // At least one must be provided
          return !!(value || (mobile_no && mobile_no !== ''));
        },
      ),
    mobile_no: Yup.string()
      .nullable()
      .test('mobile-format', 'Invalid mobile number', function (value) {
        // Only validate mobile format if mobile_no is provided
        if (!value || value === '') return true;
        return /^[+]?[1-9]\d{1,14}$/.test(value);
      })
      .test(
        'email-or-mobile',
        'Email or Mobile number is required',
        function (value) {
          const {email} = this.parent;
          // At least one must be provided
          return !!(value || (email && email !== ''));
        },
      ),
    password:
      mode === 'add' && softwareAccess
        ? Yup.string()
            .min(3, 'Password must be at least 6 characters')
            .required('Password is required')
        : Yup.string()
            .min(3, 'Password must be at least 6 characters')
            .nullable(),
    confirm_password:
      mode === 'add' && softwareAccess
        ? Yup.string()
            .oneOf([Yup.ref('password'), null], 'Passwords must match')
            .required('Confirm password is required')
        : Yup.string()
            .oneOf([Yup.ref('password'), null], 'Passwords must match')
            .nullable(),
    gender: Yup.string().required('Gender is required'),
    branch_id: Yup.array().min(1, 'At least one branch is required'),
    department_id: Yup.array().min(1, 'At least one department is required'),
    // signature_name: Yup.string().required('Signature name is required'),
    // adharcard_no: Yup.string()
    //   .matches(/^\d{12}$/, 'Aadhar number must be 12 digits')
    //   .required('Aadhar number is required'),
    // pancard_no: Yup.string()
    //   .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN number format')
    //   .required('PAN number is required'),
    // roles: Yup.array().min(1, 'At least one role is required'),
  });

  const [initialValues, setInitialValues] = useState({
    first_name: userData?.first_name || '',
    last_name: userData?.last_name || '',
    email: userData?.email || '',
    mobile_no: userData?.mobile_no || '',
    password: '',
    confirm_password: '',
    gender: userData?.gender || '',
    branch_id: userData?.branch_id || [],
    department_id: userData?.department_id
      ? Array.isArray(userData.department_id)
        ? userData.department_id
        : [Number(userData.department_id)]
      : [],
    sub_department_id: userData?.sub_department_id
      ? Array.isArray(userData.sub_department_id)
        ? userData.sub_department_id
        : [userData.sub_department_id]
      : mapSubDepartments(userData),
    signature_name: userData?.signature_name || '',
    signature_file: null,
    adharcard_no: userData?.adharcard_no || '',
    adharcard_file: null,
    pancard_no: userData?.pancard_no || '',
    status: userData?.status || true,
    has_software_access: userData?.has_software_access || 1,
    pancard_file: null,
    profile_picture: null,
    roles: userData?.role_id || [],
  });

  useLayoutEffect(() => {
    navigation.setOptions({
      title: mode === 'edit' ? 'Edit User' : 'Add User',
    });
  }, [navigation, mode]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [deptRes, branchRes, rolRes, subRes] = await Promise.all([
          api.departmentList(),
          api.get('branch'),
          GetAllRoles(),
          api.consultationDepartmentList(),
        ]);
        if (deptRes.status === 200) setDepartments(deptRes.data.data || []);
        if (branchRes.status === 200) {
          const branchs = (branchRes.data.data || []).map(branch => ({
            ...branch,
            name: branch.branch_name,
          }));
          setBRANCHES(branchs);
        }
        if (rolRes.status === 200) setROLES(rolRes.data.data || []);
        if (subRes.status === 200) setSubDepartments(subRes.data.data || []);

        if (mode === 'edit' && userData) {
          setInitialValues({
            ...initialValues,
            first_name: userData.first_name,
            last_name: userData.last_name,
            email: userData.email,
            mobile_no: userData.mobile_no,
            gender: userData.gender,
            branch_id: Array.isArray(userData.branch_id)
              ? userData.branch_id
              : [],
            department_id: Array.isArray(userData.department_id)
              ? userData.department_id
              : [Number(userData.department_id)],
            roles: userData.role_id || [],
          });
          setIsActive(userData.status === 1);
          setSoftwareAccess(userData.has_software_access);
        }
      } catch (e) {
        console.log('Error fetching data:', e);
      }
    };
    fetchData();
  }, []);

  // Refresh branches list every time screen is focused
  useFocusEffect(
    useCallback(() => {
      const refreshBranches = async () => {
        try {
          const branchRes = await api.get('branch');
          if (branchRes.status === 200) {
            const branchs = (branchRes.data.data || []).map(branch => ({
              ...branch,
              name: branch.branch_name,
            }));
            setBRANCHES(branchs);
            // setBRANCHES(branchRes.data.data || []);
          }
        } catch (e) {
          console.log('Error fetching branches:', e);
        }
      };
      refreshBranches();
    }, []),
  );

  useEffect(() => {
    if (userData && BRANCHES.length > 0) {
      const selected = BRANCHES.filter(b => userData.branch_id.includes(b.id));
      setSelectedBranches(selected);
    }
  }, [BRANCHES, userData]);

  useEffect(() => {
    if (userData && departments.length > 0) {
      const selected = departments.filter(d =>
        userData.department_id.includes(d.id),
      );
      setSelectedDepartments(selected);
    }
  }, [departments, userData]);

  useEffect(() => {
    if (userData && subDepartments.length > 0) {
      const subDeptIds = Array.isArray(userData.sub_department_id)
        ? userData.sub_department_id
        : [];
      const selected = subDepartments.filter(d => subDeptIds.includes(d.id));
      setSelectedSubDepartments(selected);
    }
  }, [subDepartments, userData]);

  useEffect(() => {
    if (userData && ROLES.length > 0 && userData.role_id.length > 0) {
      const selected = ROLES.filter(d => userData.role_id.includes(d.id));
      setSelectedRoles(selected);
    }
  }, [ROLES, userData]);

  const handleSubmitForm = async (values, setFieldError) => {
    try {
      setLoading(true);
      const formData = new FormData();

      // Fields that should NOT be sent to server
      const fileFields = [
        'signature_file',
        'adharcard_file',
        'pancard_file',
        'profile_picture',
      ];
      const arrayFields = [
        'sub_department_id',
        'roles',
        'branch_id',
        'department_id',
      ];
      const skipFields = ['confirm_password', ...fileFields];

      // Add regular fields
      Object.keys(values).forEach(key => {
        if (skipFields.includes(key)) return; // Skip these, handle separately

        const value = values[key];

        // Skip array fields here, they're handled separately
        if (arrayFields.includes(key)) return;

        // Only add non-empty values
        if (value !== null && value !== undefined && value !== '') {
          formData.append(key, String(value));
        }
      });

      // Add array fields
      arrayFields.forEach(fieldName => {
        const fieldValue = values[fieldName];
        if (Array.isArray(fieldValue) && fieldValue.length > 0) {
          fieldValue.forEach(item => {
            // Extract id if item is an object, otherwise use the item directly
            const value =
              typeof item === 'object' && item !== null ? item.id : item;
            formData.append(`${fieldName}[]`, String(value));
          });
        }
      });

      // Add file fields
      fileFields.forEach(fieldName => {
        const file = values[fieldName];
        if (file && file.uri) {
          formData.append(fieldName, {
            uri: file.uri,
            type: file.type || 'application/octet-stream',
            name: file.name || fieldName,
          });
        }
      });

      // Add status and software access
      formData.append('status', isActive ? 1 : 0);
      formData.append('has_software_access', softwareAccess ? 1 : 0);

      if (mode === 'edit' && userId) {
        await api.updateUser(userId, formData);
        AlertSuccess('Success', 'User updated successfully!');
      } else {
        await api.createUser(formData);
        AlertSuccess('Success', 'User saved successfully!');
      }
      navigation.navigate(Routes.setting.UserList);
    } catch (error) {
      console.log(error);
      if (error.response?.status === 402) {
        AlertError('Error', error.response.data.message);
        return;
      }
      const isHandled = formValidationhandler(error, setFieldError, false);
      if (!isHandled) {
        // Extract nested API error messages
        let errorMessage = error.message;
        if (error.response?.data?.errors) {
          const errors = error.response.data.errors;
          // Get first error message from nested structure
          if (typeof errors === 'object') {
            const firstErrorKey = Object.keys(errors)[0];
            const firstError = errors[firstErrorKey];
            if (Array.isArray(firstError) && firstError.length > 0) {
              errorMessage = firstError[0];
            } else if (typeof firstError === 'string') {
              errorMessage = firstError;
            }
          }
        }
        AlertError('Error', errorMessage);
      } else {
        AlertError('Validation Error', 'Please check the form for errors.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDepartment = (deptId, values, setFieldValue) => {
    const currentDepts = values.department_id || [];
    const exists = currentDepts.includes(deptId);

    if (!exists) {
      const newDepts = [...currentDepts, deptId];
      setFieldValue('department_id', newDepts);

      const dept = departments.find(d => d.id === deptId);
      if (dept) {
        const newSelectedDepts = [...selectedDepartments, dept];
        setSelectedDepartments(newSelectedDepts);
      }
    }
  };

  const handleRemoveDepartment = (deptId, values, setFieldValue) => {
    const filteredDepts = values.department_id.filter(id => id !== deptId);
    setFieldValue('department_id', filteredDepts);

    const filteredSelected = selectedDepartments.filter(
      dept => dept.id !== deptId,
    );
    setSelectedDepartments(filteredSelected);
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

  const handleSelectRole = (roleId, values, setFieldValue) => {
    const currentRoles = values.roles || [];
    const exists = currentRoles.includes(roleId);

    if (!exists) {
      const newRoles = [...currentRoles, roleId];
      setFieldValue('roles', newRoles);

      const role = ROLES.find(r => r.id === roleId);
      if (role) {
        const newSelectedRoles = [...selectedRoles, role];
        setSelectedRoles(newSelectedRoles);
      }
    }
  };

  const handleRemoveRole = (roleId, values, setFieldValue) => {
    const filteredRoles = values.roles.filter(id => id !== roleId);
    setFieldValue('roles', filteredRoles);

    const filteredSelected = selectedRoles.filter(role => role.id !== roleId);
    setSelectedRoles(filteredSelected);
  };

  const handleSelectBranch = (branchId, values, setFieldValue) => {
    const currentBranches = values.branch_id || [];
    const exists = currentBranches.includes(branchId);

    if (!exists) {
      const newBranches = [...currentBranches, branchId];
      setFieldValue('branch_id', newBranches);

      const branch = BRANCHES.find(b => b.id === branchId);
      if (branch) {
        const newSelectedBranches = [...selectedBranches, branch];
        setSelectedBranches(newSelectedBranches);
      }
    }
  };

  const handleRemoveBranch = (branchId, values, setFieldValue) => {
    const filteredBranches = values.branch_id.filter(id => id !== branchId);
    setFieldValue('branch_id', filteredBranches);

    const filteredSelected = selectedBranches.filter(
      branch => branch.id !== branchId,
    );
    setSelectedBranches(filteredSelected);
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

              {/* Branch & Department Information Card */}
              <Layout style={styles.card}>
                <Text size={20} lineHeight={24} bold marginBottom={16}>
                  Branch & Department Information
                </Text>

                {/* Branch Dropdown */}
                <FloatingDropdownApp
                  placeholder="Select Branch"
                  data={BRANCHES}
                  selectedValue=""
                  onValueChange={value =>
                    handleSelectBranch(value, values, setFieldValue)
                  }
                  marginTop={5}
                />

                {/* Selected Branches Chips */}
                {selectedBranches.length > 0 && (
                  <View style={styles.chipsContainer}>
                    <Text style={styles.chipsLabel}>Selected Branches:</Text>
                    <View style={styles.chipsWrapper}>
                      {selectedBranches.map(branch => (
                        <View key={branch.id} style={styles.chip}>
                          <Text style={styles.chipText}>{branch.name}</Text>
                          <TouchableOpacity
                            onPress={() =>
                              handleRemoveBranch(
                                branch.id,
                                values,
                                setFieldValue,
                              )
                            }
                            style={styles.chipRemove}>
                            <Feather name="x" size={14} color={Colors.White} />
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
                {touched.branch_id && errors.branch_id && (
                  <Text style={styles.errorText}>{errors.branch_id}</Text>
                )}

                {/* Department Dropdown */}
                <FloatingDropdownApp
                  placeholder="Select Department"
                  data={departments}
                  selectedValue=""
                  onValueChange={value =>
                    handleSelectDepartment(value, values, setFieldValue)
                  }
                  marginTop={16}
                />

                {selectedDepartments.length > 0 && (
                  <View style={styles.chipsContainer}>
                    <Text style={styles.chipsLabel}>Selected Departments:</Text>
                    <View style={styles.chipsWrapper}>
                      {selectedDepartments.map(dept => (
                        <View key={dept.id} style={styles.chip}>
                          <Text style={styles.chipText}>{dept.name}</Text>
                          <TouchableOpacity
                            onPress={() =>
                              handleRemoveDepartment(
                                dept.id,
                                values,
                                setFieldValue,
                              )
                            }
                            style={styles.chipRemove}>
                            <Feather name="x" size={14} color={Colors.White} />
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {touched.department_id && errors.department_id && (
                  <Text style={styles.errorText}>{errors.department_id}</Text>
                )}

                {/* Sub-Department Dropdown */}
                {values.department_id.includes(2) && (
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

              <RadioButtonGroup
                title="Software Access"
                items={yesNo}
                selectedValue={softwareAccess ? 1 : 0}
                onSelectionChange={setSoftwareAccess}
                showRadioIcon={false}
                testID="hassoftware-selection"
                marginTop={scale(16)}
              />

              {/* Roles Information Card */}
              {softwareAccess === 1 && (
                <>
                  <Layout style={styles.card}>
                    <Text size={20} lineHeight={24} bold marginBottom={16}>
                      Security Information
                    </Text>
                    {/* Password & Confirm Password */}
                    <FloatingInputApp
                      placeholder="Create Password"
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
                  </Layout>
                  <Layout style={styles.card}>
                    <Text size={20} lineHeight={24} bold marginBottom={16}>
                      Roles Information
                    </Text>

                    {/* Roles Dropdown */}
                    <FloatingDropdownApp
                      placeholder="Select Role"
                      data={ROLES}
                      selectedValue=""
                      onValueChange={value =>
                        handleSelectRole(value, values, setFieldValue)
                      }
                      marginTop={5}
                    />

                    {/* Selected Roles Chips */}
                    {selectedRoles.length > 0 && (
                      <View style={styles.chipsContainer}>
                        <Text style={styles.chipsLabel}>Selected Roles:</Text>
                        <View style={styles.chipsWrapper}>
                          {selectedRoles.map(role => (
                            <View key={role.id} style={styles.chip}>
                              <Text style={styles.chipText}>{role.name}</Text>
                              <TouchableOpacity
                                onPress={() =>
                                  handleRemoveRole(
                                    role.id,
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
                    {touched.roles && errors.roles && (
                      <Text style={styles.errorText}>{errors.roles}</Text>
                    )}
                  </Layout>
                </>
              )}

              <RadioButtonGroup
                title="Status"
                items={activeStatus}
                selectedValue={isActive ? 1 : 0}
                onSelectionChange={setIsActive}
                showRadioIcon={false}
                testID="Status-selection"
                marginTop={scale(16)}
              />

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
