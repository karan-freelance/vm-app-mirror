import React, {useLayoutEffect, useState, useEffect} from 'react';
import {
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  View,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  SafeAreaView,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import Container from '@components/Layout/Container';
import FloatingInputApp from '@components/FloatingInputApp';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import Text from '@components/Text';
import scale from '@utils/scale';
import api from '@configs/api';
import Colors from '@configs/Colors';
import {AlertError, AlertSuccess} from '@configs/alert';
import Routes from '@configs/Routes';
import {useLoading} from '@context/LoadingContext';
import useCustomBack from '@hooks/useCustomBack';
import Icon from 'react-native-vector-icons/MaterialIcons';
const validationSchema = Yup.object().shape({
  name: Yup.string().required('Department name is required'),
});

const AddEditDepartment = () => {
  const navigation = useNavigation();
  const {params} = useRoute();
  const {deptId, deptName = '', mode = 'add'} = params || {};
  const {setLoading, loading} = useLoading();
  useCustomBack(Routes.setting.consultationDepartment);

  const [allUsers, setAllUsers] = useState([]);
  const [selectedDoctors, setSelectedDoctors] = useState([]);

  // Predefined options
  const availableSubDepts1 = [
    {id: 1, name: 'Kayachikitsa'},
    {id: 2, name: 'Swarya Vrat'},
    {id: 3, name: 'Panch Karma'},
  ];
  const availableSpecs1 = [
    {id: 1, name: 'Joint Pain'},
    {id: 2, name: 'Diabetes'},
    {id: 3, name: 'Infertility'},
  ];

  // Selected items
  const [selectedSubDepartments, setSelectedSubDepartments] = useState([]);
  const [selectedSpecializations, setSelectedSpecializations] = useState([]);

  // Edit state for sub-departments
  const [editingSubDept, setEditingSubDept] = useState(null);
  const [editSubDeptValue, setEditSubDeptValue] = useState('');
  const [availableSubDepts, setavailableSubDepts] = useState([]);
  const [availableSpecs, setavailableSpecs] = useState([]);
  useLayoutEffect(() => {
    navigation.setOptions({
      title:
        mode === 'edit'
          ? 'Edit Consultation Department'
          : 'Add Consultation Department',
    });
  }, [navigation, mode]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.doctorList({branch_id: 'all'});
        if (response.status === 200) {
          setAllUsers(response.data.data || []);
        }
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };
    const formSettings = async () => {
      try {
        const response = await api.get(
          'setting/consultation-department/form-setting',
        );
        if (response.status === 200) {
          setavailableSubDepts(response.data.data.subdepartments || []);
          setavailableSpecs(response.data.data.specialtization || []);
        }
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };

    fetchUsers();
    formSettings();
  }, []);

  // Separate useEffect for edit mode - runs after allUsers is loaded
  useEffect(() => {
    if (mode === 'edit' && deptId && allUsers.length > 0) {
      fetchDepartmentDetails();
    }
  }, [mode, deptId, allUsers]);

  const fetchDepartmentDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(
        `setting/consultation-department/${deptId}`,
      );
      if (response.status === 200) {
        const data = response.data.data;
        console.log('Department details:', data);
        // Load sub-departments (type=2)
        if (data.children) {
          const subDepts = data.children.filter(item => item.type === 2);
          setSelectedSubDepartments(subDepts);

          // Load specializations (type=3)
          const specs = data.children.filter(item => item.type === 3);
          setSelectedSpecializations(specs);
        }

        if (data.doctors && data.doctors.length > 0) {
          const doctorUserIds = data.doctors.map(d => d.user_id);
          const loadedDoctors = allUsers.filter(user =>
            doctorUserIds.includes(user.id),
          );
          setSelectedDoctors(loadedDoctors);
        }
      }
    } catch (error) {
      console.error('Error fetching department details:', error);
      AlertError('Error', 'Failed to load department details');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDoctor = userId => {
    const exists = selectedDoctors.some(u => u.id === userId);
    if (!exists) {
      const user = allUsers.find(u => u.id === userId);
      if (user) {
        setSelectedDoctors(prev => [...prev, user]);
      }
    }
  };

  // Add sub-department (from autocomplete selection)
  const handleAddSubDepartment = item => {
    // Check if already selected
    const exists = selectedSubDepartments.some(
      s => s.name.toLowerCase() === item.name.toLowerCase(),
    );
    if (!exists) {
      const newId =
        Math.max(...selectedSubDepartments.map(s => s.id || 0), 0) + 1;
      setSelectedSubDepartments(prev => [
        ...prev,
        {id: item.id || newId, name: item.name},
      ]);
    }
  };

  // Add specialization (from autocomplete selection)
  const handleAddSpecialization = item => {
    // Check if already selected
    const exists = selectedSpecializations.some(
      s => s.name.toLowerCase() === item.name.toLowerCase(),
    );
    if (!exists) {
      const newId =
        Math.max(...selectedSpecializations.map(s => s.id || 0), 0) + 1;
      setSelectedSpecializations(prev => [
        ...prev,
        {id: item.id || newId, name: item.name},
      ]);
    }
  };

  // Remove sub-department
  const removeSubDepartment = id => {
    setSelectedSubDepartments(prev => prev.filter(item => item.id !== id));
  };

  // Remove specialization
  const removeSpecialization = id => {
    setSelectedSpecializations(prev => prev.filter(item => item.id !== id));
  };

  const handleRemoveDoctor = userId => {
    setSelectedDoctors(prev => prev.filter(u => u.id !== userId));
  };

  // Edit sub-department
  const startEditSubDept = item => {
    navigation.navigate(Routes.setting.AddEditSubDepartment, {
      deptId: item.id,
      deptName: item.name,
      mode: 'edit',
    });
  };

  const saveEditSubDept = () => {
    if (editingSubDept && editSubDeptValue.trim()) {
      setSelectedSubDepartments(prev =>
        prev.map(item =>
          item.id === editingSubDept.id
            ? {...item, name: editSubDeptValue.trim()}
            : item,
        ),
      );
      setEditingSubDept(null);
      setEditSubDeptValue('');
    }
  };

  const cancelEditSubDept = () => {
    setEditingSubDept(null);
    setEditSubDeptValue('');
  };

  const handleSubmitForm = async values => {
    try {
      setLoading(true);
      const formData = new FormData();

      // Main department data
      formData.append('name', values.name);
      formData.append('type', 1); // Department type

      // Add sub-departments (type=2)
      selectedSubDepartments.forEach((dept, index) => {
        // If has id, it's existing (for edit)
        if (dept.id && typeof dept.id === 'number' && dept.id > 0) {
          formData.append(`sub_departments[${index}][id]`, dept.id);
        }
        formData.append(`sub_departments[${index}][name]`, dept.name);
        formData.append(`sub_departments[${index}][type]`, 2);
      });

      // Add specializations (type=3)
      selectedSpecializations.forEach((spec, index) => {
        // If has id, it's existing (for edit)
        if (spec.id && typeof spec.id === 'number' && spec.id > 0) {
          formData.append(`specializations[${index}][id]`, spec.id);
        }
        formData.append(`specializations[${index}][name]`, spec.name);
        formData.append(`specializations[${index}][type]`, 3);
      });

      // Add selected doctors (user IDs)
      selectedDoctors.forEach(doctor => {
        formData.append('doctors[]', doctor.id);
      });

      if (mode === 'edit' && deptId) {
        await api.updateConsultationDepartment(deptId, formData);
        AlertSuccess('Success', 'Department updated successfully');
      } else {
        await api.createConsultationDepartment(formData);
        AlertSuccess('Success', 'Department saved successfully');
      }
      navigation.navigate(Routes.setting.consultationDepartment);
    } catch (error) {
      console.error('Error saving department:', error);
      AlertError('Error', 'Failed to save department');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#fff'}}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{flex: 1}}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 80}>
        <Container style={styles.container}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{paddingBottom: 100}}>
              <Formik
                initialValues={{
                  name: deptName,
                }}
                validationSchema={validationSchema}
                onSubmit={handleSubmitForm}>
                {({
                  handleChange,
                  handleBlur,
                  handleSubmit,
                  values,
                  errors,
                  touched,
                }) => {
                  return (
                    <>
                      {/* Department Name */}
                      <FloatingInputApp
                        placeholder="Department Name (e.g., Ayurvedic)"
                        value={values.name}
                        style={{marginTop: scale(10)}}
                        onChangeText={handleChange('name')}
                        onBlur={handleBlur('name')}
                        errorMessage={touched.name && errors.name}
                      />

                      {/* Sub-Departments Section */}
                      <View
                        style={[
                          styles.section,
                          {zIndex: 3000, overflow: 'visible'},
                        ]}>
                        <Text style={styles.sectionTitle}>
                          Sub-Departments (Optional)
                        </Text>
                        {/* Selected Sub-Departments */}
                        {selectedSubDepartments.map(item => (
                          <View key={item.id} style={styles.selectedItem}>
                            <Text style={styles.selectedItemText}>
                              {item.name}
                            </Text>
                            <View style={styles.itemActions}>
                              <TouchableOpacity
                                onPress={() => startEditSubDept(item)}
                                style={{marginRight: 10}}>
                                <Icon
                                  name="edit"
                                  size={20}
                                  color={Colors.LogoColor}
                                />
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() => removeSubDepartment(item.id)}>
                                <Icon name="delete" size={20} color="red" />
                              </TouchableOpacity>
                            </View>
                          </View>
                        ))}

                        {/* Edit Mode */}
                        {editingSubDept ? (
                          <View>
                            <FloatingInputApp
                              placeholder="Edit Sub-Department Name"
                              value={editSubDeptValue}
                              onChangeText={setEditSubDeptValue}
                              marginTop={10}
                            />
                            <View style={styles.editActions}>
                              <ButtonLinear
                                title="Save"
                                onPress={saveEditSubDept}
                                style={[styles.addButton, {marginRight: 10}]}
                                white
                              />
                              <ButtonLinear
                                title="Cancel"
                                onPress={cancelEditSubDept}
                                style={styles.addButton}
                                white
                              />
                            </View>
                          </View>
                        ) : (
                          <Autocomplete
                            placeholder="Type to search or add new..."
                            value=""
                            data={availableSubDepts}
                            searchKey="name"
                            onSelectItem={handleAddSubDepartment}
                            allowFreeText={true}
                            clearInput={true}
                            marginTop={10}
                            minLength={1}
                            zIndex={1000}
                          />
                        )}
                      </View>

                      {/* Specializations Section */}
                      <View
                        style={[
                          styles.section,
                          {zIndex: 2000, overflow: 'visible'},
                        ]}>
                        <Text style={styles.sectionTitle}>Specialization</Text>

                        {/* Selected Specializations */}
                        {selectedSpecializations.map(item => (
                          <View key={item.id} style={styles.selectedItem}>
                            <Text style={styles.selectedItemText}>
                              {item.name}
                            </Text>
                            <View style={styles.itemActions}>
                              <TouchableOpacity
                                onPress={() => removeSpecialization(item.id)}>
                                <Icon name="delete" size={20} color="red" />
                              </TouchableOpacity>
                            </View>
                          </View>
                        ))}

                        {/* Autocomplete Input */}

                        <Autocomplete
                          placeholder="Type to search or add new..."
                          value=""
                          data={availableSpecs}
                          searchKey="name"
                          onSelectItem={handleAddSpecialization}
                          allowFreeText={true}
                          clearInput={true}
                          marginTop={10}
                          minLength={1}
                          zIndex={2000}
                        />
                      </View>

                      {/* Doctors Section */}
                      <View style={[styles.section, {zIndex: 1000}]}>
                        <View style={styles.sectionHeader}>
                          <Text style={styles.sectionTitle}>Doctors</Text>
                          <ButtonLinear
                            title="Add User"
                            onPress={() =>
                              navigation.navigate(Routes.setting.AddEditUser, {
                                backauthenticate: true,
                              })
                            }
                            style={styles.addUserButton}
                            white
                          />
                        </View>

                        <FloatingDropdownApp
                          placeholder="Select Doctor"
                          data={allUsers}
                          selectedValue=""
                          onValueChange={value => handleSelectDoctor(value)}
                          marginTop={10}
                        />

                        {selectedDoctors.length > 0 && (
                          <>
                            {selectedDoctors.map(doctor => (
                              <View key={doctor.id} style={styles.doctorCard}>
                                <View>
                                  <Text style={styles.doctorName}>
                                    {doctor.name}
                                  </Text>
                                  <Text style={styles.doctorDepartment}>
                                    {doctor.department_name}
                                  </Text>
                                </View>

                                <View style={styles.doctorActions}>
                                  <TouchableOpacity
                                    onPress={() =>
                                      navigation.navigate(
                                        Routes.setting.AddEditUser,
                                        {
                                          userId: doctor.id,
                                          mode: 'edit',
                                          userData: doctor,
                                          backauthenticate: true,
                                        },
                                      )
                                    }
                                    style={{marginRight: 10}}>
                                    <Icon
                                      name="edit"
                                      size={20}
                                      color={Colors.LogoColor}
                                    />
                                  </TouchableOpacity>
                                  <TouchableOpacity
                                    onPress={() =>
                                      handleRemoveDoctor(doctor.id)
                                    }>
                                    <Icon name="delete" size={20} color="red" />
                                  </TouchableOpacity>
                                </View>
                              </View>
                            ))}
                          </>
                        )}
                      </View>

                      {/* Save Button */}
                      <ButtonLinear
                        title={
                          mode === 'edit'
                            ? 'Update Department'
                            : 'Save Department'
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
          </TouchableWithoutFeedback>
        </Container>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddEditDepartment;

const styles = StyleSheet.create({
  container: {
    padding: scale(16),
  },
  saveButton: {
    marginTop: scale(30),
    marginBottom: scale(20),
  },
  section: {
    marginTop: scale(20),
    backgroundColor: '#fff',
    padding: scale(12),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: '#E0E0E0',
    overflow: 'visible',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(10),
  },
  sectionTitle: {
    fontSize: scale.font(16),
    fontWeight: 'bold',
    color: '#333',
    marginBottom: scale(10),
  },
  noteText: {
    fontSize: scale.font(12),
    color: '#666',
    fontStyle: 'italic',
    marginBottom: scale(15),
    lineHeight: scale(18),
  },
  selectedItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: scale(12),
    borderRadius: scale(8),
    marginBottom: scale(8),
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  selectedItemText: {
    fontSize: scale.font(14),
    color: '#333',
    flex: 1,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editActions: {
    flexDirection: 'row',
    marginTop: scale(10),
  },
  addButton: {
    paddingHorizontal: scale(20),
    minWidth: scale(80),
  },
  addUserButton: {
    paddingHorizontal: scale(10),
  },
  doctorCard: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
  },
  doctorName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  doctorDepartment: {
    color: '#777',
    fontSize: 13,
  },
  doctorActions: {
    flexDirection: 'row',
  },
});
