import React, {useState, useEffect, useLayoutEffect, Fragment} from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import Container from '@components/Layout/Container';
import Text from '@components/Text';
import scale from '@utils/scale';
import Colors from '@configs/Colors';
import {useNavigation} from '@react-navigation/native';
import MedicineStockCard from '@components/MedicineStockCard';
import NoDataFound from '@components/NoDataFound';
import AdjustStockModal from '@components/AdjustStockModal';
import StockLedgerModal from '@components/StockLedgerModal';
import {useLoading} from '@context/LoadingContext';
import {getMedicineStock, getMedicineDetails} from '@services/inventoryService';
import {FEATURES} from '@configs/featureFlags';
import Routes from '@configs/Routes';

// Mock data removed - using real API now

export default function MedicineStock() {
  const navigation = useNavigation();
  const {setLoading, loading} = useLoading();
  const [medicines, setMedicines] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [adjustStockVisible, setAdjustStockVisible] = useState(false);
  const [adjustStockItem, setAdjustStockItem] = useState(null);
  const [stockLedgerVisible, setStockLedgerVisible] = useState(false);
  const [stockLedgerItem, setStockLedgerItem] = useState(null);
  if (FEATURES.INVENTORY_PURCHASE_BILLS) {
    useLayoutEffect(() => {
      if (navigation) {
        navigation.setOptions({
          headerRight: () => (
            <TouchableOpacity
              style={styles.headerButton}
              onPress={handleAddMedicine}>
              <Text size={14} bold style={styles.headerButtonText}>
                + Add Medicine
              </Text>
            </TouchableOpacity>
          ),
        });
      }
    }, [navigation]);
  }

  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async (isRefreshing = false) => {
    if (isRefreshing) setRefreshing(true);
    setLoading(true);
    try {
      // Fetch from real API
      const response = await getMedicineStock({
        search: searchQuery || undefined,
      });

      if (response.status === 200 || response.status === true) {
        const medicinesData = response.data?.data.data || [];
        setMedicines(medicinesData);
      } else {
        Alert.alert('Error', 'Failed to fetch medicines');
      }

      if (isRefreshing) setRefreshing(false);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching medicines:', error);
      Alert.alert('Error', 'Failed to fetch medicine stock. Please try again.');
      if (isRefreshing) setRefreshing(false);
      setLoading(false);
    }
  };

  const handleAddMedicine = () => {
    navigation.navigate(Routes.AddEditPurchaseBill);
  };

  const handleEdit = item => {
    Alert.alert('Edit Medicine', `Edit ${item.medicine_name}`);
    // TODO: Navigate to edit screen
    // navigation.navigate(Routes.EditMedicine, {medicineId: item.id});
  };

  const handleAddBatch = item => {
    Alert.alert('Add Batch', `Add batch for ${item.medicine_name}`);
    // TODO: Navigate to add batch screen
    // navigation.navigate(Routes.AddBatch, {medicineId: item.id});
  };

  const handleViewHistory = item => {
    Alert.alert('View History', `View history for ${item.medicine_name}`);
    // TODO: Navigate to history screen
    // navigation.navigate(Routes.MedicineHistory, {medicineId: item.id});
  };

  const handleViewPurchaseBill = item => {
    Alert.alert(
      'Purchase Bill',
      `View purchase bills for ${item.medicine_name}`,
    );
    // TODO: Navigate to purchase bill screen
    // navigation.navigate(Routes.PurchaseBillList, {medicineId: item.id});
  };

  const handleAdjustStock = item => {
    setAdjustStockItem(item);
    setAdjustStockVisible(true);
  };

  const handleStockLedger = item => {
    setStockLedgerItem(item);
    setStockLedgerVisible(true);
  };

  const handleDelete = item => {
    Alert.alert(
      'Delete Medicine',
      `Are you sure you want to delete ${item.medicine_name}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => confirmDelete(item),
        },
      ],
    );
  };

  const confirmDelete = async item => {
    try {
      // TODO: Replace with actual API call
      // await deleteMedicine(item.id);
      Alert.alert('Success', 'Medicine deleted successfully');
      fetchMedicines(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to delete medicine');
      console.error('Error deleting medicine:', error);
    }
  };

  const handleFetchDetails = async medicineId => {
    try {
      // Fetch detailed medicine data from API
      const response = await getMedicineDetails(medicineId);
      // console.log('Medicine details fetched:', response.data);
      if (response.status === 200 || response.status === true) {
        return response.data.data;
      } else {
        throw new Error('Failed to fetch medicine details');
      }
    } catch (error) {
      console.error('Error fetching medicine details:', error);
      throw error;
    }
  };

  const renderMedicineCard = ({item}) => (
    <MedicineStockCard
      item={item}
      onEdit={handleEdit}
      onAddBatch={handleAddBatch}
      onViewHistory={handleViewHistory}
      onViewPurchaseBill={handleViewPurchaseBill}
      onDelete={handleDelete}
      onAdjustStock={FEATURES.INVENTORY_STOCK_ADJUSTMENT ? handleAdjustStock : undefined}
      onStockLedger={handleStockLedger}
      onFetchDetails={handleFetchDetails}
    />
  );

  const renderEmptyComponent = () => {
    if (loading) return null;
    return (
      <NoDataFound
        title="No Medicines Found"
        description="Start by adding medicines to your inventory"
      />
    );
  };

  return (
    <>
      <Container style={styles.container}>
        <FlatList
          data={medicines}
          renderItem={renderMedicineCard}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchMedicines(true)}
              tintColor={Colors.LogoColor}
              colors={[Colors.LogoColor]}
            />
          }
          ListEmptyComponent={renderEmptyComponent}
        />
      </Container>
      {FEATURES.INVENTORY_STOCK_ADJUSTMENT && (
        <AdjustStockModal
          visible={adjustStockVisible}
          onClose={() => {
            setAdjustStockVisible(false);
            setAdjustStockItem(null);
          }}
          medicineId={adjustStockItem?.id}
          medicineData={adjustStockItem}
          onSuccess={() => fetchMedicines(true)}
        />
      )}
      <StockLedgerModal
        visible={stockLedgerVisible}
        onClose={() => {
          setStockLedgerVisible(false);
          setStockLedgerItem(null);
        }}
        medicineId={stockLedgerItem?.id}
        medicineData={stockLedgerItem}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.GrayWhite,
  },
  listContainer: {
    paddingHorizontal: scale(16),
    paddingBottom: scale(16),
    paddingTop: scale(8),
  },
  headerButton: {
    backgroundColor: Colors.LogoColor,
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
    borderRadius: scale(6),
    marginRight: scale(10),
  },
  headerButtonText: {
    color: '#fff',
  },
});
