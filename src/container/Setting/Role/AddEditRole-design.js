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

// Sample existing roles for "Copy From" dropdown
const EXISTING_ROLES = [
  {id: 1, name: 'Receptionist Role'},
  {id: 2, name: 'Admin Role'},
  {id: 3, name: 'Doctor Role'},
  {id: 4, name: 'Nurse Role'},
];

// Updated MODULES structure to match your PHP API
const MODULES = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    type: 'parent',
    subModules: [
      {id: 'dashboard', name: 'View Dashboard'},
      {id: 'dashboard.followup', name: 'Follow-up'},
      {id: 'dashboard.remark', name: 'Follow-up Remark'},
      {id: 'dashboard.appointment', name: 'Appointment'},
      {id: 'dashboard.waiting_patient', name: 'Waiting Patient List'},
      {id: 'dashboard.medicine_alert', name: 'Medicine Alert'},
      {id: 'dashboard.recent_patient', name: 'Recent Patient'},
      {id: 'dashboard.sms', name: 'Send SMS'},
      {id: 'dashboard.email', name: 'Send Email'},
      {id: 'maintenance.request', name: 'Maintenance List'},
      {id: 'maintenance.task', name: 'Maintenance Task'},
      {id: 'maintenance.message', name: 'Maintenance Message'},
    ],
  },
  {
    id: 'patient',
    name: 'Patient',
    type: 'parent',
    subModules: [
      {id: 'patient.basic_details', name: 'Basic Details'},
      {id: 'patient.history', name: 'History'},
      {id: 'patient.prescription', name: 'Prescription'},
      {id: 'patient.panchkarma', name: 'Panchkarma'},
      {id: 'patient.documents', name: 'Documents'},
      {id: 'patient.diet', name: 'Diet'},
      {id: 'patient.visiting_calendar', name: 'Visiting Calendar'},
      {id: 'patient.investigation', name: 'Investigation'},
      {id: 'patient.ipd', name: 'IPD'},
      {id: 'patient.ipd_daily_remark', name: 'IPD Daily Remark'},
      {id: 'patient.ipd_laundry', name: 'IPD Laundry'},
      {id: 'calendar.ipd', name: 'IPD Calendar'},
      {id: 'patient.daily_program', name: 'Daily Program'},
      {id: 'patient.bill_history', name: 'Bill History'},
      {id: 'patient.case_status', name: 'Case Status'},
      {id: 'patient.medicine_invoice', name: 'Medicine Invoice'},
      {id: 'patient.panchkarma_invoice', name: 'Panchkarma Invoice'},
      {id: 'patient.payment', name: 'Payment'},
      {id: 'patient.diet_history', name: 'Diet History'},
      {id: 'patient.all_view', name: 'Patient View'},
    ],
  },
  {
    id: 'inquiry',
    name: 'Inquiry',
    type: 'parent',
    subModules: [{id: 'inquiry.followup', name: 'Inquiry Follow-up'}],
  },
  {
    id: 'therapy',
    name: 'Therapy',
    type: 'parent',
    subModules: [
      {id: 'therapy.wellness', name: 'Wellness Therapy'},
      {id: 'therapy.app', name: 'App Therapy'},
    ],
  },
  {
    id: 'inventory',
    name: 'Inventory',
    type: 'parent',
    subModules: [
      {id: 'inventory.medicine_stock', name: 'Medicine Stock'},
      {id: 'inventory.medicine_bill', name: 'Medicine Bill'},
      {id: 'inventory.medicine_bill_payment', name: 'Medicine Bill Payment'},
      {id: 'inventory.supplier', name: 'Supplier'},
      {id: 'inventory.supplier_payment', name: 'Supplier Payment'},
      {id: 'inventory.composition', name: 'Composition'},
      {id: 'inventory.discard', name: 'Discard'},
      {id: 'inventory.medicine_import', name: 'Medicine Import'},
    ],
  },
  {
    id: 'pharmacy',
    name: 'Pharmacy Billing',
    type: 'parent',
    subModules: [
      {id: 'pharmacy.bill_payment', name: 'Bill Payment'},
      {id: 'pharmacy.bill_return', name: 'Return Bill'},
    ],
  },
  {
    id: 'reports',
    name: 'Reports',
    type: 'parent',
    subModules: [
      {id: 'report.appointment', name: 'Appointment Report'},
      {id: 'report.inquiry', name: 'Inquiry Report'},
      {id: 'report.invoice', name: 'Invoice Report'},
      {id: 'report.medicine_bill', name: 'Medicine Bill Report'},
      {id: 'report.patient', name: 'Patient Report'},
      {
        id: 'report.patient_medicine_bill',
        name: 'Patient Medicine Bill Report',
      },
      {id: 'report.receipt', name: 'Receipt Report'},
      {id: 'report.supplier_payment', name: 'Supplier Payment Report'},
      {id: 'report.therapy', name: 'Therapy Report'},
      {id: 'report.patient_data', name: 'Patient Data Report'},
      {id: 'report.opd', name: 'Visit Report'},
      {id: 'report.customer', name: 'Customer Report'},
      {id: 'report.wellness_bill', name: 'Wellness Bill Report'},
      {id: 'report.ipd_invoice', name: 'IPD Invoice'},
      {id: 'report.ipd_register', name: 'IPD Register'},
      {id: 'report.reservation', name: 'Reservation List'},
      {id: 'report.store_request', name: 'Store Request List'},
      {id: 'report.stock_issue', name: 'Stock Issue List'},
      {id: 'report.therapy_medicine', name: 'Therapy Medicine Report'},
      {id: 'report.gst_report', name: 'GST Report'},
      {id: 'report.hsn_report', name: 'HSN Report'},
      {id: 'report.package', name: 'Package Report'},
      {id: 'report.return_medicine', name: 'Return Medicine Report'},
    ],
  },
];

