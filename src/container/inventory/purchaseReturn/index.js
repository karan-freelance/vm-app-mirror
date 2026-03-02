'use client';

import {useEffect, useState} from 'react';
import {
  StyleSheet,
  Platform,
  UIManager,
  ActivityIndicator,
  View,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import Colors from '@configs/Colors';
import Routes from '@configs/Routes';
import {useNavigation} from '@react-navigation/native';
import CardList from '@components/CardList';
import {AlertError} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import scale from '@utils/scale';
import Text from '@components/Text';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import * as purchaseReturnService from '@services/purchaseReturnService';
import * as purchaseService from '@services/purchaseService';

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export default function PurchaseReturnList({navigation}) {
  const {navigate} = useNavigation();
  useCustomBack(Routes.MainTab);

  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [suppliers, setSuppliers] = useState([]);
  const [loadingSuppliers, setLoadingSuppliers] = useState(false);
  const [bills, setBills] = useState([]);

  const [filterVisible, setFilterVisible] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [selectedSupplierId, setSelectedSupplierId] = useState(null);
  const [selectedBillId, setSelectedBillId] = useState(null);

  const fetchSuppliers = async () => {
    try {
      setLoadingSuppliers(true);
      const response = await purchaseService.getSuppliers();
      if (response?.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.data || [];
        setSuppliers(data.map(s => ({id: s.id, name: s.name || s.company_name || 'Unknown'})));
      }
    } catch (error) {
      console.error('Error fetching suppliers:', error);
      setSuppliers([]);
    } finally {
      setLoadingSuppliers(false);
    }
  };

  const fetchBills = async () => {
    try {
      const response = await purchaseService.getPurchases({});
      if (response?.data) {
        const data = Array.isArray(response.data) ? response.data : response.data.data || [];
        setBills(data.map(b => ({id: b.id, name: b.bill_number || 'Bill #' + b.id})));
      }
    } catch (error) {
      setBills([]);
    }
  };

  const fetchReturns = async (filters = {}) => {
    try {
      setLoading(true);
      const params = {};
      if (filters.from_date) params.from_date = filters.from_date;
      if (filters.to_date) params.to_date = filters.to_date;
      if (filters.supplier_id) params.supplier_id = filters.supplier_id;
      if (filters.purchase_bill_id) params.purchase_bill_id = filters.purchase_bill_id;
      const response = await purchaseReturnService.getPurchaseReturns(params);
      const data = response?.data?.data ?? (Array.isArray(response?.data) ? response.data : []);
      setReturns(data);
    } catch (error) {
      console.error('Error fetching returns:', error);
      AlertError('Error', 'Failed to load purchase returns');
      setReturns([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
    fetchBills();
    fetchReturns({});
  }, []);

  const handleApplyFilter = () => {
    fetchReturns({
      from_date: startDate || undefined,
      to_date: endDate || undefined,
      supplier_id: selectedSupplierId || undefined,
      purchase_bill_id: selectedBillId || undefined,
    });
    setFilterVisible(false);
  };

  const resetFilters = () => {
    setStartDate(null);
    setEndDate(null);
    setSelectedSupplierId(null);
    setSelectedBillId(null);
    fetchReturns({});
    setFilterVisible(false);
  };

  const listConfig = {
    title: 'Purchase Bill Returns',
    cardConfig: {
      titleField: 'return_no',
      subtitleFields: [
        {key: 'bill_number', label: 'Medicine Bill No', icon: 'file-text', iconType: 'Feather', render: v => v || 'N/A'},
        {key: 'supplier_name', label: 'Supplier', icon: 'truck', iconType: 'Feather', render: v => v || 'N/A'},
        {key: 'remark', label: 'Remark', icon: 'message-square', iconType: 'Feather', render: v => v || '-'},
      ],
      rightField: {
        key: 'return_date',
        render: v => `${v}`,
        containerStyle: {backgroundColor: '#E3F6E9'},
      },
      actionButtons: [
        {type: 'small', action: 'view', text: 'View', icon: 'eye', iconType: 'Feather', iconColor: Colors.LogoColor, textColor: Colors.LogoColor, style: {borderColor: Colors.LogoColor}},
      ],
      showViewMore: false,
    },
    menuActions: [
      {key: 'view', text: 'View', icon: 'eye', iconType: 'Feather', color: '#333', divider: true},
    ],
    addButtonConfig: null,
    emptyStateConfig: {
      icon: 'file-text',
      title: 'No purchase returns found',
      subtitle: 'To create a new Return go to Purchase Bills Section',
    },
  };

  const handleActionPress = (action, item) => {
    if (action === 'view') {
      navigate(Routes.PurchaseReturnView, {returnId: item.id});
    }
  };

  const handleMenuActionPress = (action, item) => {
    handleActionPress(action, item);
  };

  if (loading) {
    return (
      <ActivityIndicator style={{flex: 1, justifyContent: 'center'}} size="large" color={Colors.LogoColor} />
    );
  }

  const dataWithBill = returns.map(r => ({
    ...r,
    bill_number: r.bill_number || r.purchase_bill?.bill_number || '',
  }));

  return (
    <View style={{flex: 1}}>
      <CardList
        data={dataWithBill}
        listConfig={listConfig}
        onActionPress={handleActionPress}
        onMenuActionPress={handleMenuActionPress}
        navigation={navigation}
        onPullToRefresh={() => fetchReturns({})}
        showFilterButton={true}
        onFilterPress={() => setFilterVisible(true)}
        filterBadgeCount={0}
      />

      <View style={styles.noteContainer}>
        <Text style={styles.noteText}>
          Note: To create a new Return go to{' '}
          <Text style={styles.noteLink} onPress={() => navigate(Routes.PurchaseBillList)}>
            Purchase Bills Section
          </Text>
        </Text>
      </View>

      <Modal visible={filterVisible} transparent animationType="slide" onRequestClose={() => setFilterVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Search</Text>
            <View style={styles.filterSection}>
              <View style={styles.row}>
                <View style={styles.flex}>
                  <FloatingDatePickerApp value={startDate} onChangeDate={setStartDate} placeholder="Start Date" marginTop={10} />
                </View>
                <View style={styles.flex}>
                  <FloatingDatePickerApp value={endDate} onChangeDate={setEndDate} placeholder="End Date" marginTop={10} />
                </View>
              </View>
              <FloatingDropdownApp
                placeholder="Select Supplier"
                data={suppliers}
                selectedValue={selectedSupplierId}
                onValueChange={setSelectedSupplierId}
                marginTop={16}
                loading={loadingSuppliers}
              />
              <FloatingDropdownApp
                placeholder="Medicine Bill No"
                data={bills}
                selectedValue={selectedBillId}
                onValueChange={setSelectedBillId}
                marginTop={16}
              />
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalButtonSecondary} onPress={resetFilters}>
                <Text style={styles.modalButtonSecondaryText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalButtonPrimary} onPress={handleApplyFilter}>
                <Text style={styles.modalButtonPrimaryText}>Search</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  noteContainer: {padding: scale(16), alignItems: 'center', backgroundColor: '#f8f9fa'},
  noteText: {fontSize: scale.font(13), color: '#666'},
  noteLink: {color: Colors.LogoColor, fontWeight: '600'},
  modalOverlay: {flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end'},
  modalContent: {backgroundColor: '#fff', borderTopLeftRadius: scale(24), borderTopRightRadius: scale(24), padding: scale(24), maxHeight: '80%'},
  modalTitle: {fontSize: scale.font(20), fontWeight: 'bold', color: '#1a1a1a', marginBottom: scale(20)},
  filterSection: {marginBottom: scale(20)},
  row: {flexDirection: 'row', gap: scale(10)},
  flex: {flex: 1},
  modalButtons: {flexDirection: 'row', gap: scale(12), marginTop: scale(10)},
  modalButtonSecondary: {flex: 1, paddingVertical: scale(12), borderRadius: scale(12), alignItems: 'center', backgroundColor: '#f5f5f5'},
  modalButtonSecondaryText: {color: '#666', fontWeight: '600', fontSize: scale.font(15)},
  modalButtonPrimary: {flex: 1, paddingVertical: scale(12), borderRadius: scale(12), alignItems: 'center', backgroundColor: Colors.LogoColor},
  modalButtonPrimaryText: {color: '#fff', fontWeight: '600', fontSize: scale.font(15)},
});
