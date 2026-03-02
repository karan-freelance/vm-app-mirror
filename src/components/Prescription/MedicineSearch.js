'use client';

import {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Animated,
  Keyboard,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Mock data for medicines - replace with your API call
const mockMedicines = [
  {
    id: '1',
    name: 'Vati Vasa 30 U',
    type: 'tablet',
    description: 'Ayurvedic tablet for respiratory conditions',
  },
  {
    id: '2',
    name: 'Syrup Step 100 ml',
    type: 'syrup',
    description: 'Cough syrup for dry cough',
  },
  {
    id: '3',
    name: 'Paracetamol 500mg',
    type: 'tablet',
    description: 'Pain reliever and fever reducer',
  },
  {
    id: '4',
    name: 'Amoxicillin 250mg',
    type: 'capsule',
    description: 'Antibiotic for bacterial infections',
  },
  {
    id: '5',
    name: 'Cough Syrup 60ml',
    type: 'syrup',
    description: 'For relief from cough and cold',
  },
  {
    id: '6',
    name: 'Vitamin D3 60K',
    type: 'tablet',
    description: 'Weekly vitamin D supplement',
  },
  {
    id: '7',
    name: 'Calcium Citrate 500mg',
    type: 'tablet',
    description: 'Calcium supplement for bone health',
  },
  {
    id: '8',
    name: 'Multivitamin Capsule',
    type: 'capsule',
    description: 'Daily multivitamin supplement',
  },
  {
    id: '9',
    name: 'Iron Supplement 200mg',
    type: 'tablet',
    description: 'For iron deficiency anemia',
  },
  {
    id: '10',
    name: 'Antacid Suspension 200ml',
    type: 'syrup',
    description: 'For relief from acidity and heartburn',
  },
  {
    id: '11',
    name: 'Ashwagandha 500mg',
    type: 'tablet',
    description: 'Ayurvedic adaptogen for stress relief',
  },
  {
    id: '12',
    name: 'Triphala Churna',
    type: 'powder',
    description: 'Ayurvedic digestive aid',
  },
  {
    id: '13',
    name: 'Brahmi Ghrita',
    type: 'oil',
    description: 'Ayurvedic brain tonic',
  },
  {
    id: '14',
    name: 'Chyawanprash 500g',
    type: 'paste',
    description: 'Ayurvedic immunity booster',
  },
  {
    id: '15',
    name: 'Shilajit Extract',
    type: 'capsule',
    description: 'Natural energy enhancer',
  },
];

const MedicineSearch = ({onSelectMedicine, onClose}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredMedicines, setFilteredMedicines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState([
    'Paracetamol',
    'Vitamin D',
    'Ashwagandha',
  ]);
  const [showRecent, setShowRecent] = useState(true);

  const slideAnim = useRef(new Animated.Value(0)).current;
  const searchInputRef = useRef(null);

  useEffect(() => {
    // Animate modal slide up
    Animated.timing(slideAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    // Focus search input after animation
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 400);
  }, []);

  useEffect(() => {
    // Simulate API call with delay
    setLoading(true);
    const timer = setTimeout(() => {
      if (searchQuery.trim() === '') {
        setFilteredMedicines([]);
        setShowRecent(true);
      } else {
        const filtered = mockMedicines.filter(medicine =>
          medicine.name.toLowerCase().includes(searchQuery.toLowerCase()),
        );
        setFilteredMedicines(filtered);
        setShowRecent(false);
      }
      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleClose = () => {
    // Animate modal slide down before closing
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      onClose();
    });

    Keyboard.dismiss();
  };

  const handleSelectMedicine = medicine => {
    // Add to recent searches
    if (!recentSearches.includes(medicine.name)) {
      setRecentSearches(prev => [medicine.name, ...prev.slice(0, 4)]);
    }

    onSelectMedicine(medicine);
  };

  const handleRecentSearch = term => {
    setSearchQuery(term);
  };

  const renderMedicineItem = ({item}) => (
    <TouchableOpacity
      style={styles.medicineItem}
      onPress={() => handleSelectMedicine(item)}
      activeOpacity={0.7}>
      <View
        style={[
          styles.medicineIconContainer,
          {
            backgroundColor:
              item.type === 'tablet'
                ? '#e6f2ff'
                : item.type === 'syrup'
                ? '#e6fff2'
                : item.type === 'capsule'
                ? '#fff2e6'
                : '#f2e6ff',
          },
        ]}>
        <Icon
          name={
            item.type === 'tablet'
              ? 'pill'
              : item.type === 'syrup'
              ? 'bottle-tonic'
              : item.type === 'capsule'
              ? 'capsule'
              : 'needle'
          }
          size={24}
          color={
            item.type === 'tablet'
              ? '#0066cc'
              : item.type === 'syrup'
              ? '#00cc66'
              : item.type === 'capsule'
              ? '#cc6600'
              : '#6600cc'
          }
        />
      </View>
      <View style={styles.medicineInfo}>
        <Text style={styles.medicineName}>{item.name}</Text>
        <Text style={styles.medicineDescription}>{item.description}</Text>
      </View>
      <Icon name="plus-circle" size={24} color="#0066cc" />
    </TouchableOpacity>
  );

  const renderRecentSearchItem = ({item}) => (
    <TouchableOpacity
      style={styles.recentItem}
      onPress={() => handleRecentSearch(item)}>
      <Icon name="history" size={18} color="#666" style={styles.recentIcon} />
      <Text style={styles.recentText}>{item}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <Animated.View
        style={[
          styles.container,
          {
            transform: [
              {
                translateY: slideAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [600, 0],
                }),
              },
            ],
          },
        ]}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
              <Icon name="arrow-left" size={24} color="#333" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>Search Medicines</Text>

            <View style={{width: 40}} />
          </View>

          <View style={styles.searchContainer}>
            <Icon
              name="magnify"
              size={24}
              color="#777"
              style={styles.searchIcon}
            />
            <TextInput
              ref={searchInputRef}
              style={styles.searchInput}
              placeholder="Search medicine by name..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Icon name="close-circle" size={20} color="#777" />
              </TouchableOpacity>
            )}
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color="#0066cc"
              style={styles.loader}
            />
          ) : (
            <>
              {showRecent ? (
                <>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Recent Searches</Text>
                    {recentSearches.length > 0 && (
                      <TouchableOpacity onPress={() => setRecentSearches([])}>
                        <Text style={styles.clearText}>Clear</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {recentSearches.length > 0 ? (
                    <FlatList
                      data={recentSearches}
                      renderItem={renderRecentSearchItem}
                      keyExtractor={(item, index) => `recent-${index}`}
                      style={styles.recentList}
                    />
                  ) : (
                    <View style={styles.emptyContainer}>
                      <Text style={styles.emptySubText}>
                        No recent searches
                      </Text>
                    </View>
                  )}

                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Popular Medicines</Text>
                  </View>

                  <FlatList
                    data={mockMedicines.slice(0, 5)}
                    renderItem={renderMedicineItem}
                    keyExtractor={item => `popular-${item.id}`}
                    style={styles.medicineList}
                  />
                </>
              ) : (
                <>
                  <Text style={styles.resultsText}>
                    {filteredMedicines.length}{' '}
                    {filteredMedicines.length === 1 ? 'result' : 'results'}{' '}
                    found
                  </Text>

                  <FlatList
                    data={filteredMedicines}
                    renderItem={renderMedicineItem}
                    keyExtractor={item => item.id}
                    style={styles.medicineList}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                      <View style={styles.emptyContainer}>
                        <Icon name="pill-off" size={48} color="#ccc" />
                        <Text style={styles.emptyText}>No medicines found</Text>
                        <Text style={styles.emptySubText}>
                          Try a different search term
                        </Text>
                      </View>
                    }
                  />
                </>
              )}
            </>
          )}

          <TouchableOpacity
            style={[
              styles.addNewButton,
              {opacity: searchQuery.trim() === '' ? 0.5 : 1},
            ]}
            onPress={() => {
              if (searchQuery.trim() !== '') {
                handleSelectMedicine({
                  id: Date.now().toString(),
                  name: searchQuery,
                  type: 'tablet',
                  description: 'Custom medicine',
                });
              }
            }}
            disabled={searchQuery.trim() === ''}>
            <Icon name="plus" size={20} color="#fff" />
            <Text style={styles.addNewButtonText}>Add New Medicine</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '90%',
    paddingTop: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    height: 56,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    height: 56,
    fontSize: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  clearText: {
    fontSize: 14,
    color: '#0066cc',
  },
  recentList: {
    marginBottom: 16,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  recentIcon: {
    marginRight: 12,
  },
  recentText: {
    fontSize: 16,
    color: '#333',
  },
  resultsText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  medicineList: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 16,
  },
  medicineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  medicineIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  medicineInfo: {
    flex: 1,
  },
  medicineName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  medicineDescription: {
    fontSize: 14,
    color: '#777',
    marginTop: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#555',
    marginTop: 16,
  },
  emptySubText: {
    fontSize: 14,
    color: '#888',
    marginTop: 8,
    textAlign: 'center',
  },
  loader: {
    marginTop: 40,
  },
  addNewButton: {
    backgroundColor: '#0066cc',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    margin: 16,
  },
  addNewButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  },
});

export default MedicineSearch;
