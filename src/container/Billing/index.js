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
import ModalDeleteConfirm from '@components/ModalDeleteConfirm';
import {AlertError, AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import {deleteBill, getBills, CancelBill} from '@services/billService';
import RefundModal from '@components/RefundModal';
import api from '@configs/api';
import {handlePrint} from '@utils/helper';
import scale from '@utils/scale';
import Text from '@components/Text';
import Icon from '@components/Icon';
import FloatingInputApp from '@components/FloatingInputApp';
import Feather from 'react-native-vector-icons/Feather';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export default function Billing({navigation}) {
  const {navigate} = useNavigation();
  useCustomBack(Routes.MainTab);
  const [bills, setBills] = useState([]);
  const [page, setPage] = useState(1);
  const [perPage] = useState(50);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundBill, setRefundBill] = useState(null);
  const [cancelItem, setCancelItem] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelConfirmText, setCancelConfirmText] = useState('');
  const [showCancelOptionsModal, setShowCancelOptionsModal] = useState(false);
  const [selectedCancelOption, setSelectedCancelOption] = useState(null);

  const [selectedCategory, setSelectedCategory] = useState(null); // null = all
  const [filterVisible, setFilterVisible] = useState(false);

  // Helper function to check if edit is allowed (current month + next month 1st till 23:59:59)
  const canEdit = invoiceDate => {
    const today = new Date();

    // Parse d/m/Y format (e.g., "26/11/2025")
    const parts = invoiceDate.split('/');
    const invoice = new Date(parts[2], parts[1] - 1, parts[0]);

    // Get first day of next month at 23:59:59
    const nextMonth = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      1,
      23,
      59,
      59,
    );

    return invoice <= nextMonth;
  };

  // Helper function to check if refund is allowed (90 days from invoice date)
  const canRefund = invoiceDate => {
    const today = new Date();

    // Parse d/m/Y format (e.g., "26/11/2025")
    const parts = invoiceDate.split('/');
    const invoice = new Date(parts[2], parts[1] - 1, parts[0]);

    const diffTime = Math.abs(today - invoice);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays <= 90;
  };

  // Helper function to check if cancel is allowed (30 days from invoice date)
  const canCancel = invoiceDate => {
    const today = new Date();

    // Parse d/m/Y format (e.g., "26/11/2025")
    const parts = invoiceDate.split('/');
    const invoice = new Date(parts[2], parts[1] - 1, parts[0]);

    const diffTime = Math.abs(today - invoice);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays <= 30;
  };

  const fetchBills = async ({isRefreshing = false, pageArg} = {}) => {
    if (isRefreshing) setRefreshing(true);
    const nextPage = pageArg ?? (isRefreshing ? 1 : page);
    const isInitialLoad = nextPage === 1; // Only show full-screen loader for page 1

    if (isInitialLoad) setLoading(true);

    try {
      const response = await getBills({page: nextPage, per_page: perPage});
      if (response.status === 200) {
        const respData = response.data || {};
        const items = respData.data || [];
        const meta = respData.meta || null;

        if (nextPage === 1) {
          setBills(items);
        } else {
          setBills(prev => [...(prev || []), ...items]);
        }

        if (meta) {
          setHasMore(meta.current_page < meta.last_page);
          setPage(nextPage);
        } else {
          setHasMore(items.length >= perPage);
        }
      }
    } catch (error) {
      console.error('Error fetching Bills:', error);
    } finally {
      if (isRefreshing) setRefreshing(false);
      if (isInitialLoad) setLoading(false);
      setLoadingMore(false);
    }
  };

  const getBillCategory = bill => {
    return bill.bill_category.toLowerCase();
  };

  const filteredBills = selectedCategory
    ? bills.filter(b => getBillCategory(b) === selectedCategory)
    : bills;

  const confirmDelete = item => {
    // Check if this is the last invoice (highest ID)
    const maxId = Math.max(...bills.map(b => b.id));
    if (item.id !== maxId) {
      AlertError(
        'Cannot Delete',
        'You can only delete the last invoice. Please delete newer invoices first.',
      );
      return;
    }
    setDeleteItem(item);
    setDeleteConfirmText('');
    setShowDeleteModal(true);
  };

  const handlePrintPreview = async values => {
    handlePrint('invoice', values.id, navigate);
  };

  const handleDelete = async () => {
    if (!deleteItem) {
      return;
    }
    if (deleteConfirmText !== 'DELETE') {
      AlertError('Validation', 'Please type "DELETE" to confirm');
      return;
    }
    try {
      const res = await deleteBill(deleteItem.id);
      if (res.status === 200) {
        AlertSuccess(
          'Deleted',
          res.data.message || 'Bill deleted successfully',
        );
        setPage(1);
        setHasMore(true);
        fetchBills({pageArg: 1});
      } else {
        AlertError('Error', 'Failed to delete Bill');
      }
    } catch (error) {
      console.error('Error deleting Bill:', error);
      AlertError('Error', 'Failed to delete Bill');
    } finally {
      setShowDeleteModal(false);
      setDeleteItem(null);
      setDeleteConfirmText('');
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteItem(null);
    setDeleteConfirmText('');
  };

  const confirmCancel = item => {
    // Check if cancel is allowed (30 days)
    if (!canCancel(item.invoice_date)) {
      AlertError(
        'Cannot Cancel',
        'Bills can only be cancelled within 30 days of creation. Please create a Credit Note instead.',
      );
      return;
    }

    setCancelItem(item);
    setSelectedCancelOption(null);
    setShowCancelOptionsModal(true);
  };

  const proceedWithCancel = () => {
    if (!selectedCancelOption) {
      AlertError('Selection Required', 'Please select a cancel option');
      return;
    }

    // Option c) GST filing done - don't allow cancel
    if (selectedCancelOption === 'c') {
      AlertError(
        'Cannot Cancel',
        'GST filing has been completed. Please create a Credit Note instead of canceling the invoice.',
      );
      setShowCancelOptionsModal(false);
      setCancelItem(null);
      setSelectedCancelOption(null);
      return;
    }

    // Option b) - Show warning about GST portal
    if (selectedCancelOption === 'b') {
      AlertError(
        'Important',
        'Please remember to cancel this invoice on the GST portal as well.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => {
              setShowCancelOptionsModal(false);
              setCancelItem(null);
              setSelectedCancelOption(null);
            },
          },
          {
            text: 'Proceed',
            onPress: () => {
              setShowCancelOptionsModal(false);
              setCancelConfirmText('');
              setShowCancelModal(true);
            },
          },
        ],
      );
      return;
    }

    // Option a) - Direct cancel
    setShowCancelOptionsModal(false);
    setCancelConfirmText('');
    setShowCancelModal(true);
  };

  const handleCancelBill = async () => {
    if (!cancelItem) {
      return;
    }
    if (cancelConfirmText !== 'CANCEL') {
      AlertError('Validation', 'Please type "CANCEL" to confirm');
      return;
    }
    try {
      const res = await CancelBill(cancelItem.id);
      if (res.status === 200) {
        AlertSuccess(
          'Cancelled',
          res.data.message || 'Bill cancelled successfully',
        );
        setPage(1);
        setHasMore(true);
        fetchBills({pageArg: 1});
      } else {
        AlertError('Error', 'Failed to cancel Bill');
      }
    } catch (error) {
      console.error('Error cancelling Bill:', error);
      AlertError('Error', 'Failed to cancel Bill');
    } finally {
      setShowCancelModal(false);
      setCancelItem(null);
      setCancelConfirmText('');
    }
  };

  const cancelCancelModal = () => {
    setShowCancelModal(false);
    setCancelItem(null);
    setCancelConfirmText('');
  };

  useEffect(() => {
    fetchBills({pageArg: 1});
  }, []);

  // Configuration for the list
  const listConfig = {
    title: 'Bills',
    tabs: ['All', 'Paid', 'Pending', 'Partially Paid', 'Cancelled'],
    filterLogic: (item, tab) => {
      if (tab === 'Paid') return item.status === 1;
      if (tab === 'Pending') return item.status === 0;
      if (tab === 'Partially Paid') return item.status === 2;
      if (tab === 'Cancelled') return item.status === 3;
      return true;
    },

    cardConfig: {
      titleField: 'invoice_number',
      subtitleFields: [
        {
          key: 'bill_category',
          label: 'Category',
          icon: 'tag',
          iconType: 'Feather',
          render: value =>
            value.charAt(0).toUpperCase() + value.slice(1) || 'N/A',
        },
        {
          key: 'patient_name',
          label: 'Patient',
          icon: 'user',
          iconType: 'Feather',
          render: value => value || 'N/A',
        },
        {
          key: 'net_amount',
          label: 'Total Amount',
          icon: 'dollar-sign',
          iconType: 'Feather',
          render: value => `₹ ${value}`,
        },
        {
          key: 'status_name',
          label: 'Status',
          icon: 'info',
          iconType: 'Feather',
          render: value => value?.toUpperCase() || 'PENDING',
        },
      ],
      rightField: {
        key: 'invoice_date',
        render: value => `${value}`,
        containerStyle: {
          backgroundColor: '#E3F6E9',
        },
        textStyle: {},
      },
      expandedFields: [
        {
          title: 'Extended View',
          icon: 'file-text',
          iconType: 'Feather',
          fields: [
            {
              key: 'patient_mobile',
              label: 'Mobile',
            },
            {
              key: 'sub_total',
              label: 'Sub Total',
              render: value => `₹ ${value || 0}`,
            },
            {
              key: 'tax_amount',
              label: 'GST Amount',
              render: value => `₹ ${value || 0}`,
            },
            {
              key: 'balance_amount',
              label: 'Unpaid Amount',
              render: value => `₹ ${value || 0}`,
            },
            {
              key: 'doctor_name',
              label: 'Doctor',
            },
            {
              key: 'created_by_name',
              label: 'Created By',
            },
          ],
        },
      ],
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
          action: 'email',
          text: 'Email',
          icon: 'mail',
          iconType: 'Feather',
          iconColor: Colors.LogoColor,
          textColor: Colors.LogoColor,
          style: {borderColor: Colors.LogoColor},
          show: item => item.status !== 3,
        },
        // {
        //   type: 'small',
        //   action: 'edit',
        //   text: 'Edit',
        //   icon: 'edit',
        //   iconColor: Colors.LogoColor,
        //   textColor: Colors.LogoColor,
        //   style: {borderColor: Colors.LogoColor},
        //   show: item => item.status !== 3 && canEdit(item.invoice_date),
        // },
        {
          type: 'small',
          action: 'refund',
          text: 'Refund',
          icon: 'rotate-ccw',
          iconType: 'Feather',
          iconColor: Colors.LogoColor,
          textColor: Colors.LogoColor,
          style: {borderColor: Colors.LogoColor},
          show: item =>
            (item.paid_amount || 0) > 0 &&
            item.status !== 3 &&
            canRefund(item.invoice_date),
        },
        {
          type: 'small',
          action: 'delete',
          text: 'Delete',
          icon: 'trash-2',
          iconColor: Colors.Red,
          textColor: Colors.Red,
          style: {borderColor: Colors.Red},
          show: item => {
            if (item.status === 3) return false;
            const maxId = Math.max(...bills.map(b => b.id));
            return item.id === maxId;
          },
        },
        {
          type: 'small',
          action: 'cancel',
          text: 'Cancel',
          icon: 'x-circle',
          iconType: 'Feather',
          iconColor: '#FF6B6B',
          textColor: '#FF6B6B',
          style: {borderColor: '#FF6B6B'},
          show: item => item.status !== 3 && canCancel(item.invoice_date),
        },
      ],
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
        key: 'print',
        text: 'Print',
        icon: 'printer',
        iconType: 'Feather',
        color: '#333',
        divider: true,
      },
      {
        key: 'whatsapp',
        text: 'WhatsApp',
        icon: 'whatsapp',
        iconType: 'FontAwesome',
        color: '#333',
        divider: true,
        show: item => item.status !== 3,
      },
      // {
      //   key: 'edit',
      //   text: 'Edit',
      //   icon: 'edit',
      //   color: '#333',
      //   divider: true,
      //   show: item => item.status !== 3 && canEdit(item.invoice_date),
      // },
      {
        key: 'delete',
        text: 'Delete',
        icon: 'delete',
        color: '#e53935',
        divider: true,
        show: item => {
          if (item.status === 3) return false;
          const maxId = Math.max(...bills.map(b => b.id));
          return item.id === maxId;
        },
      },
      {
        key: 'refund',
        text: 'Refund',
        icon: 'rotate-ccw',
        iconType: 'Feather',
        color: Colors.LogoColor,
        show: item =>
          (item.paid_amount || 0) > 0 &&
          item.status !== 3 &&
          canRefund(item.invoice_date),
      },
    ],

    addButtonConfig: {
      text: '+ Add Bill',
      route: Routes.BillingAddOrUpdate,
    },

    emptyStateConfig: {
      icon: 'file-text',
      title: 'No bills found',
      subtitle: 'Add a new bill to get started',
    },
  };

  const handleActionPress = (action, item) => {
    // console.log(`Action: ${action}`, item);
    switch (action) {
      case 'print':
        handlePrintPreview(item);
        break;
      case 'view':
        navigate(Routes.BillView, {bill: item});
        break;
      case 'whatsapp':
        handleWhatsAppShare(item);
        break;
      case 'email':
        handleEmailShare(item);
        break;
      case 'edit':
        navigate(Routes.BillingAddOrUpdate, {
          Id: item.id,
          editItems: item,
          mode: 'edit',
        });
        break;
      case 'delete':
        confirmDelete(item);
        break;
      case 'refund':
        setRefundBill(item);
        setShowRefundModal(true);
        break;
      case 'cancel':
        confirmCancel(item);
        break;
    }
  };

  const handleMenuActionPress = (action, item) => {
    // console.log(`Menu Action: ${action}`, item);
    switch (action) {
      case 'print':
        handlePrintPreview(item);
        break;
      case 'view':
        navigate(Routes.BillView, {bill: item});
        break;
      case 'whatsapp':
        handleWhatsAppShare(item);
        break;
      case 'email':
        handleEmailShare(item);
        break;
      case 'edit':
        navigate(Routes.BillingAddOrUpdate, {
          Id: item.id,
          editItems: item,
          mode: 'edit',
        });
        break;
      case 'delete':
        confirmDelete(item);
        break;
      case 'refund':
        setRefundBill(item);
        setShowRefundModal(true);
        break;
      case 'cancel':
        confirmCancel(item);
        break;
    }
  };

  const handleWhatsAppShare = item => {
    const message = `*Invoice: ${item.invoice_number}*\n\nPatient: ${item.patient_name}\nDate: ${item.invoice_date}\nTotal Amount: ₹${item.net_amount}\nStatus: ${item.status_name}\n\nThank you for choosing our services!`;
    const phoneNumber = item.patient_mobile || '';
    const whatsappUrl = `whatsapp://send?phone=91${phoneNumber}&text=${encodeURIComponent(
      message,
    )}`;

    Linking.canOpenURL(whatsappUrl)
      .then(supported => {
        if (supported) {
          return Linking.openURL(whatsappUrl);
        } else {
          AlertError('Error', 'WhatsApp is not installed on this device');
        }
      })
      .catch(err => {
        console.error('Error opening WhatsApp:', err);
        AlertError('Error', 'Failed to open WhatsApp');
      });
  };

  const handleEmailShare = item => {
    const subject = `Invoice ${item.invoice_number}`;
    const body = `Dear ${item.patient_name},\n\nPlease find your invoice details below:\n\nInvoice Number: ${item.invoice_number}\nDate: ${item.invoice_date}\nTotal Amount: ₹${item.net_amount}\nStatus: ${item.status_name}\n\nThank you for choosing our services!\n\nBest regards`;
    const emailUrl = `mailto:${
      item.patient.email || ''
    }?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    Linking.canOpenURL(emailUrl)
      .then(supported => {
        if (supported) {
          return Linking.openURL(emailUrl);
        } else {
          AlertError('Error', 'Email client is not available');
        }
      })
      .catch(err => {
        console.error('Error opening email:', err);
        AlertError('Error', 'Failed to open email client');
      });
  };

  const CATEGORY_FILTERS = [
    {label: 'Pharmacy Bill', value: 'pharmacy'},
    {label: 'Therapy Bill', value: 'therapy'},
    {label: 'IPD', value: 'ipd'},
    {label: 'Food Bill', value: 'food'},
  ];

  if (loading) {
    return (
      <ActivityIndicator
        style={{flex: 1, justifyContent: 'center'}}
        size="large"
        color={Colors.LogoColor}
      />
    );
  }

  const loadMore = () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const next = page + 1;
    fetchBills({pageArg: next});
  };

  return (
    <>
      <CardList
        data={filteredBills}
        listConfig={listConfig}
        onActionPress={handleActionPress}
        onMenuActionPress={handleMenuActionPress}
        navigation={navigation}
        onPullToRefresh={() => {
          setPage(1);
          setHasMore(true);
          fetchBills({isRefreshing: true, pageArg: 1});
        }}
        onLoadMore={loadMore}
        loadingMore={loadingMore}
        hasMore={hasMore}
        showFilterButton={true}
        onFilterPress={() => setFilterVisible(true)}
        filterBadgeCount={selectedCategory ? 1 : 0}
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
                  <Text style={styles.deleteModalTitle}>Delete Invoice</Text>
                </View>

                <Text style={styles.deleteModalMessage}>
                  You are about to permanently delete Invoice #
                  {deleteItem?.invoice_number}
                </Text>

                {deleteItem && (deleteItem.paid_amount || 0) > 0 && (
                  <View style={styles.deletePaymentInfo}>
                    <View style={styles.deletePaymentRow}>
                      <Feather name="info" size={16} color="#e53935" />
                      <Text style={styles.deletePaymentLabel}>
                        This invoice has received payment:
                      </Text>
                    </View>
                    <View style={styles.deletePaymentAmountRow}>
                      <Text style={styles.deletePaymentAmount}>
                        ₹ {deleteItem.paid_amount}
                      </Text>
                      <Text style={styles.deletePaymentTotal}>
                        out of ₹ {deleteItem.net_amount}
                      </Text>
                    </View>
                    <Text style={styles.deletePaymentWarning}>
                      This payment entry will also be deleted.
                    </Text>
                  </View>
                )}

                <View style={styles.deleteWarningBox}>
                  <Feather name="alert-circle" size={20} color="#e53935" />
                  <Text style={styles.deleteWarningText}>
                    This action is irreversible. Once deleted, this invoice
                    cannot be recovered.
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
                      Delete Invoice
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
            <Text style={styles.modalTitle}>Filters</Text>

            <Text style={styles.modalSubtitle}>Category</Text>

            {CATEGORY_FILTERS.map(opt => {
              const isActive = selectedCategory === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.optionRow, isActive && styles.optionRowActive]}
                  onPress={() =>
                    setSelectedCategory(isActive ? null : opt.value)
                  }>
                  <View
                    style={[
                      styles.radioOuter,
                      isActive && styles.radioOuterActive,
                    ]}>
                    {isActive && <View style={styles.radioInner} />}
                  </View>
                  <Text style={styles.optionLabel}>{opt.label}</Text>
                </TouchableOpacity>
              );
            })}

            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={[styles.modalButton, styles.clearButton]}
                onPress={() => {
                  setSelectedCategory(null);
                  setFilterVisible(false);
                }}>
                <Text style={styles.clearButtonText}>Clear</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.applyButton]}
                onPress={() => setFilterVisible(false)}>
                <Text style={styles.applyButtonText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <RefundModal
        visible={showRefundModal}
        bill={refundBill}
        onClose={() => {
          setShowRefundModal(false);
          setRefundBill(null);
        }}
        onSuccess={() => {
          setShowRefundModal(false);
          setRefundBill(null);
          fetchBills();
        }}
      />

      {/* Cancel Options Modal */}
      <Modal
        visible={showCancelOptionsModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCancelOptionsModal(false)}>
        <View style={styles.cancelModalOverlay}>
          <View style={styles.cancelOptionsModalContent}>
            <View style={styles.cancelModalHeader}>
              <Feather name="help-circle" size={48} color="#FF6B6B" />
              <Text style={styles.cancelModalTitle}>Cancel Invoice</Text>
            </View>

            <Text style={styles.cancelOptionsMessage}>
              Please select the appropriate option for canceling this invoice:
            </Text>

            <View style={styles.cancelOptionsContainer}>
              <TouchableOpacity
                style={[
                  styles.cancelOption,
                  selectedCancelOption === 'a' && styles.cancelOptionSelected,
                ]}
                onPress={() => setSelectedCancelOption('a')}>
                <View style={styles.cancelOptionRadio}>
                  {selectedCancelOption === 'a' && (
                    <View style={styles.cancelOptionRadioInner} />
                  )}
                </View>
                <View style={styles.cancelOptionContent}>
                  <Text style={styles.cancelOptionTitle}>
                    a) Bill not sent to customer & not linked with GST
                  </Text>
                  <Text style={styles.cancelOptionDesc}>
                    Invoice will be directly cancelled
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.cancelOption,
                  selectedCancelOption === 'b' && styles.cancelOptionSelected,
                ]}
                onPress={() => setSelectedCancelOption('b')}>
                <View style={styles.cancelOptionRadio}>
                  {selectedCancelOption === 'b' && (
                    <View style={styles.cancelOptionRadioInner} />
                  )}
                </View>
                <View style={styles.cancelOptionContent}>
                  <Text style={styles.cancelOptionTitle}>
                    b) Bill sent to customer or linked with GST
                  </Text>
                  <Text style={styles.cancelOptionDesc}>
                    Remember to cancel on GST portal as well
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.cancelOption,
                  selectedCancelOption === 'c' && styles.cancelOptionSelected,
                ]}
                onPress={() => setSelectedCancelOption('c')}>
                <View style={styles.cancelOptionRadio}>
                  {selectedCancelOption === 'c' && (
                    <View style={styles.cancelOptionRadioInner} />
                  )}
                </View>
                <View style={styles.cancelOptionContent}>
                  <Text style={styles.cancelOptionTitle}>
                    c) GST filing has been completed
                  </Text>
                  <Text style={styles.cancelOptionDesc}>
                    Create Credit Note instead
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            <View style={styles.cancelModalButtons}>
              <TouchableOpacity
                style={[
                  styles.cancelModalButton,
                  styles.cancelModalButtonSecondary,
                ]}
                onPress={() => {
                  setShowCancelOptionsModal(false);
                  setCancelItem(null);
                  setSelectedCancelOption(null);
                }}>
                <Text style={styles.cancelModalButtonSecondaryText}>
                  Go Back
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.cancelModalButton,
                  styles.cancelModalButtonDanger,
                  !selectedCancelOption && styles.cancelModalButtonDisabled,
                ]}
                onPress={proceedWithCancel}
                disabled={!selectedCancelOption}>
                <Text style={styles.cancelModalButtonDangerText}>Proceed</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showCancelModal}
        transparent
        animationType="fade"
        onRequestClose={cancelCancelModal}>
        <KeyboardAvoidingView
          style={{flex: 1}}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView
            contentContainerStyle={{flexGrow: 1}}
            keyboardShouldPersistTaps="handled">
            <View style={styles.cancelModalOverlay}>
              <View style={styles.cancelModalContent}>
                <View style={styles.cancelModalHeader}>
                  <Feather name="alert-triangle" size={48} color="#FF6B6B" />
                  <Text style={styles.cancelModalTitle}>Cancel Invoice</Text>
                </View>

                <Text style={styles.cancelModalMessage}>
                  You are about to cancel Invoice #{cancelItem?.invoice_number}
                </Text>

                {cancelItem && (cancelItem.paid_amount || 0) > 0 && (
                  <View style={styles.cancelPaymentInfo}>
                    <View style={styles.cancelPaymentRow}>
                      <Feather name="info" size={16} color="#FF6B6B" />
                      <Text style={styles.cancelPaymentLabel}>
                        This invoice has received payment:
                      </Text>
                    </View>
                    <View style={styles.cancelPaymentAmountRow}>
                      <Text style={styles.cancelPaymentAmount}>
                        ₹ {cancelItem.paid_amount}
                      </Text>
                      <Text style={styles.cancelPaymentTotal}>
                        out of ₹ {cancelItem.net_amount}
                      </Text>
                    </View>
                    <Text style={styles.cancelPaymentWarning}>
                      This payment entry will also be cancelled.
                    </Text>
                  </View>
                )}

                <View style={styles.cancelConfirmSection}>
                  <Text style={styles.cancelConfirmLabel}>
                    Type{' '}
                    <Text style={styles.cancelConfirmHighlight}>CANCEL</Text> to
                    confirm:
                  </Text>
                  <FloatingInputApp
                    placeholder="Type CANCEL"
                    value={cancelConfirmText}
                    onChangeText={setCancelConfirmText}
                    autoCapitalize="characters"
                    marginTop={scale(8)}
                  />
                </View>

                <View style={styles.cancelModalButtons}>
                  <TouchableOpacity
                    style={[
                      styles.cancelModalButton,
                      styles.cancelModalButtonSecondary,
                    ]}
                    onPress={cancelCancelModal}>
                    <Text style={styles.cancelModalButtonSecondaryText}>
                      Go Back
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.cancelModalButton,
                      styles.cancelModalButtonDanger,
                      cancelConfirmText !== 'CANCEL' &&
                        styles.cancelModalButtonDisabled,
                    ]}
                    onPress={handleCancelBill}
                    disabled={cancelConfirmText !== 'CANCEL'}>
                    <Text style={styles.cancelModalButtonDangerText}>
                      Cancel Invoice
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.GrayWhite || '#f5f5f5',
  },
  topBar: {
    paddingHorizontal: scale(16),
    paddingTop: scale(8),
    paddingBottom: scale(4),
    backgroundColor: Colors.GrayWhite || '#f5f5f5',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    paddingVertical: scale(6),
    paddingHorizontal: scale(12),
    borderRadius: scale(20),
    borderWidth: 1,
    borderColor: Colors.LogoColor,
    backgroundColor: '#fff',
  },
  filterButtonText: {
    marginLeft: scale(6),
    fontSize: scale.font(13),
    color: Colors.LogoColor,
    fontWeight: '500',
  },
  filterBadge: {
    marginLeft: scale(6),
    minWidth: scale(18),
    height: scale(18),
    borderRadius: scale(9),
    backgroundColor: Colors.LogoColor,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    color: '#fff',
    fontSize: scale.font(11),
    fontWeight: '600',
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: scale(16),
    borderTopRightRadius: scale(16),
    padding: scale(16),
  },
  modalTitle: {
    fontSize: scale.font(16),
    fontWeight: '600',
    marginBottom: scale(12),
  },
  modalSubtitle: {
    fontSize: scale.font(14),
    fontWeight: '500',
    marginBottom: scale(8),
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scale(8),
  },
  optionRowActive: {
    backgroundColor: '#f2fff7',
    borderRadius: scale(8),
    paddingHorizontal: scale(4),
  },
  radioOuter: {
    width: scale(18),
    height: scale(18),
    borderRadius: scale(9),
    borderWidth: 1,
    borderColor: Colors.Gray || '#ccc',
    marginRight: scale(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: Colors.LogoColor,
  },
  radioInner: {
    width: scale(10),
    height: scale(10),
    borderRadius: scale(5),
    backgroundColor: Colors.LogoColor,
  },
  optionLabel: {
    fontSize: scale.font(14),
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: scale(16),
    gap: scale(10),
  },
  modalButton: {
    paddingVertical: scale(8),
    paddingHorizontal: scale(16),
    borderRadius: scale(20),
  },
  clearButton: {
    borderWidth: 1,
    borderColor: Colors.Gray || '#999',
  },
  clearButtonText: {
    fontSize: scale.font(13),
    color: Colors.Gray || '#555',
  },
  applyButton: {
    backgroundColor: Colors.LogoColor,
  },
  applyButtonText: {
    fontSize: scale.font(13),
    color: '#fff',
    fontWeight: '600',
  },

  // Cancel Modal Styles
  cancelModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: scale(20),
  },
  cancelModalContent: {
    backgroundColor: '#fff',
    borderRadius: scale(16),
    padding: scale(24),
    width: '100%',
    maxWidth: scale(400),
  },
  cancelModalHeader: {
    alignItems: 'center',
    marginBottom: scale(20),
  },
  cancelModalTitle: {
    fontSize: scale.font(20),
    fontWeight: '700',
    color: Colors.LogoColor,
    marginTop: scale(12),
  },
  cancelModalMessage: {
    fontSize: scale.font(15),
    color: '#333',
    textAlign: 'center',
    marginBottom: scale(20),
    lineHeight: scale(22),
  },
  cancelPaymentInfo: {
    backgroundColor: '#FFF0F0',
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: scale(20),
    borderWidth: 1,
    borderColor: Colors.LogoColorLightShade,
  },
  cancelPaymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(8),
  },
  cancelPaymentLabel: {
    fontSize: scale.font(14),
    color: '#666',
    marginLeft: scale(8),
    fontWeight: '500',
  },
  cancelPaymentAmountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: scale(8),
  },
  cancelPaymentAmount: {
    fontSize: scale.font(24),
    fontWeight: '700',
    color: Colors.LogoColor,
    marginRight: scale(8),
  },
  cancelPaymentTotal: {
    fontSize: scale.font(14),
    color: '#999',
  },
  cancelPaymentWarning: {
    fontSize: scale.font(13),
    color: Colors.LogoColor,
    fontWeight: '500',
  },
  cancelConfirmSection: {
    marginBottom: scale(24),
  },
  cancelConfirmLabel: {
    fontSize: scale.font(15),
    color: '#333',
    fontWeight: '500',
  },
  cancelConfirmHighlight: {
    color: Colors.LogoColor,
    fontWeight: '700',
  },
  cancelModalButtons: {
    flexDirection: 'row',
    gap: scale(12),
  },
  cancelModalButton: {
    flex: 1,
    paddingVertical: scale(14),
    borderRadius: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelModalButtonSecondary: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  cancelModalButtonSecondaryText: {
    fontSize: scale.font(15),
    fontWeight: '600',
    color: '#666',
  },
  cancelModalButtonDanger: {
    backgroundColor: Colors.LogoColor,
  },
  cancelModalButtonDangerText: {
    fontSize: scale.font(15),
    fontWeight: '600',
    color: '#fff',
  },
  cancelModalButtonDisabled: {
    backgroundColor: Colors.LogoColorLightShade,
    opacity: 0.6,
  },

  // Delete Modal Styles
  deleteModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: scale(20),
  },
  deleteModalContent: {
    backgroundColor: '#fff',
    borderRadius: scale(16),
    padding: scale(24),
    width: '100%',
    maxWidth: scale(400),
  },
  deleteModalHeader: {
    alignItems: 'center',
    marginBottom: scale(20),
  },
  deleteModalTitle: {
    fontSize: scale.font(20),
    fontWeight: '700',
    color: '#e53935',
    marginTop: scale(12),
  },
  deleteModalMessage: {
    fontSize: scale.font(15),
    color: '#333',
    textAlign: 'center',
    marginBottom: scale(20),
    lineHeight: scale(22),
  },
  deletePaymentInfo: {
    backgroundColor: '#FFEBEE',
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: scale(16),
    borderWidth: 1,
    borderColor: '#FFCDD2',
  },
  deletePaymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(8),
  },
  deletePaymentLabel: {
    fontSize: scale.font(14),
    color: '#666',
    marginLeft: scale(8),
    fontWeight: '500',
  },
  deletePaymentAmountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: scale(8),
  },
  deletePaymentAmount: {
    fontSize: scale.font(24),
    fontWeight: '700',
    color: '#e53935',
    marginRight: scale(8),
  },
  deletePaymentTotal: {
    fontSize: scale.font(14),
    color: '#999',
  },
  deletePaymentWarning: {
    fontSize: scale.font(13),
    color: '#e53935',
    fontWeight: '500',
  },
  deleteWarningBox: {
    flexDirection: 'row',
    backgroundColor: '#FFF3E0',
    borderRadius: scale(12),
    padding: scale(14),
    marginBottom: scale(20),
    borderWidth: 1,
    borderColor: '#FFE0B2',
    alignItems: 'flex-start',
  },
  deleteWarningText: {
    flex: 1,
    fontSize: scale.font(13),
    color: '#666',
    marginLeft: scale(10),
    lineHeight: scale(19),
  },
  deleteConfirmSection: {
    marginBottom: scale(24),
  },
  deleteConfirmLabel: {
    fontSize: scale.font(15),
    color: '#333',
    fontWeight: '500',
  },
  deleteConfirmHighlight: {
    color: '#e53935',
    fontWeight: '700',
  },
  deleteModalButtons: {
    flexDirection: 'row',
    gap: scale(12),
  },
  deleteModalButton: {
    flex: 1,
    paddingVertical: scale(14),
    borderRadius: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteModalButtonSecondary: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  deleteModalButtonSecondaryText: {
    fontSize: scale.font(15),
    fontWeight: '600',
    color: '#666',
  },
  deleteModalButtonDanger: {
    backgroundColor: '#e53935',
  },
  deleteModalButtonDangerText: {
    fontSize: scale.font(15),
    fontWeight: '600',
    color: '#fff',
  },
  deleteModalButtonDisabled: {
    backgroundColor: '#FFCDD2',
    opacity: 0.6,
  },
  // Cancel Options Modal Styles
  cancelOptionsModalContent: {
    backgroundColor: '#fff',
    borderRadius: scale(20),
    padding: scale(24),
    maxWidth: scale(500),
    width: '90%',
    maxHeight: '80%',
  },
  cancelOptionsMessage: {
    fontSize: scale.font(15),
    color: '#666',
    marginBottom: scale(20),
    lineHeight: scale(22),
  },
  cancelOptionsContainer: {
    marginBottom: scale(24),
  },
  cancelOption: {
    flexDirection: 'row',
    padding: scale(16),
    borderRadius: scale(12),
    borderWidth: 2,
    borderColor: '#E0E0E0',
    marginBottom: scale(12),
    backgroundColor: '#F9F9F9',
  },
  cancelOptionSelected: {
    borderColor: '#FF6B6B',
    backgroundColor: '#FFF5F5',
  },
  cancelOptionRadio: {
    width: scale(20),
    height: scale(20),
    borderRadius: scale(10),
    borderWidth: 2,
    borderColor: '#999',
    marginRight: scale(12),
    marginTop: scale(2),
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelOptionRadioInner: {
    width: scale(10),
    height: scale(10),
    borderRadius: scale(5),
    backgroundColor: '#FF6B6B',
  },
  cancelOptionContent: {
    flex: 1,
  },
  cancelOptionTitle: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(4),
    lineHeight: scale(20),
  },
  cancelOptionDesc: {
    fontSize: scale.font(12),
    color: '#666',
    lineHeight: scale(18),
  },
});
