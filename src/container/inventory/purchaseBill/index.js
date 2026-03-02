'use client';

import {useEffect, useState} from 'react';
import {
  StyleSheet,
  Platform,
  UIManager,
  ActivityIndicator,
  Linking,
  View,
  TouchableOpacity,
  Modal,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import Colors from '@configs/Colors';
import Routes from '@configs/Routes';
import {useNavigation} from '@react-navigation/native';
import CardList from '@components/CardList';
import {AlertError, AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import {handlePrint} from '@utils/helper';
import scale from '@utils/scale';
import Text from '@components/Text';
import Icon from '@components/Icon';
import FloatingInputApp from '@components/FloatingInputApp';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import Feather from 'react-native-vector-icons/Feather';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import * as purchaseService from '@services/purchaseService';
import {FEATURES} from '@configs/featureFlags';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export default function PurchaseBillList({navigation}) {
  const {navigate} = useNavigation();
  // Using MainTab or InventoryHome as back destination preferably,
  // keeping MainTab as default safety like Billing
  useCustomBack(Routes.MainTab);

  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [suppliers, setSuppliers] = useState([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(false);

  // Filter states
  const [filterVisible, setFilterVisible] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [selectedSupplierId, setSelectedSupplierId] = useState(null);
  const [billType, setBillType] = useState('All'); // All, With GST, Without GST
  const [groupBy, setGroupBy] = useState(null);

  // Delete modal states
  const [deleteItem, setDeleteItem] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // Fetch suppliers for dropdown filter
  const fetchSuppliers = async () => {
    try {
      setLoadingSuppliers(true);
      const response = await purchaseService.getSuppliers();
      if (response?.data) {
        // Ensure data is an array and format for dropdown
        const suppliersData = Array.isArray(response.data)
          ? response.data
          : response.data.data || [];

        // Map suppliers to ensure they have id and name properties
        const formattedSuppliers = suppliersData.map(supplier => ({
          id: supplier.id,
          name:
            supplier.name ||
            supplier.supplier_name ||
            supplier.company_name ||
            'Unknown',
        }));

        setSuppliers(formattedSuppliers);
      } else {
        setSuppliers([]);
      }
    } catch (error) {
      console.error('Error fetching suppliers:', error);
      AlertError('Error', 'Failed to load suppliers');
      setSuppliers([]);
    } finally {
      setLoadingSuppliers(false);
    }
  };

  const fetchBills = async (filters = {}) => {
    try {
      setLoading(true);
      const response = await purchaseService.getPurchases(filters);
      if (response?.data) {
        // Handle both array and paginated responses
        const billsData = Array.isArray(response.data)
          ? response.data
          : response.data.data || [];
        setBills(billsData);
      }
    } catch (error) {
      console.error('Error fetching Bills:', error);
      AlertError('Error', 'Failed to load purchase bills');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
    fetchBills();
  }, []);

  const confirmDelete = item => {
    setDeleteItem(item);
    setDeleteConfirmText('');
    setShowDeleteModal(true);
  };

  const handleDelete = () => {
    if (!deleteItem) return;
    if (deleteConfirmText !== 'DELETE') {
      AlertError('Validation', 'Please type "DELETE" to confirm');
      return;
    }

    // Call API to delete
    const deleteBill = async () => {
      try {
        setLoading(true);
        await purchaseService.deletePurchase(deleteItem.id);
        AlertSuccess('Deleted', 'Purchase Bill deleted successfully');
        fetchBills(); // Refresh the list
      } catch (error) {
        console.error('Error deleting bill:', error);
        AlertError('Error', 'Failed to delete purchase bill');
      } finally {
        setLoading(false);
        setShowDeleteModal(false);
        setDeleteItem(null);
        setDeleteConfirmText('');
      }
    };

    deleteBill();
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteItem(null);
    setDeleteConfirmText('');
  };

  const handleApplyFilter = () => {
    // Build filter params for API
    const filters = {};

    if (startDate) {
      filters.from_date = startDate;
    }
    if (endDate) {
      filters.to_date = endDate;
    }
    if (selectedSupplierId) {
      filters.supplier_id = selectedSupplierId;
    }
    if (billType !== 'All') {
      if (billType === 'With GST') {
        filters.gst_bill = 1;
      } else if (billType === 'Without GST') {
        filters.gst_bill = 0;
      }
    }

    // Fetch bills with filters
    fetchBills(filters);
    setFilterVisible(false);
  };

  const resetFilters = () => {
    setStartDate(null);
    setEndDate(null);
    setSelectedSupplier(null);
    setSelectedSupplierId(null);
    setBillType('All');
    setGroupBy(null);
    fetchBills(); // Fetch without filters
    setFilterVisible(false);
  };

  // Configuration for the list
  const listConfig = {
    title: 'Purchase Bills',
    tabs: [],
    filterLogic: (item, tab) => {
      if (tab === 'Draft') return item.status === 0;
      if (tab === 'Posted') return item.status === 1;
      if (tab === 'Cancelled') return item.status === 3;
      return true;
    },

    cardConfig: {
      titleField: 'bill_number',
      subtitleFields: [
        {
          key: 'supplier_name',
          label: 'Supplier',
          icon: 'truck',
          iconType: 'Feather',
          render: value => value || 'N/A',
        },
        {
          key: 'invoice_number',
          label: 'Invoice',
          icon: 'file-text',
          iconType: 'Feather',
          render: value => value || 'N/A',
        },
        {
          key: 'final_total',
          label: 'Total',
          icon: 'dollar-sign',
          iconType: 'Feather',
          render: value => `₹ ${value}`,
        },
        // {
        //   key: 'status',
        //   label: 'Status',
        //   icon: 'info',
        //   iconType: 'Feather',
        //   render: value => getStatusName(value),
        // },
      ],
      rightField: {
        key: 'bill_date',
        render: value => `${value}`,
        containerStyle: {
          backgroundColor: '#E3F6E9',
        },
        textStyle: {},
      },
      actionButtons: [
        {
          type: 'small',
          action: 'view',
          text: 'View',
          icon: 'eye',
          iconType: 'Feather',
          iconColor: Colors.LogoColor,
          textColor: Colors.LogoColor,
          style: {borderColor: Colors.LogoColor},
        },
        // Edit only if Draft (status 0)
        {
          type: 'small',
          action: 'edit',
          text: 'Edit',
          icon: 'edit',
          iconColor: Colors.LogoColor,
          textColor: Colors.LogoColor,
          style: {borderColor: Colors.LogoColor},
          show: item => item.status === 0,
        },
        {
          type: 'small',
          action: 'delete',
          text: 'Delete',
          icon: 'trash-2',
          iconColor: Colors.Red,
          textColor: Colors.Red,
          style: {borderColor: Colors.Red},
        },
        {
          type: 'small',
          action: 'print',
          text: 'Print',
          icon: 'printer',
          iconType: 'Feather',
          iconColor: Colors.LogoColor,
          textColor: Colors.LogoColor,
          style: {borderColor: Colors.LogoColor},
        },
        {
          type: 'small',
          action: 'pay',
          text: 'Pay Now',
          icon: 'credit-card',
          iconType: 'Feather',
          iconColor: Colors.LogoColor,
          textColor: Colors.LogoColor,
          style: {borderColor: Colors.LogoColor},
          show: item => !item.want_to_pay && item.status !== 3,
        },
      ],
      showViewMore: false,
    },

    menuActions: [
      {
        key: 'view',
        text: 'View',
        icon: 'eye',
        iconType: 'Feather',
        color: '#333',
        divider: true,
      },
      {
        key: 'edit',
        text: 'Edit',
        icon: 'edit',
        color: '#333',
        divider: true,
        show: item => item.status === 0,
      },
      {
        key: 'delete',
        text: 'Delete',
        icon: 'delete',
        color: '#e53935',
        divider: true,
      },
      {
        key: 'print',
        text: 'Print',
        icon: 'printer',
        iconType: 'Feather',
        color: '#333',
        divider: true,
      },
    ],

    addButtonConfig: {
      text: '+ Add Purchase Bill',
      route: Routes.AddEditPurchaseBill,
      params: {mode: 'add'},
    },

    emptyStateConfig: {
      icon: 'file-text',
      title: 'No purchase bills found',
      subtitle: 'Add a new bill to get started',
    },
  };

  const handleActionPress = (action, item) => {
    switch (action) {
      case 'view':
        navigate(Routes.PurchaseBillView, {billId: item.id});
        break;
      case 'edit':
        navigate(Routes.AddEditPurchaseBill, {
          billId: item.id,
          mode: 'edit',
        });
        break;
      case 'delete':
        confirmDelete(item);
        break;
      case 'print':
        AlertSuccess('Print', 'Print command sent (Mock)');
        break;
      case 'pay':
        AlertSuccess('Pay Now', 'Redirection to payment (Mock)');
        break;
    }
  };

  const handleMenuActionPress = (action, item) => {
    handleActionPress(action, item);
  };

  if (loading) {
    return (
      <ActivityIndicator
        style={{flex: 1, justifyContent: 'center'}}
        size="large"
        color={Colors.LogoColor}
      />
    );
  }

  return (
    <>
      <CardList
        data={bills}
        listConfig={listConfig}
        onActionPress={handleActionPress}
        onMenuActionPress={handleMenuActionPress}
        navigation={navigation}
        onPullToRefresh={fetchBills}
        showFilterButton={true}
        onFilterPress={() => setFilterVisible(true)}
        filterBadgeCount={0}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={cancelDelete}>
        <KeyboardAvoidingView
          style={{flex: 1}}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView
            contentContainerStyle={{flexGrow: 1}}
            keyboardShouldPersistTaps="handled">
            <View style={styles.deleteModalOverlay}>
              <View style={styles.deleteModalContent}>
                <View style={styles.deleteModalHeader}>
                  <Feather name="trash-2" size={48} color="#e53935" />
                  <Text style={styles.deleteModalTitle}>
                    Delete Purchase Bill
                  </Text>
                </View>

                <Text style={styles.deleteModalMessage}>
                  You are about to permanently delete Bill #
                  {deleteItem?.bill_no}
                </Text>

                <View style={styles.deleteWarningBox}>
                  <Feather name="alert-circle" size={20} color="#e53935" />
                  <Text style={styles.deleteWarningText}>
                    This action is irreversible.
                  </Text>
                </View>

                <View style={styles.deleteConfirmSection}>
                  <Text style={styles.deleteConfirmLabel}>
                    Type{' '}
                    <Text style={styles.deleteConfirmHighlight}>DELETE</Text> to
                    confirm:
                  </Text>
                  <FloatingInputApp
                    placeholder="Type DELETE"
                    value={deleteConfirmText}
                    onChangeText={setDeleteConfirmText}
                    autoCapitalize="characters"
                    marginTop={scale(8)}
                  />
                </View>

                <View style={styles.deleteModalButtons}>
                  <TouchableOpacity
                    style={[
                      styles.deleteModalButton,
                      styles.deleteModalButtonSecondary,
                    ]}
                    onPress={cancelDelete}>
                    <Text style={styles.deleteModalButtonSecondaryText}>
                      Go Back
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.deleteModalButton,
                      styles.deleteModalButtonDanger,
                      deleteConfirmText !== 'DELETE' &&
                        styles.deleteModalButtonDisabled,
                    ]}
                    onPress={handleDelete}
                    disabled={deleteConfirmText !== 'DELETE'}>
                    <Text style={styles.deleteModalButtonDangerText}>
                      Delete Bill
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      {/* Filter Modal */}
      <Modal
        visible={filterVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Filters</Text>

            <View style={styles.filterSection}>
              <View style={styles.row}>
                <View style={styles.flex}>
                  <FloatingDatePickerApp
                    value={startDate}
                    onChangeDate={setStartDate}
                    placeholder="Start Date"
                    marginTop={10}
                  />
                </View>
                <View style={styles.flex}>
                  <FloatingDatePickerApp
                    value={endDate}
                    onChangeDate={setEndDate}
                    placeholder="End Date"
                    marginTop={10}
                  />
                </View>
              </View>

              <FloatingDropdownApp
                placeholder="Select Supplier"
                data={Array.isArray(suppliers) ? suppliers : []}
                selectedValue={selectedSupplierId}
                onValueChange={value => {
                  setSelectedSupplierId(value);
                  const supplier = suppliers.find(s => s.id === value);
                  setSelectedSupplier(supplier?.name || null);
                }}
                marginTop={16}
                loading={loadingSuppliers}
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalButtonSecondary}
                onPress={resetFilters}>
                <Text style={styles.modalButtonSecondaryText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalButtonPrimary}
                onPress={handleApplyFilter}>
                <Text style={styles.modalButtonPrimaryText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  // Modal Styles (copied/adapted from billing)
  deleteModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: scale(20),
  },
  deleteModalContent: {
    backgroundColor: '#fff',
    borderRadius: scale(16),
    padding: scale(24),
  },
  deleteModalHeader: {
    alignItems: 'center',
    marginBottom: scale(16),
  },
  deleteModalTitle: {
    fontSize: scale.font(20),
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginTop: scale(12),
  },
  deleteModalMessage: {
    fontSize: scale.font(14),
    color: '#666',
    textAlign: 'center',
    marginBottom: scale(20),
    lineHeight: scale.font(20),
  },
  deleteWarningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    padding: scale(12),
    borderRadius: scale(8),
    marginBottom: scale(20),
    gap: scale(8),
  },
  deleteWarningText: {
    fontSize: scale.font(12),
    color: '#d32f2f',
    flex: 1,
  },
  deleteConfirmSection: {
    marginBottom: scale(24),
  },
  deleteConfirmLabel: {
    fontSize: scale.font(14),
    color: '#333',
    marginBottom: scale(8),
  },
  deleteConfirmHighlight: {
    fontWeight: 'bold',
    color: '#d32f2f',
  },
  deleteModalButtons: {
    flexDirection: 'row',
    gap: scale(12),
  },
  deleteModalButton: {
    flex: 1,
    paddingVertical: scale(12),
    borderRadius: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteModalButtonSecondary: {
    backgroundColor: '#f5f5f5',
  },
  deleteModalButtonSecondaryText: {
    color: '#666',
    fontWeight: '600',
    fontSize: scale.font(14),
  },
  deleteModalButtonDanger: {
    backgroundColor: '#d32f2f',
  },
  deleteModalButtonDisabled: {
    opacity: 0.5,
  },
  deleteModalButtonDangerText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: scale.font(14),
  },

  // Filter Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    padding: scale(24),
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: scale.font(20),
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: scale(20),
  },
  filterSection: {
    marginBottom: scale(20),
  },
  row: {
    flexDirection: 'row',
    gap: scale(10),
  },
  flex: {
    flex: 1,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: scale(12),
    marginTop: scale(10),
  },
  modalButtonSecondary: {
    flex: 1,
    paddingVertical: scale(12),
    borderRadius: scale(12),
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  modalButtonSecondaryText: {
    color: '#666',
    fontWeight: '600',
    fontSize: scale.font(15),
  },
  modalButtonPrimary: {
    flex: 1,
    paddingVertical: scale(12),
    borderRadius: scale(12),
    alignItems: 'center',
    backgroundColor: Colors.LogoColor,
  },
  modalButtonPrimaryText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: scale.font(15),
  },
});
