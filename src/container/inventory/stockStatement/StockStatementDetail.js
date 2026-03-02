import React, {useState, useEffect} from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  Alert,
  ScrollView,
} from 'react-native';
import Container from '@components/Layout/Container';
import Text from '@components/Text';
import scale from '@utils/scale';
import Colors from '@configs/Colors';
import {useLoading} from '@context/LoadingContext';
import {getStockStatementBatches} from '@services/inventoryService';
import NoDataFound from '@components/NoDataFound';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

export default function StockStatementDetail({visible, onClose, medicine}) {
  const {setLoading, loading} = useLoading();
  const [batches, setBatches] = useState([]);
  const [totals, setTotals] = useState(null);

  useEffect(() => {
    if (visible && medicine) {
      fetchBatchDetails();
    }
  }, [visible, medicine]);

  const fetchBatchDetails = async () => {
    if (!medicine) return;

    setLoading(true);
    try {
      const filters = {
        year: medicine.year,
        month: medicine.month,
      };

      if (
        medicine.company_id &&
        medicine.company_id !== '0' &&
        medicine.company_id !== 0
      ) {
        filters.company_id = medicine.company_id;
      }

      const response = await getStockStatementBatches(
        medicine.medicine_id,
        filters,
      );

      if (response?.data?.success) {
        const data = response.data.data || {};
        setBatches(data.batches || []);
        setTotals(data.totals || null);
      } else {
        Alert.alert(
          'Error',
          response?.data?.message || 'Failed to fetch batch details',
        );
      }
    } catch (error) {
      console.error('Error fetching batch details:', error);
      Alert.alert('Error', 'Failed to fetch batch details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderBatchCard = ({item, index}) => {
    return (
      <View style={styles.batchCard}>
        <View style={styles.cardHeader}>
          <View style={styles.batchHeaderRow}>
            <View style={styles.batchNumberBadge}>
              <Text size={12} bold style={styles.batchNumberText}>
                {index + 1}
              </Text>
            </View>
            <View style={styles.batchInfo}>
              <Text size={14} bold style={styles.batchNoText}>
                Batch: {item.batch_no || 'N/A'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.cardBody}>
          {/* Stock Quantities */}
          <View style={styles.section}>
            <Text size={12} bold style={styles.sectionTitle}>
              Stock Quantities
            </Text>
            <View style={styles.dataRow}>
              <View style={styles.dataItem}>
                <Text size={11} style={styles.dataLabel}>
                  Opening
                </Text>
                <Text size={13} bold style={styles.dataValue}>
                  {item.opening_stock?.toFixed(2) || '0.00'}
                </Text>
              </View>
              <View style={styles.dataItem}>
                <Text size={11} style={styles.dataLabel}>
                  Inward
                </Text>
                <Text
                  size={13}
                  bold
                  style={[styles.dataValue, styles.positiveValue]}>
                  {item.inward_qty?.toFixed(2) || '0.00'}
                </Text>
              </View>
              <View style={styles.dataItem}>
                <Text size={11} style={styles.dataLabel}>
                  Outward
                </Text>
                <Text
                  size={13}
                  bold
                  style={[styles.dataValue, styles.negativeValue]}>
                  {item.outward_qty?.toFixed(2) || '0.00'}
                </Text>
              </View>
              <View style={styles.dataItem}>
                <Text size={11} style={styles.dataLabel}>
                  Closing
                </Text>
                <Text size={13} bold style={styles.dataValue}>
                  {item.closing_stock?.toFixed(2) || '0.00'}
                </Text>
              </View>
            </View>
          </View>

          {/* Stock Values */}
          <View style={styles.section}>
            <Text size={12} bold style={styles.sectionTitle}>
              Stock Values
            </Text>
            <View style={styles.dataRow}>
              <View style={styles.dataItem}>
                <Text size={11} style={styles.dataLabel}>
                  Opening Value
                </Text>
                <Text size={13} bold style={styles.dataValue}>
                  ₹{item.opening_value?.toFixed(2) || '0.00'}
                </Text>
              </View>
              <View style={styles.dataItem}>
                <Text size={11} style={styles.dataLabel}>
                  In Value
                </Text>
                <Text
                  size={13}
                  bold
                  style={[styles.dataValue, styles.positiveValue]}>
                  ₹{item.inward_value?.toFixed(2) || '0.00'}
                </Text>
              </View>
              <View style={styles.dataItem}>
                <Text size={11} style={styles.dataLabel}>
                  Out Value
                </Text>
                <Text
                  size={13}
                  bold
                  style={[styles.dataValue, styles.negativeValue]}>
                  ₹{item.outward_value?.toFixed(2) || '0.00'}
                </Text>
              </View>
              <View style={styles.dataItem}>
                <Text size={11} style={styles.dataLabel}>
                  Closing Value
                </Text>
                <Text size={13} bold style={styles.dataValue}>
                  ₹{item.closing_value?.toFixed(2) || '0.00'}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderTotalsCard = () => {
    if (!totals || batches.length === 0) return null;

    return (
      <View style={styles.totalsCard}>
        <View style={styles.totalsCardHeader}>
          <Text size={16} bold style={styles.totalsCardTitle}>
            Totals
          </Text>
        </View>
        <View style={styles.totalsCardBody}>
          {/* Stock Quantities Totals */}
          <View style={styles.section}>
            <Text size={12} bold style={styles.sectionTitle}>
              Stock Quantities
            </Text>
            <View style={styles.dataRow}>
              <View style={styles.dataItem}>
                <Text size={11} style={styles.dataLabel}>
                  Opening
                </Text>
                <Text size={13} bold style={styles.dataValue}>
                  {totals.opening_stock_total?.toFixed(2) || '0.00'}
                </Text>
              </View>
              <View style={styles.dataItem}>
                <Text size={11} style={styles.dataLabel}>
                  Inward
                </Text>
                <Text
                  size={13}
                  bold
                  style={[styles.dataValue, styles.positiveValue]}>
                  {totals.inward_qty_total?.toFixed(2) || '0.00'}
                </Text>
              </View>
              <View style={styles.dataItem}>
                <Text size={11} style={styles.dataLabel}>
                  Outward
                </Text>
                <Text
                  size={13}
                  bold
                  style={[styles.dataValue, styles.negativeValue]}>
                  {totals.outward_qty_total?.toFixed(2) || '0.00'}
                </Text>
              </View>
              <View style={styles.dataItem}>
                <Text size={11} style={styles.dataLabel}>
                  Closing
                </Text>
                <Text size={13} bold style={styles.dataValue}>
                  {totals.closing_stock_total?.toFixed(2) || '0.00'}
                </Text>
              </View>
            </View>
          </View>

          {/* Stock Values Totals */}
          <View style={styles.section}>
            <Text size={12} bold style={styles.sectionTitle}>
              Stock Values
            </Text>
            <View style={styles.dataRow}>
              <View style={styles.dataItem}>
                <Text size={11} style={styles.dataLabel}>
                  Opening Value
                </Text>
                <Text size={13} bold style={styles.dataValue}>
                  ₹{totals.opening_value_total?.toFixed(2) || '0.00'}
                </Text>
              </View>
              <View style={styles.dataItem}>
                <Text size={11} style={styles.dataLabel}>
                  In Value
                </Text>
                <Text
                  size={13}
                  bold
                  style={[styles.dataValue, styles.positiveValue]}>
                  ₹{totals.inward_value_total?.toFixed(2) || '0.00'}
                </Text>
              </View>
              <View style={styles.dataItem}>
                <Text size={11} style={styles.dataLabel}>
                  Out Value
                </Text>
                <Text
                  size={13}
                  bold
                  style={[styles.dataValue, styles.negativeValue]}>
                  ₹{totals.outward_value_total?.toFixed(2) || '0.00'}
                </Text>
              </View>
              <View style={styles.dataItem}>
                <Text size={11} style={styles.dataLabel}>
                  Closing Value
                </Text>
                <Text size={13} bold style={styles.dataValue}>
                  ₹{totals.closing_value_total?.toFixed(2) || '0.00'}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  };

  if (!visible || !medicine) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <TouchableOpacity
          style={styles.overlayTouchable}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={styles.modalHeaderLeft}>
              <Text size={18} bold style={styles.modalTitle}>
                Batch Details
              </Text>
              <Text size={12} style={styles.modalSubtitle}>
                {medicine.medicine_name}
              </Text>
              {medicine.package_size && (
                <Text size={11} style={styles.modalSubtitle}>
                  {medicine.package_size}
                </Text>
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
            {batches.length > 0 && (
              <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={true}
                nestedScrollEnabled={true}
                bounces={true}
                scrollEventThrottle={16}
                alwaysBounceVertical={true}
                removeClippedSubviews={false}
                keyboardShouldPersistTaps="handled">
                {batches.map((item, index) => (
                  <View key={`batch-${item.batch_id}-${index}`}>
                    {renderBatchCard({item, index})}
                  </View>
                ))}
                {renderTotalsCard()}
              </ScrollView>
            )}
            {batches.length === 0 && !loading && (
              <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.modalBodyContent}
                showsVerticalScrollIndicator={true}>
                <View style={styles.emptyContainer}>
                  <NoDataFound message="No batch details found." />
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  overlayTouchable: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  modalContent: {
    backgroundColor: Colors.White,
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    maxHeight: '95%',
    width: '100%',
    minHeight: '90%',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -2},
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
    flexDirection: 'column',
    zIndex: 1,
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
  },
  modalBodyContent: {
    paddingBottom: scale(16),
    paddingHorizontal: scale(16),
  },
  scrollView: {
    flex: 1,
    minHeight: 0,
  },
  scrollContent: {
    paddingHorizontal: scale(16),
    paddingBottom: scale(16),
  },
  emptyContainer: {
    paddingHorizontal: scale(16),
    paddingTop: scale(20),
  },
  batchCard: {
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
  },
  batchNumberBadge: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(12),
  },
  batchNumberText: {
    color: Colors.LogoColor || '#4CAF50',
  },
  batchInfo: {
    flex: 1,
  },
  batchNoText: {
    color: '#fff',
  },
  cardBody: {
    padding: scale(16),
  },
  section: {
    marginBottom: scale(16),
  },
  sectionTitle: {
    color: Colors.TextColor,
    marginBottom: scale(12),
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dataRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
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
  totalsCard: {
    backgroundColor: '#fff',
    borderRadius: scale(12),
    marginTop: scale(8),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
    borderWidth: 2,
    borderColor: Colors.LogoColor || '#4CAF50',
  },
  totalsCardHeader: {
    padding: scale(16),
    backgroundColor: Colors.LogoColor || '#4CAF50',
  },
  totalsCardTitle: {
    color: '#fff',
  },
  totalsCardBody: {
    padding: scale(16),
  },
});
