'use client';

import {useState, useEffect, useLayoutEffect} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import Container from '@components/Layout/Container';
import FloatingInputApp from '@components/FloatingInputApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import Colors from '@configs/Colors';
import Feather from 'react-native-vector-icons/Feather';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import scale from '@utils/scale';
import Text from '@components/Text';
import Layout from '@components/Layout/Layout';
import Theme from '@style/Theme';
import api from '@configs/api';
import Routes from '@configs/Routes';
import {AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import {useLoading} from '@context/LoadingContext';
import {createRole, updateRole} from '@services/roles';

// Sample existing roles for "Copy From" dropdown
/*const EXISTING_ROLES = [
{id: 1, name: 'Receptionist Role'},
{id: 2, name: 'Admin Role'},
{id: 3, name: 'Doctor Role'},
{id: 4, name: 'Nurse Role'},
];*/

// Permission column headers - keeping the same as your original
const PERMISSION_HEADERS = [
  {key: 'view', label: 'View'},
  {key: 'add', label: 'Add'},
  {key: 'edit', label: 'Edit'},
  {key: 'delete', label: 'Delete'},
  {key: 'print', label: 'Print'},
  {key: 'email', label: 'Email'},
  {key: 'download', label: 'Download'},
];

const validationSchema = Yup.object().shape({
  name: Yup.string().required('Role name is required'),
  description: Yup.string(),
  copy_from: Yup.string(),
});

const AddEditRole = ({route, navigation}) => {
  useCustomBack(Routes.setting.MasterRoles);
  const {Id, mode = 'add', editItems = null} = route?.params || {};
  const {setLoading, loading} = useLoading();
  const [permissions, setPermissions] = useState({});
  const [expandedModules, setExpandedModules] = useState({});
  const [MODULES, setMODULES] = useState([]);
  const [EXISTING_ROLES, setEXISTING_ROLES] = useState([]);

  const fetchModules = async () => {
    setLoading(true);
    try {
      const response = await api.get('setting/role/modules');
      if (response.status === 200) {
        setMODULES(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching modules:', error);
    } finally {
      setLoading(false);
    }
  };
  const fetchSystemRoles = async () => {
    setLoading(true);
    try {
      const response = await api.get('setting/role/system-roles');
      if (response.status === 200) {
        // console.log('System Roles:', response.data.data);
        setEXISTING_ROLES(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching modules:', error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchModules();
    if (mode === 'add') fetchSystemRoles();
  }, [mode]);

  const [initialValues, setInitialValues] = useState({
    name: editItems?.name || '',
    copy_from: '',
  });

  useLayoutEffect(() => {
    navigation.setOptions({
      title: mode === 'edit' ? 'Edit Role' : 'Add Role',
    });
  }, [navigation, mode]);

  useEffect(() => {
    // Initialize permissions state for all modules and sub-modules
    const initialPermissions = {};
    const initialExpanded = {};

    MODULES.forEach(module => {
      // Initialize parent module permissions
      initialPermissions[module.id] = {};
      initialExpanded[module.id] = true; // Expand all by default

      PERMISSION_HEADERS.forEach(permission => {
        initialPermissions[module.id][permission.key] = false;
      });

      // Initialize sub-module permissions
      if (module.subModules) {
        module.subModules.forEach(subModule => {
          initialPermissions[subModule.id] = {};
          PERMISSION_HEADERS.forEach(permission => {
            initialPermissions[subModule.id][permission.key] = false;
          });
        });
      }
    });

    // If editing, load existing permissions
    if (mode === 'edit' && editItems?.processed_permissions) {
      Object.keys(editItems.processed_permissions).forEach(moduleId => {
        if (initialPermissions[moduleId]) {
          Object.keys(editItems?.processed_permissions[moduleId]).forEach(
            permissionKey => {
              initialPermissions[moduleId][permissionKey] =
                editItems?.processed_permissions[moduleId][permissionKey];
            },
          );
        }
      });
    }

    setPermissions(initialPermissions);
    setExpandedModules(initialExpanded);
  }, [mode, editItems, MODULES]);

  const handleSubmitForm = async values => {
    try {
      setLoading(true);
      const formData = {
        ...values,
        permissions: permissions,
      };
      // console.log('Form Data:', formData);
      let response;
      if (mode === 'edit' && Id) {
        response = await updateRole(Id, formData);
        AlertSuccess('Success', 'Role updated successfully!');
      } else {
        response = await createRole(formData);
        AlertSuccess('Success', 'Role created successfully!');
      }
      // console.log('Response:', response);
      navigation.navigate(Routes.setting.MasterRoles);
    } catch (error) {
      console.error('Error saving role:', error);
      Alert.alert('Error', 'Failed to save role');
    } finally {
      setLoading(false);
    }
  };

  const togglePermission = (moduleId, permissionKey) => {
    setPermissions(prev => ({
      ...prev,
      [moduleId]: {
        ...prev[moduleId],
        [permissionKey]: !prev[moduleId][permissionKey],
      },
    }));
  };

  const toggleModuleExpansion = moduleId => {
    setExpandedModules(prev => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  const handleCopyFromRole = async (roleId, setFieldValue) => {
    if (!roleId) return;

    try {
      setLoading(true);
      const response = await api.get(`setting/role/${roleId}`);
      if (response.status === 200) {
        const rolePermissions = response.data.data.permissions;
        setPermissions(rolePermissions);

        const selectedRole = EXISTING_ROLES.find(role => role.id === roleId);
        if (selectedRole) {
          setFieldValue('name', `Copy of ${selectedRole.name}`);
        }

        AlertSuccess('Success', 'Permissions copied successfully!');
      }
    } catch (error) {
      console.error('Error copying permissions:', error);
      Alert.alert('Error', 'Failed to copy permissions');
    } finally {
      setLoading(false);
    }
  };

  const selectAllPermissions = (moduleId, value, includeSubModules = false) => {
    setPermissions(prev => {
      const newPermissions = {...prev};

      // Set permissions for the main module
      PERMISSION_HEADERS.forEach(permission => {
        newPermissions[moduleId][permission.key] = value;
      });

      // If it's a parent module and includeSubModules is true, set for all sub-modules
      if (includeSubModules) {
        const parentModule = MODULES.find(m => m.id === moduleId);
        if (parentModule && parentModule.subModules) {
          parentModule.subModules.forEach(subModule => {
            PERMISSION_HEADERS.forEach(permission => {
              newPermissions[subModule.id][permission.key] = value;
            });
          });
        }
      }

      return newPermissions;
    });
  };

  const renderPermissionCell = (moduleId, permissionKey) => {
    const isChecked = permissions[moduleId]?.[permissionKey] || false;

    return (
      <View key={`${moduleId}-${permissionKey}`} style={styles.permissionCell}>
        <TouchableOpacity
          onPress={() => togglePermission(moduleId, permissionKey)}
          style={styles.checkboxContainer}>
          <Icon
            name={isChecked ? 'checkbox-marked' : 'checkbox-blank-outline'}
            size={18}
            color={isChecked ? Colors.LogoColor : Colors.Gray}
          />
        </TouchableOpacity>
      </View>
    );
  };

  // Generate all module rows (parent + expanded sub-modules)
  const generateAllRows = () => {
    const allRows = [];

    MODULES.forEach(module => {
      const modulePermissions = permissions[module.id] || {};
      const allChecked = PERMISSION_HEADERS.every(
        p => modulePermissions[p.key],
      );
      const isExpanded = expandedModules[module.id];

      // Add parent module
      allRows.push({
        id: module.id,
        name: module.name,
        isSubModule: false,
        isParent: true,
        isExpanded,
        allChecked,
        hasSubModules: module.subModules && module.subModules.length > 0,
      });

      // Add sub-modules if expanded
      if (module.subModules && isExpanded) {
        module.subModules.forEach(subModule => {
          const subModulePermissions = permissions[subModule.id] || {};
          const subAllChecked = PERMISSION_HEADERS.every(
            p => subModulePermissions[p.key],
          );

          allRows.push({
            id: subModule.id,
            name: subModule.name,
            isSubModule: true,
            isParent: false,
            isExpanded: false,
            allChecked: subAllChecked,
            hasSubModules: false,
          });
        });
      }
    });

    return allRows;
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
                  Role Information
                </Text>

                <FloatingInputApp
                  placeholder="Role Name"
                  value={values.name}
                  onChangeText={handleChange('name')}
                  onBlur={handleBlur('name')}
                  errorMessage={touched.name && errors.name}
                  marginTop={5}
                />
                {mode === 'add' && (
                  <FloatingDropdownApp
                    placeholder="Copy From Existing"
                    data={EXISTING_ROLES}
                    selectedValue={values.copy_from}
                    onValueChange={value => {
                      setFieldValue('copy_from', value);
                      handleCopyFromRole(value, setFieldValue);
                    }}
                    marginTop={16}
                  />
                )}
              </Layout>

              {/* Permissions Matrix Card */}
              <Layout style={styles.card}>
                <Text size={20} lineHeight={24} bold marginBottom={16}>
                  Module Permissions
                </Text>

                <View style={styles.tableContainer}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                    <View>
                      {/* Header Row */}
                      <View style={styles.headerRow}>
                        <View style={styles.moduleHeaderCell}>
                          <Text style={styles.headerText}>Modules</Text>
                        </View>
                        <View style={styles.permissionHeadersRow}>
                          {PERMISSION_HEADERS.map(permission => (
                            <View
                              key={permission.key}
                              style={styles.permissionHeaderCell}>
                              <Text style={styles.headerText}>
                                {permission.label}
                              </Text>
                            </View>
                          ))}
                        </View>
                      </View>

                      {/* Table Body */}
                      <ScrollView
                        style={styles.tableBody}
                        showsVerticalScrollIndicator={true}
                        nestedScrollEnabled={true}>
                        {generateAllRows().map((row, index) => (
                          <View
                            key={`${row.id}-${index}`}
                            style={styles.tableRow}>
                            <View
                              style={[
                                styles.moduleNameCell,
                                row.isSubModule
                                  ? styles.subModuleCell
                                  : styles.parentModuleCell,
                              ]}>
                              <View style={styles.moduleNameContainer}>
                                {row.isParent && row.hasSubModules && (
                                  <TouchableOpacity
                                    onPress={() =>
                                      toggleModuleExpansion(row.id)
                                    }
                                    style={styles.expandButton}>
                                    <Feather
                                      name={
                                        row.isExpanded
                                          ? 'chevron-down'
                                          : 'chevron-right'
                                      }
                                      size={16}
                                      color={Colors.Black}
                                    />
                                  </TouchableOpacity>
                                )}
                                <Text
                                  style={[
                                    styles.moduleName,
                                    row.isSubModule
                                      ? styles.subModuleName
                                      : styles.parentModuleName,
                                  ]}>
                                  {row.name}
                                </Text>
                              </View>

                              <TouchableOpacity
                                onPress={() =>
                                  selectAllPermissions(
                                    row.id,
                                    !row.allChecked,
                                    row.hasSubModules,
                                  )
                                }
                                style={styles.selectAllButton}>
                                <Text style={styles.selectAllText}>
                                  {row.allChecked ? 'None' : 'All'}
                                </Text>
                              </TouchableOpacity>
                            </View>

                            <View style={styles.permissionRow}>
                              {PERMISSION_HEADERS.map(permission =>
                                renderPermissionCell(row.id, permission.key),
                              )}
                            </View>
                          </View>
                        ))}
                      </ScrollView>
                    </View>
                  </ScrollView>
                </View>

                {/* Debug Info */}
                <View style={styles.debugContainer}>
                  <Text style={styles.debugText}>
                    Total Modules: {MODULES.length} | Total Rows:{' '}
                    {generateAllRows().length} | Permissions Loaded:{' '}
                    {Object.keys(permissions).length > 0 ? 'Yes' : 'No'}
                  </Text>
                </View>
              </Layout>

              <ButtonLinear
                title={
                  loading ? (
                    <ActivityIndicator color={Colors.White} />
                  ) : mode === 'edit' ? (
                    'Update Role'
                  ) : (
                    'Create Role'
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

export default AddEditRole;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: scale(20),
  },
  card: {
    ...Theme.defaultcard,
    marginBottom: scale(16),
  },
  tableContainer: {
    borderWidth: 1,
    borderColor: Colors.Gray,
    borderRadius: scale(8),
    overflow: 'hidden',
    height: scale(400), // Fixed height instead of maxHeight
  },
  // Header Styles
  headerRow: {
    flexDirection: 'row',
    backgroundColor: Colors.LogoColor,
    borderBottomWidth: 1,
    borderBottomColor: Colors.White,
  },
  moduleHeaderCell: {
    width: scale(180),
    height: scale(50),
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 2,
    borderRightColor: Colors.White,
  },
  permissionHeadersRow: {
    flexDirection: 'row',
  },
  permissionHeaderCell: {
    width: scale(80),
    height: scale(50),
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: Colors.White,
  },
  headerText: {
    color: Colors.White,
    fontWeight: 'bold',
    fontSize: scale(10),
    textAlign: 'center',
  },
  // Table Body Styles
  tableBody: {
    flex: 1,
    backgroundColor: Colors.White,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.Gray,
    height: scale(50), // Fixed height for each row
  },
  // Module Name Cell Styles
  moduleNameCell: {
    width: scale(180),
    padding: scale(8),
    justifyContent: 'space-between',
    borderRightWidth: 2,
    borderRightColor: Colors.Gray,
  },
  parentModuleCell: {
    backgroundColor: '#f8f9fa',
  },
  subModuleCell: {
    backgroundColor: Colors.White,
    paddingLeft: scale(20),
  },
  moduleNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  expandButton: {
    marginRight: scale(8),
    padding: scale(2),
  },
  moduleName: {
    fontSize: scale(11),
    fontWeight: '600',
    color: Colors.Black,
    flex: 1,
  },
  parentModuleName: {
    fontWeight: 'bold',
    fontSize: scale(12),
  },
  subModuleName: {
    fontWeight: '500',
    fontSize: scale(10),
    color: Colors.DarkGray,
  },
  selectAllButton: {
    alignSelf: 'flex-start',
    marginTop: scale(2),
  },
  selectAllText: {
    fontSize: scale(8),
    color: Colors.LogoColor,
    textDecorationLine: 'underline',
  },
  // Permission Cells Styles
  permissionRow: {
    flexDirection: 'row',
  },
  permissionCell: {
    width: scale(80),
    height: scale(50),
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: Colors.Gray,
    backgroundColor: Colors.White,
  },
  checkboxContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: scale(4),
  },
  // Debug Styles
  debugContainer: {
    marginTop: scale(10),
    padding: scale(8),
    backgroundColor: '#f0f0f0',
    borderRadius: scale(4),
  },
  debugText: {
    fontSize: scale(10),
    color: Colors.Black,
  },
  saveButton: {
    marginTop: scale(24),
    marginBottom: scale(24),
  },
});