// Permission column headers - keeping the same as your original
const PERMISSION_HEADERS = [
  {key: 'list', label: 'List'},
  {key: 'view', label: 'View'},
  {key: 'add', label: 'Add'},
  {key: 'edit', label: 'Edit'},
  {key: 'delete', label: 'Delete'},
  {key: 'print_email', label: 'Print/Email'},
  {key: 'export', label: 'Export'},
];

const validationSchema = Yup.object().shape({
  name: Yup.string().required('Role name is required'),
  description: Yup.string(),
  copy_from: Yup.string(),
});

const AddEditRole = ({route, navigation}) => {
  useCustomBack(Routes.setting.main);
  const {roleId, mode = 'add', roleData = null} = route?.params || {};
  const {setLoading, loading} = useLoading();
  const [permissions, setPermissions] = useState({});
  const [expandedModules, setExpandedModules] = useState({});

  const [initialValues, setInitialValues] = useState({
    name: roleData?.name || '',
    description: roleData?.description || '',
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
    if (mode === 'edit' && roleData?.permissions) {
      Object.keys(roleData.permissions).forEach(moduleId => {
        if (initialPermissions[moduleId]) {
          Object.keys(roleData.permissions[moduleId]).forEach(permissionKey => {
            initialPermissions[moduleId][permissionKey] =
              roleData.permissions[moduleId][permissionKey];
          });
        }
      });
    }

    setPermissions(initialPermissions);
    setExpandedModules(initialExpanded);
  }, [mode, roleData]);

  const handleSubmitForm = async values => {
    try {
      setLoading(true);
      const formData = {
        ...values,
        permissions: permissions,
      };

      if (mode === 'edit' && roleId) {
        await api.updateRole(roleId, formData);
        AlertSuccess('Success', 'Role updated successfully!');
      } else {
        await api.createRole(formData);
        AlertSuccess('Success', 'Role created successfully!');
      }
      navigation.navigate(Routes.setting.RoleList);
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
      const response = await api.getRolePermissions(roleId);
      if (response.status === 200) {
        const rolePermissions = response.data.permissions;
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
