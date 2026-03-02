import React, {useState, useEffect} from 'react';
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
import {getStockStatement} from '@services/inventoryService';
import FloatingDropdown from '@components/FloatingDropdown';
import NoDataFound from '@components/NoDataFound';
import api from '@configs/api';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import StockStatementDetail from './StockStatementDetail';

// Generate year options (current year and 5 years back)
const getYearOptions = () => {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let i = 0; i < 6; i++) {
    years.push({id: currentYear - i, name: String(currentYear - i)});
  }
  return years;
};

// Generate month options
const getMonthOptions = () => {
  const months = [
    {id: 1, name: 'January'},
    {id: 2, name: 'February'},
    {id: 3, name: 'March'},
    {id: 4, name: 'April'},
    {id: 5, name: 'May'},
    {id: 6, name: 'June'},
    {id: 7, name: 'July'},
    {id: 8, name: 'August'},
    {id: 9, name: 'September'},
    {id: 10, name: 'October'},
    {id: 11, name: 'November'},
    {id: 12, name: 'December'},
  ];
  return months;
};

export default function StockStatement() {
  const {setLoading, loading} = useLoading();
  const [statementRows, setStatementRows] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [totals, setTotals] = useState({
    opening_value_total: 0,
    inward_value_total: 0,
    outward_value_total: 0,
    closing_value_total: 0,
  });
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 50,
    total: 0,
    last_page: 1,
  });
  const [monthInfo, setMonthInfo] = useState(null);

  // Filter states - Default to current year and month
  const currentDate = new Date();
  const [year, setYear] = useState(currentDate.getFullYear());
  const [month, setMonth] = useState(currentDate.getMonth() + 1);
  const [companyId, setCompanyId] = useState(null);

  // Master data for filters
  const [companies, setCompanies] = useState([]);
  const [years] = useState(getYearOptions());
  const [months] = useState(getMonthOptions());

  // Detail modal state
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState(null);

  useEffect(() => {
    fetchMasterData();
  }, []);

  // Fetch master data for filters
  const fetchMasterData = async () => {
    try {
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

  const fetchStockStatement = async (isRefreshing = false, page = 1) => {
    if (isRefreshing) setRefreshing(true);
    setLoading(true);

    try {
      // Validate required fields
      if (!year || !month) {
        if (!isRefreshing) {
          Alert.alert('Validation Error', 'Please select Year and Month');
        }
        return;
      }

      const filters = {
        year,
        month,
        page,
        per_page: pagination.per_page || 50,
      };

      if (companyId && companyId !== '0' && companyId !== 0 && companyId !== '') {
        filters.company_id = companyId;
      }

      const response = await getStockStatement(filters);

      if (response?.data?.success) {
        const data = response.data.data || {};
        setStatementRows(data.rows || []);
        setTotals(data.totals || totals);
        setMonthInfo({
          month_start: data.month_start,
          month_end: data.month_end,
        });
        setPagination(data.pagination || pagination);
      } else {
        Alert.alert('Error', response?.data?.message || 'Failed to fetch stock statement');
      }
    } catch (error) {
      console.error('Error fetching stock statement:', error);
      Alert.alert('Error', 'Failed to fetch stock statement. Please try again.');
    } finally {
      if (isRefreshing) setRefreshing(false);
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (!year || !month) {
      Alert.alert('Validation Error', 'Please select Year and Month');
      return;
    }

    setStatementRows([]);
    setPagination(prev => ({
      ...prev,
      current_page: 1,
      total: 0,
      last_page: 1,
    }));
    fetchStockStatement(false, 1);
  };

  const handleClearFilters = () => {
    const currentDate = new Date();
    setYear(currentDate.getFullYear());
    setMonth(currentDate.getMonth() + 1);
    setCompanyId(null);
    setStatementRows([]);
    setTotals({
      opening_value_total: 0,
      inward_value_total: 0,
      outward_value_total: 0,
      closing_value_total: 0,
    });
    setMonthInfo(null);
    setPagination({
      current_page: 1,
      per_page: 50,
      total: 0,
      last_page: 1,
    });
  };

  const handleViewDetail = item => {
    setSelectedMedicine({
      medicine_id: item.medicine_id,
      medicine_name: item.medicine_name,
      company_id: item.company_id,
      company_name: item.company_name,
      package_size: item.package_size,
      year,
      month,
      company_id: companyId,
    });
    setShowDetailModal(true);
  };

  const renderFilterCard = () => (
    <View style={styles.filterCard}>
      <Text size={16} bold style={styles.filterTitle}>
        Filters
      </Text>

      {/* Year Dropdown */}
      <View style={styles.filterRow}>
        <Text style={styles.filterLabel}>Year</Text>
        <FloatingDropdown
          data={years}
          selectedValue={year}
          onValueChange={setYear}
          placeholder="Select Year"
          containerStyle={styles.dropdownContainer}
        />
      </View>

      {/* Month Dropdown */}
      <View style={styles.filterRow}>
        <Text style={styles.filterLabel}>Month</Text>
        <FloatingDropdown
          data={months}
          selectedValue={month}
          onValueChange={setMonth}
          placeholder="Select Month"
          containerStyle={styles.dropdownContainer}
        />
      </View>

      {/* Company Dropdown */}
      <View style={styles.filterRow}>
        <Text style={styles.filterLabel}>Company</Text>
        <FloatingDropdown
          data={companies}
          selectedValue={companyId}
          onValueChange={setCompanyId}
          placeholder="Select Company (Optional)"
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

  const renderTableHeader = () => (
    <View style={styles.tableHeader}>
      <View style={[styles.tableHeaderCell, styles.companyCell]}>
        <Text size={11} bold style={styles.tableHeaderText}>
          Company
        </Text>
      </View>
      <View style={[styles.tableHeaderCell, styles.medicineCell]}>
        <Text size={11} bold style={styles.tableHeaderText}>
          Medicine
        </Text>
      </View>
      <View style={[styles.tableHeaderCell, styles.stockCell]}>
        <Text size={10} bold style={styles.tableHeaderText}>
          Opening
        </Text>
      </View>
      <View style={[styles.tableHeaderCell, styles.valueCell]}>
        <Text size={10} bold style={styles.tableHeaderText}>
          Opening Value
        </Text>
      </View>
      <View style={[styles.tableHeaderCell, styles.stockCell]}>
        <Text size={10} bold style={styles.tableHeaderText}>
          Inward
        </Text>
      </View>
      <View style={[styles.tableHeaderCell, styles.valueCell]}>
        <Text size={10} bold style={styles.tableHeaderText}>
          In Value
        </Text>
      </View>
      <View style={[styles.tableHeaderCell, styles.stockCell]}>
        <Text size={10} bold style={styles.tableHeaderText}>
          Outward
        </Text>
      </View>
      <View style={[styles.tableHeaderCell, styles.valueCell]}>
        <Text size={10} bold style={styles.tableHeaderText}>
          Out Value
        </Text>
      </View>
      <View style={[styles.tableHeaderCell, styles.stockCell]}>
        <Text size={10} bold style={styles.tableHeaderText}>
          Closing
        </Text>
      </View>
      <View style={[styles.tableHeaderCell, styles.valueCell]}>
        <Text size={10} bold style={styles.tableHeaderText}>
          Closing Value
        </Text>
      </View>
      <View style={[styles.tableHeaderCell, styles.actionCell]}>
        <Text size={10} bold style={styles.tableHeaderText}>
          Actions
        </Text>
      </View>
    </View>
  );

  const renderStatementRow = ({item, index}) => {
    return (
      <View style={styles.tableRow}>
        <View style={[styles.tableCell, styles.companyCell]}>
          <Text size={10} style={styles.tableCellText} numberOfLines={2}>
            {item.company_name}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.medicineCell]}>
          <Text size={10} style={styles.tableCellText} numberOfLines={2}>
            {item.medicine_name}
          </Text>
          <Text size={9} style={styles.packageSizeText}>
            {item.package_size}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.stockCell]}>
          <Text size={10} style={styles.tableCellText}>
            {item.opening_stock.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.valueCell]}>
          <Text size={10} style={styles.tableCellText}>
            ₹{item.opening_value.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.stockCell]}>
          <Text size={10} style={styles.tableCellText}>
            {item.inward_qty.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.valueCell]}>
          <Text size={10} style={styles.tableCellText}>
            ₹{item.inward_value.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.stockCell]}>
          <Text size={10} style={styles.tableCellText}>
            {item.outward_qty.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.valueCell]}>
          <Text size={10} style={styles.tableCellText}>
            ₹{item.outward_value.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.stockCell]}>
          <Text size={10} style={styles.tableCellText}>
            {item.closing_stock.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.valueCell]}>
          <Text size={10} style={styles.tableCellText}>
            ₹{item.closing_value.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.actionCell]}>
          <TouchableOpacity
            onPress={() => handleViewDetail(item)}
            style={styles.viewButton}>
            <FontAwesome name="eye" size={scale(16)} color={Colors.LogoColor} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderTotalsRow = () => {
    if (statementRows.length === 0) return null;

    return (
      <View style={styles.totalsRow}>
        <View style={[styles.tableCell, styles.companyCell]}>
          <Text size={11} bold style={styles.totalsText}>
            TOTAL
          </Text>
        </View>
        <View style={[styles.tableCell, styles.medicineCell]}>
          <Text size={11} bold style={styles.totalsText}>
            -
          </Text>
        </View>
        <View style={[styles.tableCell, styles.stockCell]}>
          <Text size={11} bold style={styles.totalsText}>
            -
          </Text>
        </View>
        <View style={[styles.tableCell, styles.valueCell]}>
          <Text size={11} bold style={styles.totalsText}>
            ₹{totals.opening_value_total.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.stockCell]}>
          <Text size={11} bold style={styles.totalsText}>
            -
          </Text>
        </View>
        <View style={[styles.tableCell, styles.valueCell]}>
          <Text size={11} bold style={styles.totalsText}>
            ₹{totals.inward_value_total.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.stockCell]}>
          <Text size={11} bold style={styles.totalsText}>
            -
          </Text>
        </View>
        <View style={[styles.tableCell, styles.valueCell]}>
          <Text size={11} bold style={styles.totalsText}>
            ₹{totals.outward_value_total.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.stockCell]}>
          <Text size={11} bold style={styles.totalsText}>
            -
          </Text>
        </View>
        <View style={[styles.tableCell, styles.valueCell]}>
          <Text size={11} bold style={styles.totalsText}>
            ₹{totals.closing_value_total.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.tableCell, styles.actionCell]}>
          <Text size={11} bold style={styles.totalsText}>
            -
          </Text>
        </View>
      </View>
    );
  };

  const renderEmptyComponent = () => (
    <NoDataFound message="No stock statement found. Please select filters and search." />
  );

  return (
    <Container style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchStockStatement(true, pagination.current_page)}
            tintColor={Colors.LogoColor}
            colors={[Colors.LogoColor]}
          />
        }>
        {renderFilterCard()}
        {statementRows.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={true}
            contentContainerStyle={styles.horizontalScrollContainer}>
            <View style={styles.tableContainer}>
              {renderTableHeader()}
              <FlatList
                data={statementRows}
                renderItem={renderStatementRow}
                keyExtractor={(item, index) => `statement-${item.medicine_id}-${index}`}
                contentContainerStyle={styles.listContainer}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={renderEmptyComponent}
                ListFooterComponent={renderTotalsRow}
                scrollEnabled={false}
                nestedScrollEnabled
              />
            </View>
          </ScrollView>
        )}
        {statementRows.length === 0 && (
          <View style={styles.emptyContainer}>
            {renderEmptyComponent()}
          </View>
        )}
      </ScrollView>

      {/* Detail Modal */}
      {showDetailModal && selectedMedicine && (
        <StockStatementDetail
          visible={showDetailModal}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedMedicine(null);
          }}
          medicine={selectedMedicine}
        />
      )}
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
  horizontalScrollContainer: {
    paddingBottom: scale(16),
  },
  tableContainer: {
    minWidth: scale(700), // Minimum width to enable horizontal scroll
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: Colors.LogoColor,
    paddingVertical: scale(8),
    paddingHorizontal: scale(4),
    marginHorizontal: scale(16),
    marginBottom: scale(4),
    borderRadius: scale(4),
  },
  tableHeaderCell: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(2),
  },
  tableHeaderText: {
    color: '#fff',
    textAlign: 'center',
  },
  companyCell: {
    width: scale(70),
  },
  medicineCell: {
    width: scale(90),
  },
  stockCell: {
    width: scale(50),
  },
  valueCell: {
    width: scale(60),
  },
  actionCell: {
    width: scale(40),
  },
  tableRow: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: scale(8),
    paddingHorizontal: scale(4),
    borderBottomWidth: 1,
    borderBottomColor: Colors.BorderColor || '#e0e0e0',
    marginHorizontal: scale(16),
  },
  tableCell: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(2),
  },
  tableCellText: {
    color: Colors.TextColor,
    textAlign: 'center',
  },
  packageSizeText: {
    color: Colors.TextSecondary || '#666',
    marginTop: scale(2),
    textAlign: 'center',
  },
  viewButton: {
    padding: scale(4),
  },
  totalsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.GrayWhite || '#f5f5f5',
    paddingVertical: scale(10),
    paddingHorizontal: scale(4),
    borderTopWidth: 2,
    borderTopColor: Colors.LogoColor,
    marginHorizontal: scale(16),
    marginTop: scale(4),
  },
  totalsText: {
    color: Colors.TextColor,
    textAlign: 'center',
  },
  listContainer: {
    paddingBottom: scale(16),
  },
  emptyContainer: {
    paddingHorizontal: scale(16),
    paddingTop: scale(20),
  },
});
