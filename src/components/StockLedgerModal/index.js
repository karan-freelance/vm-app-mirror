import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  Alert,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import Container from '@components/Layout/Container';
import Text from '@components/Text';
import scale from '@utils/scale';
import Colors from '@configs/Colors';
import {useLoading} from '@context/LoadingContext';
import {getStockLedger, getMedicineDetails} from '@services/inventoryService';
import NoDataFound from '@components/NoDataFound';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import FloatingDropdown from '@components/FloatingDropdown';

const TRANSACTION_TYPES = [
  {id: '', name: 'All'},
  {id: '1', name: 'Purchase'},
  {id: '2', name: 'Sale'},
  {id: '3', name: 'Purchase Return'},
  {id: '4', name: 'Sale Return'},
  {id: '5', name: 'Adjustment'},
  {id: '6', name: 'Discard'},
];

export default function StockLedgerModal({
  visible,
  onClose,
  medicineId,
  medicineData,
}) {
  const {setLoading, loading} = useLoading();
  const [ledgerEntries, setLedgerEntries] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingBatches, setLoadingBatches] = useState(false);
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 50,
    total: 0,
    last_page: 1,
  });

  // Format date to YYYY-MM-DD string (required by FloatingDatePicker)
  const formatDateToString = date => {
    if (!date) return null;
    const d = date instanceof Date ? date : new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Filter states - Default to last 30 days
  const defaultStartDate = new Date();
  defaultStartDate.setDate(defaultStartDate.getDate() - 30);
  const [startDate, setStartDate] = useState(
    formatDateToString(defaultStartDate),
  );
  const [endDate, setEndDate] = useState(formatDateToString(new Date()));
  const [batchId, setBatchId] = useState('');
  const [transactionType, setTransactionType] = useState('');

  // Dropdown data
  const [batches, setBatches] = useState([]);

  // Format date for display
  const formatDate = dateString => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-');
    return `${day}/${month}/${year}`;
  };

  // Load batches when medicine changes
  useEffect(() => {
    if (visible && medicineId) {
      loadBatches();
      fetchStockLedger();
    }
  }, [visible, medicineId]);

  const loadBatches = async () => {
    if (!medicineId) return;

    setLoadingBatches(true);
    try {
      // medicineId is actually medicine_pack_id
      const response = await getMedicineDetails(medicineId);
      if (response?.data?.success && response.data.data) {
        const batchesData = response.data.data.batches || [];
        // Add "All" option at the beginning
        const batchesWithAll = [
          {id: 'all', batch_id: 'all', name: 'All Batches'},
          ...batchesData.map(batch => ({
            id: batch.id,
            batch_id: batch.id,
            name: batch.batch_no || `Batch ${batch.id}`,
          })),
        ];
        setBatches(batchesWithAll);
      } else {
        // Fallback to "All Batches" only
        setBatches([{id: 'all', batch_id: 'all', name: 'All Batches'}]);
      }
    } catch (error) {
      // Fallback to "All Batches" only
      setBatches([{id: 'all', batch_id: 'all', name: 'All Batches'}]);
    } finally {
      setLoadingBatches(false);
    }
  };

  const fetchStockLedger = async (page = 1, isRefreshing = false) => {
    if (!medicineId) {
      return;
    }

    if (isRefreshing) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const filters = {
        medicine_pack_id: medicineId, // medicineId is actually medicine_pack_id from MedicineStock
        page,
        per_page: pagination.per_page,
      };

      if (startDate) {
        filters.start_date = startDate;
      }
      if (endDate) {
        filters.end_date = endDate;
      }
      if (batchId && batchId !== 'all' && batchId !== '') {
        filters.batch_id = batchId;
      }
      if (transactionType && transactionType !== '') {
        filters.transaction_type = transactionType;
      }

      const response = await getStockLedger(filters);

      if (response?.data?.success) {
        const data = response.data.data || {};
        if (page === 1) {
          setLedgerEntries(data.list || []);
        } else {
          setLedgerEntries(prev => [...prev, ...(data.list || [])]);
        }
        setPagination({
          current_page: data.pagination?.current_page || page,
          per_page: data.pagination?.per_page || pagination.per_page,
          total: data.pagination?.total || 0,
          last_page: data.pagination?.last_page || 1,
        });
      } else {
        Alert.alert(
          'Error',
          response?.data?.message || 'Failed to fetch stock ledger',
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch stock ledger. Please try again.');
    } finally {
      if (isRefreshing) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  };

  const handleSearch = () => {
    setPagination(prev => ({...prev, current_page: 1}));
    fetchStockLedger(1);
  };

  const handleClearFilters = () => {
    const defaultStartDate = new Date();
    defaultStartDate.setDate(defaultStartDate.getDate() - 30);
    setStartDate(formatDateToString(defaultStartDate));
    setEndDate(formatDateToString(new Date()));
    setBatchId('');
    setTransactionType('');
    setPagination(prev => ({...prev, current_page: 1}));
  };

  const handleLoadMore = () => {
    if (
      !loading &&
      pagination.current_page < pagination.last_page &&
      ledgerEntries.length > 0
    ) {
      fetchStockLedger(pagination.current_page + 1);
    }
  };

  const onRefresh = useCallback(() => {
    fetchStockLedger(1, true);
  }, [startDate, endDate, batchId, transactionType]);

  const renderFilterCard = () => (
    <View style={styles.filterCard}>
      <Text size={16} bold style={styles.filterTitle}>
        Filters
      </Text>

      <View style={styles.filterRow}>
        <View style={styles.datePickerWrapper}>
          <FloatingDatePickerApp
            placeholder="Start Date"
            value={startDate}
            onValueChange={setStartDate}
            containerStyle={styles.datePickerContainer}
          />
        </View>
        <View style={styles.datePickerWrapper}>
          <FloatingDatePickerApp
            placeholder="End Date"
            value={endDate}
            onValueChange={setEndDate}
            containerStyle={styles.datePickerContainer}
          />
        </View>
      </View>

      <View style={styles.filterRow}>
        <View style={styles.dropdownWrapper}>
          <FloatingDropdown
            data={batches}
            selectedValue={batchId}
            onValueChange={value => setBatchId(value)}
            placeholder="Select Batch"
            containerStyle={styles.dropdownContainer}
          />
        </View>
        <View style={styles.dropdownWrapper}>
          <FloatingDropdown
            data={TRANSACTION_TYPES}
            selectedValue={transactionType}
            onValueChange={value => setTransactionType(value)}
            placeholder="Type"
            containerStyle={styles.dropdownContainer}
          />
        </View>
      </View>

      <View style={styles.filterActions}>
        <TouchableOpacity
          style={[styles.filterButton, styles.searchButton]}
          onPress={handleSearch}>
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, styles.clearButton]}
          onPress={handleClearFilters}>
          <Text style={styles.clearButtonText}>Clear</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderMedicineInfo = () => {
    if (!medicineData) return null;

    return (
      <View style={styles.medicineInfoCard}>
        <Text size={14} bold style={styles.medicineInfoTitle}>
          Medicine Information
        </Text>
        <View style={styles.medicineInfoRow}>
          <Text size={12} style={styles.medicineInfoLabel}>
            Name:
          </Text>
          <Text size={12} style={styles.medicineInfoValue}>
            {medicineData.medicine_name || medicineData.name || 'N/A'}
          </Text>
        </View>
        {medicineData.company && (
          <View style={styles.medicineInfoRow}>
            <Text size={12} style={styles.medicineInfoLabel}>
              Company:
            </Text>
            <Text size={12} style={styles.medicineInfoValue}>
              {medicineData.company}
            </Text>
          </View>
        )}
      </View>
    );
  };

  const renderLedgerRow = ({item}) => {
    const qtyChange = parseFloat(item.qty_change) || 0;
    const qty = Math.abs(qtyChange);
    const inOut = qtyChange > 0 ? 'IN' : 'OUT';

    return (
      <View style={styles.ledgerCard}>
        <View style={styles.cardHeader}>
          <View style={styles.batchHeaderRow}>
            <View style={styles.batchNumberBadge}>
              <Text size={11} bold style={styles.batchNumberText}>
                {item.batch_no || 'N/A'}
              </Text>
            </View>
            <View style={styles.dateBadge}>
              <Text size={11} style={styles.dateText}>
                {item.date ? formatDate(item.date) : 'N/A'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.dataRow}>
            <View style={styles.dataItem}>
              <Text size={11} style={styles.dataLabel}>
                Qty
              </Text>
              <Text size={13} bold style={styles.dataValue}>
                {qty.toFixed(2)}
              </Text>
            </View>
            <View style={styles.dataItem}>
              <Text size={11} style={styles.dataLabel}>
                Type
              </Text>
              <Text
                size={13}
                bold
                style={[
                  styles.dataValue,
                  inOut === 'IN' ? styles.positiveValue : styles.negativeValue,
                ]}>
                {inOut}
              </Text>
            </View>
            <View style={styles.dataItem}>
              <Text size={11} style={styles.dataLabel}>
                Transaction
              </Text>
              <Text size={13} bold style={styles.dataValue}>
                {item.transaction_type_text || item.transaction_type || 'N/A'}
              </Text>
            </View>
          </View>
          {item.remarks && (
            <View style={styles.remarksRow}>
              <Text size={11} style={styles.remarksLabel}>
                Remarks:
              </Text>
              <Text size={11} style={styles.remarksValue}>
                {item.remarks}
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
      statusBarTranslucent>
      <View style={styles.modalOverlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={styles.modalHeaderLeft}>
              <Text size={18} bold style={styles.modalTitle}>
                Stock Ledger
              </Text>
              {medicineData && (
                <>
                  <Text size={12} style={styles.modalSubtitle}>
                    {medicineData.medicine_name || medicineData.name}
                  </Text>
                  {medicineData.company && (
                    <Text size={11} style={styles.modalSubtitle}>
                      {medicineData.company}
                    </Text>
                  )}
                </>
              )}
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <FontAwesome
                name="times"
                size={scale(20)}
                color={Colors.TextColor}
              />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <View style={styles.modalBody} pointerEvents="box-none">
            {(loading || loadingBatches) && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color={Colors.LogoColor} />
              </View>
            )}
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={true}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  tintColor={Colors.LogoColor}
                  colors={[Colors.LogoColor]}
                />
              }>
              {renderFilterCard()}
              {renderMedicineInfo()}
              {ledgerEntries.length > 0 ? (
                <FlatList
                  data={ledgerEntries}
                  renderItem={renderLedgerRow}
                  keyExtractor={(item, index) =>
                    `ledger-${item.id || index}-${item.date}`
                  }
                  scrollEnabled={false}
                  onEndReached={handleLoadMore}
                  onEndReachedThreshold={0.5}
                  ListEmptyComponent={
                    <NoDataFound message="No ledger entries found." />
                  }
                />
              ) : (
                !loading && (
                  <View style={styles.emptyContainer}>
                    <NoDataFound message="No ledger entries found." />
                  </View>
                )
              )}
            </ScrollView>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: Colors.White,
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    maxHeight: '95%',
    minHeight: '90%',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -2},
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
    flexDirection: 'column',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: scale(16),
    borderBottomWidth: 1,
    borderBottomColor: Colors.BorderColor || '#e0e0e0',
  },
  modalHeaderLeft: {
    flex: 1,
    paddingRight: scale(8),
  },
  modalTitle: {
    color: Colors.TextColor,
    marginBottom: scale(4),
  },
  modalSubtitle: {
    color: Colors.TextSecondary || '#666',
    marginTop: scale(2),
  },
  closeButton: {
    padding: scale(4),
    marginLeft: scale(8),
  },
  modalBody: {
    flex: 1,
    minHeight: 0,
    maxHeight: '100%',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: scale(16),
    paddingTop: scale(8),
    paddingBottom: scale(40),
    flexGrow: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    elevation: 1000,
  },
  loadingText: {
    marginTop: scale(12),
    color: Colors.TextColor,
  },
  filterCard: {
    backgroundColor: Colors.White,
    borderRadius: scale(12),
    padding: scale(16),
    marginTop: scale(8),
    marginBottom: scale(12),
    marginHorizontal: scale(0),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  filterTitle: {
    color: Colors.TextColor,
    marginBottom: scale(12),
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: scale(12),
    gap: scale(8),
    flexWrap: 'wrap',
  },
  datePickerWrapper: {
    flex: 1,
    minWidth: scale(140),
    maxWidth: '48%',
  },
  datePickerContainer: {
    width: '100%',
  },
  dropdownWrapper: {
    flex: 1,
    minWidth: scale(140),
    maxWidth: '48%',
  },
  dropdownContainer: {
    width: '100%',
  },
  filterActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: scale(12),
    marginTop: scale(8),
  },
  filterButton: {
    flex: 1,
    paddingVertical: scale(12),
    borderRadius: scale(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchButton: {
    backgroundColor: Colors.LogoColor,
  },
  searchButtonText: {
    color: '#fff',
    fontSize: scale(14),
    fontWeight: '600',
  },
  clearButton: {
    backgroundColor: Colors.GrayWhite || '#f5f5f5',
    borderWidth: 1,
    borderColor: Colors.BorderColor || '#ddd',
  },
  clearButtonText: {
    color: Colors.TextColor,
    fontSize: scale(14),
    fontWeight: '600',
  },
  medicineInfoCard: {
    backgroundColor: Colors.White,
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: scale(12),
    marginHorizontal: scale(0),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  medicineInfoTitle: {
    color: Colors.TextColor,
    marginBottom: scale(12),
  },
  medicineInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: scale(8),
    borderBottomWidth: 1,
    borderBottomColor: Colors.BorderColor || '#f0f0f0',
  },
  medicineInfoLabel: {
    color: Colors.TextSecondary || '#666',
    fontWeight: '500',
  },
  medicineInfoValue: {
    color: Colors.TextColor,
    fontWeight: '700',
  },
  emptyContainer: {
    paddingHorizontal: scale(16),
    paddingTop: scale(20),
  },
  ledgerCard: {
    backgroundColor: '#fff',
    borderRadius: scale(12),
    marginBottom: scale(16),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    padding: scale(16),
    backgroundColor: Colors.LogoColor || '#4CAF50',
    borderBottomWidth: 1,
    borderBottomColor: Colors.BorderColor || '#e0e0e0',
  },
  batchHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  batchNumberBadge: {
    backgroundColor: '#fff',
    paddingHorizontal: scale(10),
    paddingVertical: scale(6),
    borderRadius: scale(8),
  },
  batchNumberText: {
    color: Colors.LogoColor || '#4CAF50',
  },
  dateBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: scale(10),
    paddingVertical: scale(6),
    borderRadius: scale(8),
  },
  dateText: {
    color: '#fff',
    fontWeight: '600',
  },
  cardBody: {
    padding: scale(16),
  },
  dataRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: scale(12),
  },
  dataItem: {
    width: '48%',
    marginBottom: scale(12),
    padding: scale(12),
    backgroundColor: Colors.GrayWhite || '#f5f5f5',
    borderRadius: scale(8),
  },
  dataLabel: {
    color: Colors.TextSecondary || '#666',
    marginBottom: scale(4),
  },
  dataValue: {
    color: Colors.TextColor,
  },
  positiveValue: {
    color: Colors.LogoColor || '#4CAF50',
  },
  negativeValue: {
    color: '#f44336',
  },
  remarksRow: {
    marginTop: scale(8),
    paddingTop: scale(12),
    borderTopWidth: 1,
    borderTopColor: Colors.BorderColor || '#f0f0f0',
  },
  remarksLabel: {
    color: Colors.TextSecondary || '#666',
    marginBottom: scale(4),
  },
  remarksValue: {
    color: Colors.TextColor,
  },
});
