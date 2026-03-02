import React, {useState, useEffect} from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
  Animated,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import Text from '@components/Text';
import Icon from '@components/Icon';
import {FEATURES} from '@configs/featureFlags';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export default function MedicineStockCard({
  item,
  onEdit,
  onAddBatch,
  onViewHistory,
  onViewPurchaseBill,
  onDelete,
  onAdjustStock,
  onStockLedger,
  onFetchDetails,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [detailedData, setDetailedData] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const spinValue = new Animated.Value(0);

  useEffect(() => {
    if (isLoadingDetails) {
      spinValue.setValue(0);
      Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ).start();
    }
  }, [isLoadingDetails]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const toggleExpand = async () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    if (!isExpanded && !detailedData && onFetchDetails) {
      // Loading detailed data when expanding for first time
      setIsLoadingDetails(true);
      setLoadError(null);
      try {
        const data = await onFetchDetails(item.id);
        setDetailedData(data);
      } catch (error) {
        console.error('Error fetching medicine details:', error);
        setLoadError('Failed to load details');
      } finally {
        setIsLoadingDetails(false);
      }
    }

    setIsExpanded(!isExpanded);
  };

  const isLowStock = item.stock < 50;
  const displayBatches = detailedData?.batches || item.batches;
  const displayDetails = detailedData || item;
  return (
    <View style={styles.card}>
      {/* Modern Card Header */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={toggleExpand}
        style={styles.cardHeader}>
        <View style={styles.headerContent}>
          <View style={styles.titleSection}>
            <Text style={styles.medicineName}>{item.medicine_name}</Text>
            <Text style={styles.companyName}>{item.company}</Text>
          </View>
          <View
            style={[
              styles.stockBadge,
              isLowStock ? styles.stockBadgeLow : styles.stockBadgeNormal,
            ]}>
            <Text style={styles.stockNumber}>{item.stock}</Text>
            <Text style={styles.stockLabel}>in stock</Text>
          </View>
        </View>

        {/* Info Cards Grid */}
        <View style={styles.infoGrid}>
          <View style={styles.infoCard}>
            <MaterialCommunityIcons
              name="flask-outline"
              size={scale.font(18)}
              color={Colors.LogoColor}
            />
            <Text style={styles.infoLabel}>Type</Text>
            <Text style={styles.infoValue}>{item.medicine_type}</Text>
          </View>

          <View style={styles.infoCard}>
            <MaterialCommunityIcons
              name="tag-outline"
              size={scale.font(18)}
              color="#FF6B6B"
            />
            <Text style={styles.infoLabel}>Rate</Text>
            <Text style={styles.infoValue}>₹{item.rate}</Text>
          </View>

          <View style={styles.infoCard}>
            <Icon
              iconType="Ionicons"
              name="pricetag"
              size={scale.font(18)}
              color="#4ECDC4"
            />
            <Text style={styles.infoLabel}>Sell</Text>
            <Text style={styles.infoValue}>₹{item.sell_rate}</Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Modern View More Button */}
      <TouchableOpacity
        style={styles.viewMoreButton}
        activeOpacity={0.6}
        onPress={toggleExpand}>
        <Text semiBold size={14} style={styles.viewMoreText}>
          {isExpanded ? 'View Less' : 'View More'}
        </Text>
        {isLoadingDetails ? (
          <MaterialCommunityIcons
            name="loading"
            size={scale.font(18)}
            color={Colors.LogoColor}
          />
        ) : (
          <MaterialIcons
            name={isExpanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
            size={scale.font(18)}
            color={Colors.LogoColor}
          />
        )}
      </TouchableOpacity>

      {/* Expanded Content */}
      {isExpanded && (
        <View style={styles.expandedContent}>
          {isLoadingDetails ? (
            <View style={styles.loadingContainer}>
              <Animated.View style={{transform: [{rotate: spin}]}}>
                <MaterialCommunityIcons
                  name="loading"
                  size={scale.font(32)}
                  color={Colors.LogoColor}
                />
              </Animated.View>
              <Text style={styles.loadingText}>Loading details...</Text>
            </View>
          ) : loadError ? (
            <View style={styles.errorContainer}>
              <MaterialIcons
                name="error-outline"
                size={scale.font(32)}
                color="#e53935"
              />
              <Text style={styles.errorText}>{loadError}</Text>
              <TouchableOpacity
                style={styles.retryButton}
                onPress={() => setIsExpanded(false)}>
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* Basic Details Section */}
              <View style={styles.section}>
                <View style={styles.sectionTitleContainer}>
                  <View style={styles.sectionTitleIcon}>
                    <MaterialCommunityIcons
                      name="information-outline"
                      size={scale.font(18)}
                      color="#fff"
                    />
                  </View>
                  <Text style={styles.sectionTitle}>Medicine Details</Text>
                </View>
                <View style={styles.sectionContent}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Alternative Name</Text>
                    <Text style={styles.detailValue}>
                      {displayDetails.alternative_name || 'N/A'}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Medicine Code</Text>
                    <Text style={styles.detailValue}>
                      {displayDetails.medicine_code || 'N/A'}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>HSN Code</Text>
                    <Text style={styles.detailValue}>
                      {displayDetails.hsn || 'N/A'}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Batch Details Section */}
              {displayBatches && displayBatches.length > 0 && (
                <View style={styles.section}>
                  <View style={styles.sectionTitleContainer}>
                    <View style={styles.sectionTitleIcon}>
                      <MaterialCommunityIcons
                        name="package-variant-closed"
                        size={scale.font(18)}
                        color="#fff"
                      />
                    </View>
                    <Text style={styles.sectionTitle}>Batch Information</Text>
                  </View>
                  <View style={styles.sectionContent}>
                    {displayBatches.map((batch, index) => (
                      <View key={index} style={styles.batchItem}>
                        <View style={styles.batchHeader}>
                          <View style={styles.batchNumberBadge}>
                            <Text style={styles.batchNumber}>
                              {batch.batch_no}
                            </Text>
                          </View>
                          {batch.exp_date && (
                            <View style={styles.expDateBadge}>
                              <MaterialIcons
                                name="calendar-today"
                                size={scale.font(12)}
                                color="#000"
                              />
                              <Text style={styles.expDateText}>
                                {batch.exp_date}
                              </Text>
                            </View>
                          )}
                        </View>
                        <View style={styles.batchDetailsGrid}>
                          <View style={styles.batchDetailItem}>
                            <Text style={styles.batchDetailLabel}>Rate</Text>
                            <Text style={styles.batchDetailValue}>
                              ₹{batch.rate}
                            </Text>
                            <Text style={styles.batchUnit}>
                              {batch.unit != '' && '/' + batch.unit}
                            </Text>
                          </View>
                          <View style={styles.batchDetailItem}>
                            <Text style={styles.batchDetailLabel}>MRP</Text>
                            <Text style={styles.batchDetailValue}>
                              ₹{batch.mrp}
                            </Text>
                            <Text style={styles.batchUnit}>
                              {batch.unit != '' && '/' + batch.unit}
                            </Text>
                          </View>
                          <View style={styles.batchDetailItem}>
                            <Text style={styles.batchDetailLabel}>Stock</Text>
                            <Text style={styles.batchDetailValue}>
                              {batch.stock}
                            </Text>
                            {/* <Text style={styles.batchUnit}>units</Text> */}
                          </View>
                        </View>
                        {batch.barcode && (
                          <View style={styles.barcodeSection}>
                            <MaterialCommunityIcons
                              name="barcode"
                              size={scale.font(14)}
                              color="#666"
                            />
                            <Text style={styles.barcodeText}>
                              {batch.barcode}
                            </Text>
                          </View>
                        )}
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Modern Action Buttons */}
              {(FEATURES.INVENTORY_PURCHASE_BILLS || FEATURES.INVENTORY_STOCK_ADJUSTMENT) && (
                <>
                  {(FEATURES.INVENTORY_STOCK_ADJUSTMENT && onAdjustStock) || onStockLedger ? (
                    <View style={styles.actionButtonsContainer}>
                      {FEATURES.INVENTORY_STOCK_ADJUSTMENT && onAdjustStock && (
                        <TouchableOpacity
                          style={[styles.actionButton, styles.secondaryButton]}
                          onPress={() => onAdjustStock(item)}
                          activeOpacity={0.7}>
                          <MaterialCommunityIcons
                            name="scale"
                            size={scale.font(16)}
                            color={Colors.LogoColor}
                          />
                          <Text style={styles.secondaryButtonText}>
                            Adjust Stock
                          </Text>
                        </TouchableOpacity>
                      )}
                      {onStockLedger && (
                        <TouchableOpacity
                          style={[styles.actionButton, styles.secondaryButton]}
                          onPress={() => onStockLedger(item)}
                          activeOpacity={0.7}>
                          <MaterialIcons
                            name="history"
                            size={scale.font(16)}
                            color={Colors.LogoColor}
                          />
                          <Text style={styles.secondaryButtonText}>
                            Stock Ledger
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  ) : null}
                  {FEATURES.INVENTORY_PURCHASE_BILLS && (
                    <View style={styles.actionButtonsContainer}>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.primaryButton]}
                        onPress={() => onEdit(item)}
                        activeOpacity={0.7}>
                        <MaterialIcons
                          name="edit"
                          size={scale.font(16)}
                          color="#fff"
                        />
                        <Text style={styles.primaryButtonText}>Edit</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.actionButton, styles.secondaryButton]}
                        onPress={() => onAddBatch(item)}
                        activeOpacity={0.7}>
                        <MaterialCommunityIcons
                          name="plus-circle-outline"
                          size={scale.font(16)}
                          color={Colors.LogoColor}
                        />
                        <Text style={styles.secondaryButtonText}>Add Batch</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.actionButton, styles.secondaryButton]}
                        onPress={() => onViewHistory(item)}
                        activeOpacity={0.7}>
                        <MaterialIcons
                          name="history"
                          size={scale.font(16)}
                          color={Colors.LogoColor}
                        />
                        <Text style={styles.secondaryButtonText}>History</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  {FEATURES.INVENTORY_PURCHASE_BILLS && (
                    <View style={styles.actionButtonsContainer}>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.secondaryButton]}
                        onPress={() => onViewPurchaseBill(item)}
                        activeOpacity={0.7}>
                        <MaterialCommunityIcons
                          name="receipt"
                          size={scale.font(16)}
                          color={Colors.LogoColor}
                        />
                        <Text style={styles.secondaryButtonText}>
                          Purchase Bill
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.actionButton, styles.dangerButton]}
                        onPress={() => onDelete(item)}
                        activeOpacity={0.7}>
                        <MaterialIcons
                          name="delete-outline"
                          size={scale.font(16)}
                          color="#fff"
                        />
                        <Text style={styles.dangerButtonText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </>
              )}
            </>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: scale(16),
    overflow: 'hidden',
    // shadowColor: '#000',
    // shadowOffset: {
    //   width: scale(0),
    //   height: scale(4),
    // },
    // shadowOpacity: 0.12,
    // shadowRadius: 8,
    // elevation: 5,
  },
  cardHeader: {
    padding: scale(16),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: scale(16),
  },
  titleSection: {
    flex: 1,
    marginRight: scale(12),
  },
  medicineName: {
    fontSize: scale.font(16),
    fontWeight: '700',
    color: 'black',
    marginBottom: scale(4),
  },
  companyName: {
    fontSize: scale.font(13),
    color: '#000',
    fontWeight: '500',
  },
  stockBadge: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(8),
    borderRadius: 12,
    alignItems: 'center',
    minWidth: scale(70),
  },
  stockBadgeNormal: {
    backgroundColor: '#E8F5E9',
  },
  stockBadgeLow: {
    backgroundColor: '#FFF3E0',
  },
  stockNumber: {
    fontSize: scale.font(16),
    fontWeight: '700',
    color: '#1a1a1a',
  },
  stockLabel: {
    fontSize: scale.font(10),
    color: '#000',
    marginTop: scale(2),
  },
  infoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: scale(8),
  },
  infoCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: scale(10),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: scale.font(11),
    color: '#000',
    marginTop: scale(4),
    fontWeight: '500',
  },
  infoValue: {
    fontSize: scale.font(13),
    color: '#1a1a1a',
    fontWeight: '700',
    marginTop: scale(2),
  },
  viewMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(12),
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#fafafa',
  },
  viewMoreText: {
    color: Colors.LogoColor,
    fontWeight: '600',
    marginRight: scale(6),
  },
  expandedContent: {
    padding: scale(16),
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#fff',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(32),
  },
  loadingText: {
    fontSize: scale.font(14),
    color: Colors.LogoColor,
    fontWeight: '600',
    marginTop: scale(12),
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(24),
  },
  errorText: {
    fontSize: scale.font(14),
    color: '#e53935',
    fontWeight: '600',
    marginTop: scale(8),
  },
  retryButton: {
    backgroundColor: Colors.LogoColor,
    paddingHorizontal: scale(20),
    paddingVertical: scale(10),
    borderRadius: 8,
    marginTop: scale(12),
  },
  retryButtonText: {
    color: '#fff',
    fontSize: scale.font(13),
    fontWeight: '700',
  },
  section: {
    marginBottom: scale(16),
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    overflow: 'hidden',
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.LogoColor,
    paddingHorizontal: scale(12),
    paddingVertical: scale(10),
  },
  sectionTitleIcon: {
    width: scale(28),
    height: scale(28),
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: scale.font(14),
    fontWeight: '700',
    color: '#fff',
    marginLeft: scale(10),
  },
  sectionContent: {
    padding: scale(12),
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: scale(8),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: scale(8),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabel: {
    fontSize: scale.font(13),
    color: '#666',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: scale.font(13),
    color: '#1a1a1a',
    fontWeight: '700',
  },
  batchItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: scale(12),
    marginBottom: scale(12),
    borderLeftWidth: 4,
    borderLeftColor: Colors.LogoColor,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  batchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(10),
  },
  batchNumberBadge: {
    backgroundColor: Colors.LogoColor + '15',
    paddingHorizontal: scale(10),
    paddingVertical: scale(6),
    borderRadius: 8,
  },
  batchNumber: {
    fontSize: scale.font(12),
    fontWeight: '700',
    color: Colors.LogoColor,
  },
  expDateBadge: {
    backgroundColor: '#FFF3E0',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(10),
    paddingVertical: scale(6),
    borderRadius: 8,
    gap: scale(4),
  },
  expDateText: {
    fontSize: scale.font(12),
    color: '#000',
    fontWeight: '600',
  },
  batchDetailsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: scale(10),
  },
  batchDetailItem: {
    flex: 1,
    backgroundColor: Colors.LightGray,
    borderRadius: 8,
    padding: scale(8),
    marginHorizontal: scale(4),
    alignItems: 'center',
  },
  batchDetailLabel: {
    fontSize: scale.font(11),
    color: '#999',
    fontWeight: '500',
  },
  batchDetailValue: {
    fontSize: scale.font(13),
    color: '#1a1a1a',
    fontWeight: '700',
    marginTop: scale(2),
  },
  batchUnit: {
    fontSize: scale.font(10),
    color: '#999',
    marginTop: scale(1),
  },
  barcodeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    paddingHorizontal: scale(10),
    paddingVertical: scale(8),
    borderRadius: 8,
    gap: scale(6),
  },
  barcodeText: {
    fontSize: scale.font(12),
    color: '#666',
    fontWeight: '500',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: scale(8),
    marginTop: scale(12),
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(11),
    paddingHorizontal: scale(8),
    borderRadius: 10,
    gap: scale(6),
  },
  primaryButton: {
    backgroundColor: Colors.LogoColor,
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: Colors.LogoColor,
  },
  dangerButton: {
    backgroundColor: '#e53935',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: scale.font(12),
    fontWeight: '700',
  },
  secondaryButtonText: {
    color: Colors.LogoColor,
    fontSize: scale.font(12),
    fontWeight: '700',
  },
  dangerButtonText: {
    color: '#fff',
    fontSize: scale.font(12),
    fontWeight: '700',
  },
});
