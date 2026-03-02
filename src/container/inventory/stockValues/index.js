import React, {useState, useEffect, useCallback, useMemo} from 'react';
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
import {getStockValues} from '@services/inventoryService';
import FloatingDropdown from '@components/FloatingDropdown';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import NoDataFound from '@components/NoDataFound';
import api from '@configs/api';

export default function StockValues() {
  const {setLoading, loading} = useLoading();
  const [stockValues, setStockValues] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [totals, setTotals] = useState({
    total_rate_value: 0,
    total_mrp_value: 0,
  });
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 20,
    total: 0,
    last_page: 1,
  });

  // Filter states
  const [medicineId, setMedicineId] = useState(null);
  const [medicineTypeId, setMedicineTypeId] = useState(null);
  const [companyId, setCompanyId] = useState(null);

  // Master data for filters
  const [medicineTypes, setMedicineTypes] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [selectedMedicine, setSelectedMedicine] = useState(null);

  useEffect(() => {
    fetchStockValues();
    fetchMasterData();
  }, []);

  // Fetch master data for filters
  const fetchMasterData = async () => {
    try {
      // Fetch medicine types
      const typesResponse = await api.get('setting/medicine-type');
      if (typesResponse?.data?.success) {
        const typesData = typesResponse.data.data || [];
        setMedicineTypes(
          typesData.map(item => ({id: item.id, name: item.name})),
        );
      }

      // Fetch companies
      const companiesResponse = await api.get('setting/company');
      if (companiesResponse?.data?.success) {
        const companiesData = companiesResponse.data.data || [];
        setCompanies(
          companiesData.map(item => ({id: item.id, name: item.name})),
        );
      }
    } catch (error) {
      console.error('Error fetching master data:', error);
    }
  };

  const fetchStockValues = async (
    isRefreshing = false,
    page = 1,
    customFilters = null,
  ) => {
    if (isRefreshing) setRefreshing(true);
    setLoading(true);
    try {
      // Use custom filters if provided, otherwise use current state
      const currentMedicineId =
        customFilters?.medicine_id !== undefined
          ? customFilters.medicine_id
          : medicineId;
      const currentMedicineTypeId =
        customFilters?.medicine_type_id !== undefined
          ? customFilters.medicine_type_id
          : medicineTypeId;
      const currentCompanyId =
        customFilters?.company_id !== undefined
          ? customFilters.company_id
          : companyId;

      const filters = {
        page,
        per_page: pagination.per_page || 20,
      };

      // Only add filters if they have valid values (not null, undefined, empty string, or 0)
      if (
        currentMedicineId != null &&
        currentMedicineId !== '' &&
        currentMedicineId !== 0 &&
        currentMedicineId !== '0'
      ) {
        filters.medicine_id = Number(currentMedicineId);
      }
      if (
        currentMedicineTypeId != null &&
        currentMedicineTypeId !== '' &&
        currentMedicineTypeId !== 0 &&
        currentMedicineTypeId !== '0'
      ) {
        filters.medicine_type_id = Number(currentMedicineTypeId);
      }
      if (
        currentCompanyId != null &&
        currentCompanyId !== '' &&
        currentCompanyId !== 0 &&
        currentCompanyId !== '0'
      ) {
        filters.company_id = Number(currentCompanyId);
      }

      const response = await getStockValues(filters);

      if (response.status === 200 || response.status === true) {
        const data = response.data?.data || {};
        const list = data.list || [];
        const totalsData = data.totals || {
          total_rate_value: 0,
          total_mrp_value: 0,
        };
        const paginationData = data.pagination || {
          current_page: 1,
          per_page: 20,
          total: 0,
          last_page: 1,
        };

        if (page === 1) {
          setStockValues(list);
        } else {
          setStockValues(prev => [...prev, ...list]);
        }
        setTotals(totalsData);
        setPagination(paginationData);
      } else {
        Alert.alert('Error', 'Failed to fetch stock values');
      }

      if (isRefreshing) setRefreshing(false);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching stock values:', error);
      Alert.alert('Error', 'Failed to fetch stock values. Please try again.');
      if (isRefreshing) setRefreshing(false);
      setLoading(false);
    }
  };

  const handleSearch = () => {
    // Reset pagination and clear existing data
    setStockValues([]);
    setPagination(prev => ({
      ...prev,
      current_page: 1,
      total: 0,
      last_page: 1,
    }));
    // Fetch with current filter values - pass them explicitly to avoid stale closure
    fetchStockValues(false, 1, {
      medicine_id: medicineId,
      medicine_type_id: medicineTypeId,
      company_id: companyId,
    });
  };

  const handleClearFilters = () => {
    // Clear all filter states
    setMedicineId(null);
    setMedicineTypeId(null);
    setCompanyId(null);
    setSelectedMedicine(null);
    // Clear data and reset pagination
    setStockValues([]);
    setPagination({
      current_page: 1,
      per_page: 20,
      total: 0,
      last_page: 1,
    });
    // Fetch without filters after state is cleared
    setTimeout(() => {
      fetchStockValues(false, 1);
    }, 100);
  };

  const handleSelectMedicine = item => {
    if (item && item.id) {
      // Use medicine_id if available, otherwise use pack_id
      // Backend now handles both medicine_id and pack_id filtering
      const filterId = item.medicine_id || item.id;
      setMedicineId(filterId);
      setSelectedMedicine(item);
    } else {
      setMedicineId(null);
      setSelectedMedicine(null);
    }
  };

  // Group stock values by medicine_id
  const groupedStockValues = useMemo(() => {
    if (!stockValues || stockValues.length === 0) return [];

    const grouped = {};
    stockValues.forEach(item => {
      const key = item.medicine_id;
      if (!grouped[key]) {
        grouped[key] = {
          medicine_id: item.medicine_id,
          company_name: item.company_name,
          medicine_name: item.medicine_name,
          package_size: item.package_size,
          batches: [],
        };
      }
      grouped[key].batches.push({
        batch_no: item.batch_no,
        stock: item.stock,
        rate: item.rate,
        mrp: item.mrp,
        rate_value: item.rate_value,
        mrp_value: item.mrp_value,
      });
    });

    return Object.values(grouped);
  }, [stockValues]);

  const renderFilterCard = () => (
    <View style={styles.filterCard}>
      <Text size={16} bold style={styles.filterTitle}>
        Filters
      </Text>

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
            // Clear selection when user types
            setSelectedMedicine(null);
            setMedicineId(null);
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

      {/* Medicine Type Dropdown */}
      <View style={styles.filterRow}>
        {/* <Text style={styles.filterLabel}>Medicine Type</Text> */}
        <FloatingDropdown
          data={medicineTypes}
          selectedValue={medicineTypeId}
          onValueChange={value => {
            setMedicineTypeId(value);
            // Clear medicine selection if type changes
            if (value !== medicineTypeId) {
              setMedicineId(null);
              setSelectedMedicine(null);
            }
          }}
          placeholder="Select Medicine Type"
          containerStyle={styles.dropdownContainer}
        />
      </View>

      {/* Company Dropdown */}
      <View style={styles.filterRow}>
        {/* <Text style={styles.filterLabel}>Medicine Company</Text> */}
        <FloatingDropdown
          data={companies}
          selectedValue={companyId}
          onValueChange={value => {
            setCompanyId(value);
            // Clear medicine selection if company changes
            if (value !== companyId) {
              setMedicineId(null);
              setSelectedMedicine(null);
            }
          }}
          placeholder="Select Company"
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

  const renderSummaryCards = () => (
    <View style={styles.summaryContainer}>
      <View style={[styles.summaryCard, styles.rateCard]}>
        <Text size={14} style={styles.summaryLabel}>
          Total Rate Value
        </Text>
        <Text size={20} bold style={styles.summaryValue}>
          ₹
          {totals.total_rate_value.toLocaleString('en-IN', {
            minimumFractionDigits: 2,
          })}
        </Text>
      </View>
      <View style={[styles.summaryCard, styles.mrpCard]}>
        <Text size={14} style={styles.summaryLabel}>
          Total MRP Value
        </Text>
        <Text size={20} bold style={styles.summaryValue}>
          ₹
          {totals.total_mrp_value.toLocaleString('en-IN', {
            minimumFractionDigits: 2,
          })}
        </Text>
      </View>
    </View>
  );

  const renderStockValueCard = ({item, index}) => {
    const slNo = index + 1;
    const totalStock = item.batches.reduce(
      (sum, batch) => sum + parseFloat(batch.stock || 0),
      0,
    );
    const totalRateValue = item.batches.reduce(
      (sum, batch) => sum + parseFloat(batch.rate_value || 0),
      0,
    );
    const totalMrpValue = item.batches.reduce(
      (sum, batch) => sum + parseFloat(batch.mrp_value || 0),
      0,
    );
    const batchCount = item.batches.length;

    return (
      <View style={styles.card}>
        {/* Card Header */}
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderTop}>
            <View style={styles.slNoBadge}>
              <Text size={12} bold style={styles.slNoText}>
                {slNo}
              </Text>
            </View>
            <View style={styles.medicineInfo}>
              <Text size={14} bold style={styles.companyName}>
                {item.company_name}
              </Text>
              <Text size={13} style={styles.medicineName}>
                {item.medicine_name}
              </Text>
              <Text size={11} style={styles.packageSize}>
                {item.package_size}
              </Text>
            </View>
          </View>

          {/* Summary Info Grid */}
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text size={10} style={styles.summaryLabel}>
                Batches
              </Text>
              <Text size={14} bold style={styles.summaryValue}>
                {batchCount}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text size={10} style={styles.summaryLabel}>
                Total Stock
              </Text>
              <Text size={14} bold style={styles.summaryValue}>
                {totalStock.toFixed(2)}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text size={10} style={styles.summaryLabel}>
                Rate Value
              </Text>
              <Text size={14} bold style={styles.summaryValue}>
                ₹{totalRateValue.toFixed(2)}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text size={10} style={styles.summaryLabel}>
                MRP Value
              </Text>
              <Text size={14} bold style={styles.summaryValue}>
                ₹{totalMrpValue.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        {/* Batch Details Section */}
        <View style={styles.batchSection}>
          <View style={styles.batchSectionHeader}>
            <Text size={12} bold style={styles.batchSectionTitle}>
              Batch Details
            </Text>
            <Text size={11} style={styles.batchCountText}>
              {batchCount} {batchCount === 1 ? 'batch' : 'batches'}
            </Text>
          </View>

          {item.batches.map((batch, batchIndex) => (
            <View
              key={`${item.medicine_id}-${batch.batch_no}-${batchIndex}`}
              style={[
                styles.batchCard,
                batchIndex < batchCount - 1 && styles.batchCardWithBorder,
              ]}>
              <View style={styles.batchCardHeader}>
                <View style={styles.batchNumberBadge}>
                  <Text size={11} bold style={styles.batchNumberText}>
                    {batch.batch_no}
                  </Text>
                </View>
              </View>

              <View style={styles.batchDetailsGrid}>
                <View style={styles.batchDetailItem}>
                  <Text size={10} style={styles.batchDetailLabel}>
                    Stock
                  </Text>
                  <Text size={13} bold style={styles.batchDetailValue}>
                    {batch.stock}
                  </Text>
                </View>
                <View style={styles.batchDetailItem}>
                  <Text size={10} style={styles.batchDetailLabel}>
                    Rate
                  </Text>
                  <Text size={13} bold style={styles.batchDetailValue}>
                    ₹{batch.rate}
                  </Text>
                </View>
                <View style={styles.batchDetailItem}>
                  <Text size={10} style={styles.batchDetailLabel}>
                    MRP
                  </Text>
                  <Text size={13} bold style={styles.batchDetailValue}>
                    ₹{batch.mrp}
                  </Text>
                </View>
                <View style={styles.batchDetailItem}>
                  <Text size={10} style={styles.batchDetailLabel}>
                    Value
                  </Text>
                  <Text size={13} bold style={styles.batchDetailValue}>
                    ₹{batch.rate_value?.toFixed(2) || '0.00'}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderEmptyComponent = () => {
    if (loading) return null;
    return (
      <NoDataFound
        title="No Stock Values Found"
        description="Try adjusting your filters or add medicines to inventory"
      />
    );
  };

  const loadMore = () => {
    if (
      pagination.current_page < pagination.last_page &&
      !loading &&
      !refreshing
    ) {
      fetchStockValues(false, pagination.current_page + 1);
    }
  };

  return (
    <Container style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {renderFilterCard()}
        {renderSummaryCards()}
        <FlatList
          data={groupedStockValues}
          renderItem={renderStockValueCard}
          keyExtractor={item => item.medicine_id.toString()}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchStockValues(true, 1)}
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
  summaryContainer: {
    flexDirection: 'row',
    marginHorizontal: scale(16),
    marginBottom: scale(12),
    gap: scale(12),
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: scale(16),
    borderRadius: scale(8),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  rateCard: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.LogoColor || '#4CAF50',
  },
  mrpCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  summaryLabel: {
    color: Colors.TextSecondary || '#666',
    marginBottom: scale(8),
  },
  summaryValue: {
    color: Colors.TextColor,
  },
  listContainer: {
    paddingHorizontal: scale(16),
    paddingBottom: scale(16),
  },
  card: {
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
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: Colors.BorderColor || '#f0f0f0',
  },
  cardHeaderTop: {
    flexDirection: 'row',
    marginBottom: scale(12),
  },
  slNoBadge: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(8),
    backgroundColor: Colors.LogoColor || '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(12),
  },
  slNoText: {
    color: '#fff',
  },
  medicineInfo: {
    flex: 1,
  },
  companyName: {
    color: Colors.TextColor,
    marginBottom: scale(4),
  },
  medicineName: {
    color: Colors.TextColor,
    marginBottom: scale(2),
  },
  packageSize: {
    color: Colors.TextSecondary || '#666',
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: scale(8),
  },
  summaryItem: {
    flex: 1,
    backgroundColor: Colors.GrayWhite || '#f5f5f5',
    borderRadius: scale(8),
    padding: scale(8),
    alignItems: 'center',
  },
  summaryLabel: {
    color: Colors.TextSecondary || '#666',
    marginBottom: scale(4),
  },
  summaryValue: {
    color: Colors.TextColor,
  },
  batchSection: {
    padding: scale(16),
    backgroundColor: '#fff',
  },
  batchSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(12),
  },
  batchSectionTitle: {
    color: Colors.TextColor,
  },
  batchCountText: {
    color: Colors.TextSecondary || '#666',
  },
  batchCard: {
    backgroundColor: Colors.GrayWhite || '#f9fafb',
    borderRadius: scale(8),
    padding: scale(12),
    marginBottom: scale(8),
    borderLeftWidth: 3,
    borderLeftColor: Colors.LogoColor || '#4CAF50',
  },
  batchCardWithBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.BorderColor || '#e0e0e0',
    marginBottom: scale(8),
    paddingBottom: scale(12),
  },
  batchCardHeader: {
    marginBottom: scale(8),
  },
  batchNumberBadge: {
    backgroundColor: Colors.LogoColor + '20' || '#4CAF5020',
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    borderRadius: scale(6),
    alignSelf: 'flex-start',
  },
  batchNumberText: {
    color: Colors.LogoColor || '#4CAF50',
  },
  batchDetailsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: scale(8),
  },
  batchDetailItem: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: scale(6),
    padding: scale(8),
    alignItems: 'center',
  },
  batchDetailLabel: {
    color: Colors.TextSecondary || '#666',
    marginBottom: scale(4),
  },
  batchDetailValue: {
    color: Colors.TextColor,
  },
});
