'use client';

import {useEffect, useState, useCallback} from 'react';
import {
  StyleSheet,
  Platform,
  UIManager,
  ActivityIndicator,
  View,
  TouchableOpacity,
  Modal,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import Colors from '@configs/Colors';
import Routes from '@configs/Routes';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import CardList from '@components/CardList';
import {AlertError, AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import scale from '@utils/scale';
import Text from '@components/Text';
import Feather from 'react-native-vector-icons/Feather';
import FloatingInputApp from '@components/FloatingInputApp';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import * as purchaseOrderService from '@services/purchaseOrderService';
import * as purchaseService from '@services/purchaseService';

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

const getStatusName = status => {
  if (status === 1) return 'Approved';
  if (status === 3) return 'Cancelled';
  return 'Draft';
};

const getStatusColor = status => {
  if (status === 1) return '#4CAF50';
  if (status === 3) return '#F44336';
  return '#9E9E9E';
};

export default function PurchaseOrderList({navigation}) {
  const {navigate} = useNavigation();
  useCustomBack(Routes.MainTab);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [suppliers, setSuppliers] = useState([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(false);

  const [filterVisible, setFilterVisible] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [selectedSupplierId, setSelectedSupplierId] = useState(null);

  const [deleteItem, setDeleteItem] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const fetchSuppliers = async () => {
    try {
      setLoadingSuppliers(true);
      const response = await purchaseService.getSuppliers();
      if (response?.data) {
        const suppliersData = Array.isArray(response.data)
          ? response.data
          : response.data.data || [];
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

  const fetchOrders = async (filters = {}) => {
    try {
      setLoading(true);
      const params = {};
      if (filters.from_date) params.from_date = filters.from_date;
      if (filters.to_date) params.to_date = filters.to_date;
      if (filters.supplier_id) params.supplier_id = filters.supplier_id;
      const response = await purchaseOrderService.getPurchaseOrders(params);
      if (response?.data) {
        const ordersData = Array.isArray(response.data)
          ? response.data
          : response.data.data || [];
        setOrders(ordersData);
      }
    } catch (error) {
      console.error('Error fetching Purchase Orders:', error);
      AlertError('Error', 'Failed to load purchase orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const filters = {
        from_date: startDate || undefined,
        to_date: endDate || undefined,
        supplier_id: selectedSupplierId || undefined,
      };
      fetchOrders(filters);
    }, [startDate, endDate, selectedSupplierId]),
  );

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

    const deleteOrder = async () => {
      try {
        setLoading(true);
        await purchaseOrderService.deletePurchaseOrder(deleteItem.id);
        AlertSuccess('Deleted', 'Purchase Order deleted successfully');
        fetchOrders({
          from_date: startDate || undefined,
          to_date: endDate || undefined,
          supplier_id: selectedSupplierId || undefined,
        });
      } catch (error) {
        console.error('Error deleting order:', error);
        AlertError('Error', 'Failed to delete purchase order');
      } finally {
        setLoading(false);
        setShowDeleteModal(false);
        setDeleteItem(null);
        setDeleteConfirmText('');
      }
    };

    deleteOrder();
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteItem(null);
    setDeleteConfirmText('');
  };

  const handleApplyFilter = () => {
    fetchOrders({
      from_date: startDate || undefined,
      to_date: endDate || undefined,
      supplier_id: selectedSupplierId || undefined,
    });
    setFilterVisible(false);
  };

  const resetFilters = () => {
    setStartDate(null);
    setEndDate(null);
    setSelectedSupplierId(null);
    fetchOrders({});
    setFilterVisible(false);
  };

  const listConfig = {
    title: 'Purchase Orders',
    cardConfig: {
      titleField: 'po_no',
      subtitleFields: [
        {
          key: 'supplier_name',
          label: 'Supplier',
          icon: 'truck',
          iconType: 'Feather',
          render: value => value || 'N/A',
        },
        {
          key: 'total_amount',
          label: 'Amount',
          icon: 'dollar-sign',
          iconType: 'Feather',
          render: value => `₹ ${value}`,
        },
        {
          key: 'status_name',
          label: 'Status',
          icon: 'info',
          iconType: 'Feather',
          render: value => value || 'Draft',
        },
      ],
      rightField: {
        key: 'po_date',
        render: value => `${value}`,
        containerStyle: {backgroundColor: '#E3F6E9'},
        textStyle: {},
      },
      actionButtons: [
        {
          type: 'small',
          action: 'addBill',
          text: 'Add Bill',
          icon: 'plus',
          iconType: 'Feather',
          iconColor: Colors.LogoColor,
          textColor: Colors.LogoColor,
          style: {borderColor: Colors.LogoColor},
          show: item => !item.linked_purchase_bill_id,
        },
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
          action: 'viewBill',
          text: 'View Bill',
          icon: 'file-text',
          iconType: 'Feather',
          iconColor: Colors.LogoColor,
          textColor: Colors.LogoColor,
          style: {borderColor: Colors.LogoColor},
          show: item => !!item.linked_purchase_bill_id,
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
      ],
      showViewMore: false,
    },
    menuActions: [
      {
        key: 'addBill',
        text: 'Add Bill from PO',
        icon: 'plus',
        iconType: 'Feather',
        color: '#333',
        divider: true,
        show: item => !item.linked_purchase_bill_id,
      },
      {
        key: 'view',
        text: 'View PO',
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
        key: 'viewBill',
        text: 'View Bill created from this PO',
        icon: 'file-text',
        iconType: 'Feather',
        color: '#333',
        divider: true,
        show: item => !!item.linked_purchase_bill_id,
      },
      {
        key: 'delete',
        text: 'Delete',
        icon: 'trash-2',
        iconType: 'Feather',
        color: '#e53935',
        divider: true,
      },
    ],
    addButtonConfig: {
      text: '+ Add New',
      route: Routes.AddEditPurchaseOrder,
      params: {mode: 'add'},
    },
    emptyStateConfig: {
      icon: 'file-text',
      title: 'No purchase orders found',
      subtitle: 'Add a new purchase order to get started',
    },
  };

  const handleActionPress = (action, item) => {
    switch (action) {
      case 'view':
        navigate(Routes.PurchaseOrderView, {poId: item.id});
        break;
      case 'edit':
        navigate(Routes.AddEditPurchaseOrder, {poId: item.id, mode: 'edit'});
        break;
      case 'addBill':
        navigate(Routes.AddEditPurchaseBill, {fromPOId: item.id, mode: 'add'});
        break;
      case 'viewBill':
        if (item.linked_purchase_bill_id) {
          navigate(Routes.PurchaseBillView, {
            billId: item.linked_purchase_bill_id,
          });
        }
        break;
      case 'delete':
        confirmDelete(item);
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

  const dataWithStatus = orders.map(o => ({
    ...o,
    status_name: getStatusName(o.status),
  }));

  return (
    <>
      <CardList
        data={dataWithStatus}
        listConfig={listConfig}
        onActionPress={handleActionPress}
        onMenuActionPress={handleMenuActionPress}
        navigation={navigation}
        onPullToRefresh={fetchOrders}
        showFilterButton={true}
        onFilterPress={() => setFilterVisible(true)}
        filterBadgeCount={0}
      />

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
                    Delete Purchase Order
                  </Text>
                </View>
                <Text style={styles.deleteModalMessage}>
                  You are about to permanently delete PO #{deleteItem?.po_no}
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
                      Delete
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={filterVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Search</Text>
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
                onValueChange={setSelectedSupplierId}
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
                <Text style={styles.modalButtonPrimaryText}>Search</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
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
  deleteModalHeader: {alignItems: 'center', marginBottom: scale(16)},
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
  deleteWarningText: {fontSize: scale.font(12), color: '#d32f2f', flex: 1},
  deleteConfirmSection: {marginBottom: scale(24)},
  deleteConfirmLabel: {
    fontSize: scale.font(14),
    color: '#333',
    marginBottom: scale(8),
  },
  deleteConfirmHighlight: {fontWeight: 'bold', color: '#d32f2f'},
  deleteModalButtons: {flexDirection: 'row', gap: scale(12)},
  deleteModalButton: {
    flex: 1,
    paddingVertical: scale(12),
    borderRadius: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteModalButtonSecondary: {backgroundColor: '#f5f5f5'},
  deleteModalButtonSecondaryText: {
    color: '#666',
    fontWeight: '600',
    fontSize: scale.font(14),
  },
  deleteModalButtonDanger: {backgroundColor: '#d32f2f'},
  deleteModalButtonDisabled: {opacity: 0.5},
  deleteModalButtonDangerText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: scale.font(14),
  },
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
  filterSection: {marginBottom: scale(20)},
  row: {flexDirection: 'row', gap: scale(10)},
  flex: {flex: 1},
  modalButtons: {flexDirection: 'row', gap: scale(12), marginTop: scale(10)},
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
