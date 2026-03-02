import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ScrollView,
} from 'react-native';
import Container from '@components/Layout/Container';
import Text from '@components/Text';
import scale from '@utils/scale';
import Colors from '@configs/Colors';
import {useLoading} from '@context/LoadingContext';
import {
  getStockHistory,
  getMedicineBatches,
  searchMedicines,
} from '@services/inventoryService';
import FloatingDropdown from '@components/FloatingDropdown';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import NoDataFound from '@components/NoDataFound';

const TRANSACTION_TYPES = [
  {id: '', name: 'All'},
  {id: '1', name: 'Purchase'},
  {id: '2', name: 'Sale'},
  {id: '3', name: 'Return'},
  {id: '4', name: 'Adjustment'},
];

export default function StockHistory() {
  const {setLoading, loading} = useLoading();
  const [historyRows, setHistoryRows] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [medicineInfo, setMedicineInfo] = useState(null);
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

  // Filter states - Default to today's date as string (YYYY-MM-DD)
  const [startDate, setStartDate] = useState(formatDateToString(new Date()));
  const [endDate, setEndDate] = useState(formatDateToString(new Date()));
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [medicineId, setMedicineId] = useState(null);
  const [batchId, setBatchId] = useState(null);
  const [transactionType, setTransactionType] = useState('');

  // Dropdown data
  const [batches, setBatches] = useState([]);

  // Format date for display
  const formatDate = dateString => {
    if (!dateString) return '';
    // dateString is already in YYYY-MM-DD format from FloatingDatePicker
    const [year, month, day] = dateString.split('-');
    return `${day}/${month}/${year}`;
  };

  // Format date for API (YYYY-MM-DD) - dateString is already in this format
  const formatDateForAPI = dateString => {
    if (!dateString) return null;
    // FloatingDatePicker returns YYYY-MM-DD format, so we can use it directly
    return dateString;
  };

  // Load batches when medicine changes
  useEffect(() => {
    if (medicineId) {
      loadBatches();
    } else {
      setBatches([]);
      setBatchId(null);
    }
  }, [medicineId]);

  const loadBatches = async () => {
    try {
      setLoading(true);
      const response = await getMedicineBatches(medicineId);
      if (response?.data?.success) {
        const batchesData = response.data.data || [];
        // Add "All" option at the beginning
        const batchesWithAll = [
          {id: 'all', batch_id: 'all', name: 'All Batches'},
          ...batchesData.map(batch => ({
            id: batch.batch_id,
            batch_id: batch.batch_id,
            name: batch.batch_no,
          })),
        ];
        setBatches(batchesWithAll);
        // Reset batch selection when medicine changes
        setBatchId('all');
      }
    } catch (error) {
      console.error('Error loading batches:', error);
      Alert.alert('Error', 'Failed to load batches');
    } finally {
      setLoading(false);
    }
  };

  const fetchStockHistory = async (isRefreshing = false, page = 1) => {
    if (isRefreshing) setRefreshing(true);
    setLoading(true);

    try {
      // Validate required fields - only start_date and end_date are required
      if (!startDate || !endDate) {
        if (!isRefreshing) {
          Alert.alert(
            'Validation Error',
            'Please select Start Date and End Date',
          );
        }
        return;
      }
      if (!medicineId) {
        if (!isRefreshing) {
          Alert.alert('Validation Error', 'Please select Medicine');
        }
        return;
      }

      const filters = {
        start_date: formatDateForAPI(startDate),
        end_date: formatDateForAPI(endDate),
        page,
        per_page: pagination.per_page || 50,
      };

      // Add optional filters only if they have values
      if (
        medicineId &&
        medicineId !== '0' &&
        medicineId !== 0 &&
        medicineId !== ''
      ) {
        filters.medicine_id = medicineId;
      }

      if (batchId && batchId !== 'all' && batchId !== '0' && batchId !== 0) {
        filters.batch_id = batchId;
      }

      if (transactionType && transactionType !== '') {
        filters.transaction_type = transactionType;
      }

      const response = await getStockHistory(filters);

      if (response?.data?.success) {
        const data = response.data.data || {};
        setHistoryRows(data.rows || []);
        setMedicineInfo(data.medicine || null);
        setPagination(data.pagination || pagination);
      } else {
        Alert.alert(
          'Error',
          response?.data?.message || 'Failed to fetch stock history',
        );
      }
    } catch (error) {
      console.error('Error fetching stock history:', error);
      Alert.alert('Error', 'Failed to fetch stock history. Please try again.');
    } finally {
      if (isRefreshing) setRefreshing(false);
      setLoading(false);
    }
  };

  const handleSearch = () => {
    // Only start_date and end_date are required
    if (!startDate || !endDate) {
      Alert.alert('Validation Error', 'Please select Start Date and End Date');
      return;
    }

    setHistoryRows([]);
    setPagination(prev => ({
      ...prev,
      current_page: 1,
      total: 0,
      last_page: 1,
    }));
    fetchStockHistory(false, 1);
  };

  const handleClearFilters = () => {
    const today = formatDateToString(new Date());
    setStartDate(today);
    setEndDate(today);
    setSelectedMedicine(null);
    setMedicineId(null);
    setBatchId(null);
    setTransactionType('');
    setBatches([]);
    setHistoryRows([]);
    setMedicineInfo(null);
    setPagination({
      current_page: 1,
      per_page: 50,
      total: 0,
      last_page: 1,
    });
  };

  const handleSelectMedicine = item => {
    if (item && item.id) {
      // Use medicine_id from backend response, or fallback to id
      const medId = item.medicine_id || item.id;
      setMedicineId(medId);
      setSelectedMedicine(item);
    } else {
      setMedicineId(null);
      setSelectedMedicine(null);
    }
  };

  const renderFilterCard = () => (
    <View style={styles.filterCard}>
      <Text size={16} bold style={styles.filterTitle}>
        Filters
      </Text>

      {/* Start Date */}
      <View style={styles.filterRow}>
        {/* <Text style={styles.filterLabel}>Start Date</Text> */}
        <FloatingDatePickerApp
          value={startDate}
          onChangeDate={setStartDate}
          placeholder="Select Start Date"
          style={styles.datePicker}
        />
      </View>

      {/* End Date */}
      <View style={styles.filterRow}>
        {/* <Text style={styles.filterLabel}>End Date</Text> */}
        <FloatingDatePickerApp
          value={endDate}
          onChangeDate={setEndDate}
          placeholder="Select End Date"
          style={styles.datePicker}
        />
      </View>

      {/* Medicine Name Autocomplete */}
      <View style={styles.filterRow}>
        {/* <Text style={styles.filterLabel}>Medicine Name</Text> */}
        <Autocomplete
          title=""
          value={
            selectedMedicine?.medicine_name || selectedMedicine?.name || ''
          }
          onSelectItem={handleSelectMedicine}
          onChangeText={() => {
            setSelectedMedicine(null);
            setMedicineId(null);
            setBatches([]);
            setBatchId(null);
          }}
          placeholder="Search medicine..."
          endpoint="inventory/medicine-stock/search"
          minLength={2}
          searchKey="medicine_name"
          marginTop={0}
          clearInput={false}
          allowFreeText={false}
        />
      </View>

      {/* Batch Dropdown */}
      <View style={styles.filterRow}>
        {/* <Text style={styles.filterLabel}>Batch</Text> */}
        <FloatingDropdown
          data={batches}
          selectedValue={batchId}
          onValueChange={setBatchId}
          placeholder="Select Batch"
          containerStyle={styles.dropdownContainer}
          disabled={!medicineId}
        />
      </View>

      {/* Transaction Type Dropdown */}
      <View style={styles.filterRow}>
        {/* <Text style={styles.filterLabel}>Transaction Type</Text> */}
        <FloatingDropdown
          data={TRANSACTION_TYPES}
          selectedValue={transactionType}
          onValueChange={setTransactionType}
          placeholder="Select Transaction Type"
          containerStyle={styles.dropdownContainer}
        />
      </View>

      {/* Action Buttons */}
      <View style={styles.filterActions}>
        <TouchableOpacity
          style={[styles.button, styles.searchButton]}
          onPress={handleSearch}>
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.clearButton]}
          onPress={handleClearFilters}>
          <Text style={styles.clearButtonText}>Clear</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderMedicineInfo = () => {
    if (!medicineInfo) return null;

    return (
      <View style={styles.medicineInfoCard}>
        <Text size={16} bold style={styles.medicineInfoTitle}>
          Medicine Details
        </Text>
        {medicineInfo.company_name && (
          <View style={styles.medicineInfoRow}>
            <Text style={styles.medicineInfoLabel}>Company:</Text>
            <Text style={styles.medicineInfoValue}>
              {medicineInfo.company_name}
            </Text>
          </View>
        )}
        {medicineInfo.medicine_name && (
          <View style={styles.medicineInfoRow}>
            <Text style={styles.medicineInfoLabel}>Medicine:</Text>
            <Text style={styles.medicineInfoValue}>
              {medicineInfo.medicine_name}
            </Text>
          </View>
        )}
        {medicineInfo.package_size && (
          <View style={styles.medicineInfoRow}>
            <Text style={styles.medicineInfoLabel}>Package:</Text>
            <Text style={styles.medicineInfoValue}>
              {medicineInfo.package_size}
            </Text>
          </View>
        )}
      </View>
    );
  };

  const renderTableHeader = () => (
    <View style={styles.tableHeader}>
      <View style={[styles.tableHeaderCell, styles.dateCell]}>
        <Text size={12} bold style={styles.tableHeaderText}>
          Date
        </Text>
      </View>
      <View style={[styles.tableHeaderCell, styles.stockCell]}>
        <Text size={12} bold style={styles.tableHeaderText}>
          Opening
        </Text>
      </View>
      <View style={[styles.tableHeaderCell, styles.changeCell]}>
        <Text size={12} bold style={styles.tableHeaderText}>
          Change
        </Text>
      </View>
      <View style={[styles.tableHeaderCell, styles.stockCell]}>
        <Text size={12} bold style={styles.tableHeaderText}>
          Closing
        </Text>
      </View>
      <View style={[styles.tableHeaderCell, styles.typeCell]}>
        <Text size={12} bold style={styles.tableHeaderText}>
          Type
        </Text>
      </View>
      {/* <View style={[styles.tableHeaderCell, styles.userCell]}>
        <Text size={12} bold style={styles.tableHeaderText}>
          User
        </Text>
      </View> */}
    </View>
  );

  const renderHistoryRow = ({item, index}) => {
    const changeColor = item.change >= 0 ? Colors.success : Colors.error;
    const changeSign = item.change >= 0 ? '+' : '';

    return (
      <View style={styles.tableRow}>
        <View style={[styles.tableCell, styles.dateCell]}>
          <Text size={11} style={styles.tableCellText}>
            {formatDate(item.date)}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.stockCell]}>
          <Text size={11} style={styles.tableCellText}>
            {item.opening_stock.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.changeCell]}>
          <Text size={11} style={[styles.tableCellText, {color: changeColor}]}>
            {changeSign}
            {item.change.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.stockCell]}>
          <Text size={11} style={styles.tableCellText}>
            {item.closing_stock.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.typeCell]}>
          <Text size={11} style={styles.tableCellText}>
            {item.transaction_type}
          </Text>
        </View>
        {/* <View style={[styles.tableCell, styles.userCell]}>
          <Text size={11} style={styles.tableCellText} numberOfLines={1}>
            {item.user_name}
          </Text>
        </View> */}
      </View>
    );
  };

  const renderEmptyComponent = () => (
    <NoDataFound message="No stock history found. Please select filters and search." />
  );

  return (
    <Container style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {renderFilterCard()}
        {renderMedicineInfo()}
        {historyRows.length > 0 && renderTableHeader()}
        <FlatList
          data={historyRows}
          renderItem={renderHistoryRow}
          keyExtractor={(item, index) => `history-${item.date}-${index}`}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchStockHistory(true, pagination.current_page)}
              tintColor={Colors.LogoColor}
              colors={[Colors.LogoColor]}
            />
          }
          ListEmptyComponent={renderEmptyComponent}
          scrollEnabled={false}
          nestedScrollEnabled
        />
      </ScrollView>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.GrayWhite,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: scale(16),
  },
  filterCard: {
    backgroundColor: '#fff',
    marginHorizontal: scale(16),
    marginTop: scale(16),
    marginBottom: scale(12),
    padding: scale(16),
    borderRadius: scale(8),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  filterTitle: {
    marginBottom: scale(12),
    color: Colors.TextColor,
  },
  filterRow: {
    marginBottom: scale(16),
  },
  filterLabel: {
    fontSize: scale(14),
    marginBottom: scale(8),
    color: Colors.TextColor,
  },
  datePicker: {
    marginTop: 0,
  },
  dropdownContainer: {
    marginTop: scale(4),
  },
  filterActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: scale(8),
  },
  button: {
    flex: 1,
    paddingVertical: scale(12),
    borderRadius: scale(6),
    alignItems: 'center',
    marginHorizontal: scale(4),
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
    backgroundColor: '#fff',
    marginHorizontal: scale(16),
    marginBottom: scale(12),
    padding: scale(16),
    borderRadius: scale(8),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  medicineInfoTitle: {
    marginBottom: scale(12),
    color: Colors.TextColor,
  },
  medicineInfoRow: {
    flexDirection: 'row',
    marginBottom: scale(8),
  },
  medicineInfoLabel: {
    fontSize: scale(13),
    color: Colors.TextSecondary || '#666',
    width: scale(80),
  },
  medicineInfoValue: {
    fontSize: scale(13),
    color: Colors.TextColor,
    flex: 1,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: Colors.LogoColor,
    paddingVertical: scale(10),
    paddingHorizontal: scale(8),
    borderTopLeftRadius: scale(6),
    borderTopRightRadius: scale(6),
    marginHorizontal: scale(16),
    marginBottom: scale(12),
  },
  tableHeaderCell: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  tableHeaderText: {
    color: '#fff',
  },
  dateCell: {
    width: scale(70),
  },
  stockCell: {
    width: scale(60),
  },
  changeCell: {
    width: scale(60),
  },
  typeCell: {
    width: scale(70),
  },
  userCell: {
    flex: 1,
  },
  tableRow: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: scale(10),
    paddingHorizontal: scale(8),
    borderBottomWidth: 1,
    borderBottomColor: Colors.BorderColor || '#e0e0e0',
  },
  tableCell: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  tableCellText: {
    color: Colors.TextColor,
    textAlign: 'center',
  },
  listContainer: {
    paddingHorizontal: scale(16),
    paddingBottom: scale(16),
  },
});
