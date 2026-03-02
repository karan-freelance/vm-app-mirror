'use client';

import React, {useEffect, useState, useCallback, useMemo} from 'react';
import {
  View,
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
  Keyboard,
} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import Text from '@components/Text';
import FloatingInputApp from '@components/FloatingInputApp';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import {AlertError, AlertSuccess} from '@configs/alert';
import {
  getMedicineBatchStock,
  adjustMedicineBatchStock,
  searchMedicines,
} from '@services/inventoryService';

// --- Responsive helpers ---
const TABLET_BREAKPOINT = 768;
const LARGE_TABLET_BREAKPOINT = 1024;

function useResponsive() {
  const {width, height} = useWindowDimensions();
  const isLandscape = width > height;
  const isTablet = width >= TABLET_BREAKPOINT;
  const isLargeTablet = width >= LARGE_TABLET_BREAKPOINT;

  // Responsive font size that scales with screen width
  const rf = size => {
    const baseWidth = 375; // iPhone SE / standard phone width
    const scaleFactor = Math.min(width / baseWidth, 1.4); // cap scaling at 1.4x
    return Math.round(size * scaleFactor);
  };

  // Responsive spacing
  const rs = size => {
    if (isLargeTablet) return size * 1.5;
    if (isTablet) return size * 1.25;
    return size;
  };

  return {width, height, isLandscape, isTablet, isLargeTablet, rf, rs};
}

export default function AdjustStockModal({
  visible,
  onClose,
  medicineId,
  medicineData,
  onSuccess,
}) {
  const [loadingBatches, setLoadingBatches] = useState(false);
  const [batches, setBatches] = useState([]);
  const [changeValues, setChangeValues] = useState({});
  const [savingBatchId, setSavingBatchId] = useState(null);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const insets = useSafeAreaInsets();
  const {width, height, isLandscape, isTablet, isLargeTablet, rf, rs} =
    useResponsive();

  // --- Dynamic styles based on screen ---
  const dynamicStyles = useMemo(() => {
    // Modal width: full on phones, constrained on tablets
    const modalMaxWidth = isLargeTablet
      ? Math.min(720, width * 0.6)
      : isTablet
      ? Math.min(600, width * 0.75)
      : width;

    // Modal height: taller in portrait, shorter in landscape
    const modalMaxHeight = isLandscape
      ? height * 0.95
      : isTablet
      ? height * 0.85
      : height * 0.92;

    const horizontalPadding = rs(16);
    const sectionPadding = rs(16);
    const cardPadding = rs(16);
    const headerPadding = rs(16);

    return {
      modalMaxWidth,
      modalMaxHeight,
      horizontalPadding,
      sectionPadding,
      cardPadding,
      headerPadding,
    };
  }, [width, height, isLandscape, isTablet, isLargeTablet, rs]);

  // --- Business logic (unchanged) ---
  const loadBatches = useCallback(async packId => {
    if (!packId) return;
    try {
      setLoadingBatches(true);
      const response = await getMedicineBatchStock(packId);
      if (response?.data?.success && response.data.data) {
        setBatches(response.data.data);
        setChangeValues({});
      } else {
        setBatches([]);
      }
    } catch (error) {
      AlertError(
        'Error',
        error.response?.data?.message || 'Failed to load batch stock',
      );
      setBatches([]);
    } finally {
      setLoadingBatches(false);
    }
  }, []);

  useEffect(() => {
    if (visible) {
      if (medicineId && medicineData) {
        setSelectedMedicine({
          id: medicineId,
          medicine_name: medicineData.medicine_name || medicineData.name,
          pack_size: medicineData.pack_size,
          pack_unit: medicineData.pack_unit,
        });
        loadBatches(medicineId);
      } else if (medicineId) {
        setSelectedMedicine({id: medicineId, medicine_name: 'Loading...'});
        loadBatches(medicineId);
      } else {
        setSelectedMedicine(null);
        setBatches([]);
        setChangeValues({});
      }
    }
  }, [visible, medicineId, medicineData, loadBatches]);

  useEffect(() => {
    if (!searchQuery || searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }
    const t = setTimeout(async () => {
      try {
        setSearching(true);
        const response = await searchMedicines(searchQuery);
        const data = response?.data?.data ?? response?.data ?? [];
        const items = Array.isArray(data) ? data : [];
        setSearchResults(items);
      } catch (e) {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const handleSelectMedicine = item => {
    setSelectedMedicine(item);
    setSearchQuery('');
    setSearchResults([]);
    loadBatches(item.id);
  };

  const setChangeForBatch = (batchId, value) => {
    const parsed = parseFloat(value) || 0;
    if (isNaN(parsed) || String(value).trim() === '' || String(value) === '-') {
      setChangeValues(prev => ({...prev, [batchId]: value}));
      return;
    }
    setChangeValues(prev => ({...prev, [batchId]: parsed}));
  };

  const getChangeForBatch = batchId => {
    const v = changeValues[batchId];
    if (v === undefined || v === null) return '';
    return String(v);
  };

  const getNewStock = batch => {
    const current = parseFloat(batch.current_stock) || 0;
    const change = parseFloat(changeValues[batch.batch_id]) || 0;
    return Math.max(0, current + change);
  };

  const handleSaveBatch = async batch => {
    const change = parseFloat(changeValues[batch.batch_id]) || 0;
    if (change === 0) {
      AlertError('Validation', 'No change. Enter a value to adjust.');
      return;
    }
    const newStock = getNewStock(batch);
    if (newStock < 0) {
      AlertError('Validation', 'Stock cannot go negative.');
      return;
    }
    try {
      setSavingBatchId(batch.batch_id);
      const response = await adjustMedicineBatchStock({
        medicine_pack_id: selectedMedicine.id,
        batch_id: batch.batch_id,
        change,
        reason: 'manual_adjust',
        remark: null,
      });
      if (response?.data?.success) {
        AlertSuccess('Success', 'Stock adjusted successfully');
        setChangeValues(prev => {
          const next = {...prev};
          delete next[batch.batch_id];
          return next;
        });
        setBatches(prev =>
          prev.map(b =>
            b.batch_id === batch.batch_id
              ? {...b, current_stock: response.data.data.new_stock}
              : b,
          ),
        );
        onSuccess?.();
      }
    } catch (error) {
      AlertError(
        'Error',
        error.response?.data?.message || 'Failed to adjust stock',
      );
    } finally {
      setSavingBatchId(null);
    }
  };

  const handleDiscardBatch = batch => {
    Keyboard.dismiss();
    setChangeValues(prev => {
      const next = {...prev};
      delete next[batch.batch_id];
      return next;
    });
  };

  const handleDiscardAll = () => {
    Keyboard.dismiss();
    setChangeValues({});
  };

  // --- Render batch card ---
  const renderBatchCard = batch => {
    const change = parseFloat(changeValues[batch.batch_id]) || 0;
    const newStock = getNewStock(batch);
    const current = parseFloat(batch.current_stock) || 0;
    const isSaving = savingBatchId === batch.batch_id;

    return (
      <View
        key={batch.batch_id}
        style={[
          styles.batchCard,
          {
            padding: dynamicStyles.cardPadding,
            marginBottom: rs(16),
          },
        ]}>
        {/* Batch header */}
        <Text
          style={[
            styles.batchCardLabel,
            {fontSize: rf(14), marginBottom: rs(12)},
          ]}>
          Batch No: {batch.batch_no}
        </Text>

        {/* Row 1: Rate + MRP */}
        <View style={[styles.batchRow, {gap: rs(10), marginBottom: rs(8)}]}>
          <View style={styles.batchField}>
            <Text style={[styles.fieldLabel, {fontSize: rf(11)}]}>Rate</Text>
            <Text style={[styles.fieldValue, {fontSize: rf(13)}]}>
              ₹{batch.rate}
            </Text>
          </View>
          <View style={styles.batchField}>
            <Text style={[styles.fieldLabel, {fontSize: rf(11)}]}>MRP</Text>
            <Text style={[styles.fieldValue, {fontSize: rf(13)}]}>
              ₹{batch.mrp}
            </Text>
          </View>
        </View>

        {/* Row 2: Exp Date + Barcode */}
        <View style={[styles.batchRow, {gap: rs(10), marginBottom: rs(8)}]}>
          <View style={styles.batchField}>
            <Text style={[styles.fieldLabel, {fontSize: rf(11)}]}>
              Exp. Date
            </Text>
            <Text style={[styles.fieldValue, {fontSize: rf(13)}]}>
              {batch.exp_date ? String(batch.exp_date).slice(0, 10) : '-'}
            </Text>
          </View>
          <View style={styles.batchField}>
            <Text style={[styles.fieldLabel, {fontSize: rf(11)}]}>
              Barcode No
            </Text>
            <Text style={[styles.fieldValue, {fontSize: rf(13)}]}>
              {batch.barcode_no || '-'}
            </Text>
          </View>
        </View>

        {/* Row 3: Current Stock + Change — on tablet landscape, show 4 cols */}
        <View
          style={[
            styles.batchRow,
            {gap: rs(10), marginBottom: rs(8)},
            isTablet && isLandscape && {flexWrap: 'wrap'},
          ]}>
          <View
            style={[
              styles.batchField,
              isTablet && isLandscape && {flex: 1, minWidth: '40%'},
            ]}>
            <Text style={[styles.fieldLabel, {fontSize: rf(11)}]}>
              Current Stock
            </Text>
            <Text style={[styles.fieldValue, {fontSize: rf(13)}]}>
              {current}
            </Text>
          </View>
          <View
            style={[
              styles.batchField,
              isTablet && isLandscape && {flex: 1, minWidth: '40%'},
            ]}>
            <Text style={[styles.fieldLabel, {fontSize: rf(11)}]}>Change</Text>
            <FloatingInputApp
              placeholder="+/-"
              value={getChangeForBatch(batch.batch_id)}
              onChangeText={v => setChangeForBatch(batch.batch_id, v)}
              keyboardType="numeric"
              marginTop={4}
            />
          </View>
          {/* New Stock inline on tablet landscape */}
          {isTablet && isLandscape && (
            <View style={[styles.batchField, {flex: 1, minWidth: '40%'}]}>
              <Text style={[styles.fieldLabel, {fontSize: rf(11)}]}>
                New Stock
              </Text>
              <Text
                style={[
                  styles.fieldValue,
                  styles.newStockValue,
                  {fontSize: rf(13)},
                ]}>
                {newStock}
              </Text>
            </View>
          )}
        </View>

        {/* New Stock row — only on phone / portrait tablet */}
        {!(isTablet && isLandscape) && (
          <View style={[styles.batchRow, {gap: rs(10), marginBottom: rs(8)}]}>
            <View style={styles.batchField}>
              <Text style={[styles.fieldLabel, {fontSize: rf(11)}]}>
                New Stock
              </Text>
              <Text
                style={[
                  styles.fieldValue,
                  styles.newStockValue,
                  {fontSize: rf(13)},
                ]}>
                {newStock}
              </Text>
            </View>
          </View>
        )}

        {/* Actions */}
        <View
          style={[
            styles.batchActions,
            {
              gap: rs(12),
              marginTop: rs(16),
              paddingTop: rs(16),
            },
          ]}>
          <TouchableOpacity
            style={[
              styles.batchBtn,
              styles.discardBtn,
              {paddingVertical: rs(12), borderRadius: rs(10)},
              changeValues[batch.batch_id] === undefined &&
                styles.batchBtnDisabled,
            ]}
            onPress={() => handleDiscardBatch(batch)}
            hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
            activeOpacity={0.6}
            disabled={changeValues[batch.batch_id] === undefined}>
            <Text style={[styles.discardBtnText, {fontSize: rf(14)}]}>
              Cancel
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.batchBtn,
              styles.saveBtn,
              {paddingVertical: rs(12), borderRadius: rs(10)},
              (change === 0 || isSaving) && styles.batchBtnDisabled,
            ]}
            onPress={() => handleSaveBatch(batch)}
            disabled={change === 0 || isSaving}>
            {isSaving ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={[styles.saveBtnText, {fontSize: rf(14)}]}>Save</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const showSearch = !medicineId;

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent>
      <KeyboardAvoidingView
        style={[styles.overlay, isTablet && {justifyContent: 'center'}]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
        {/* Backdrop */}
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />

        {/* Modal Container — centered on tablets, bottom-aligned on phones */}
        <View
          style={[
            styles.modalBox,
            {
              maxWidth: dynamicStyles.modalMaxWidth,
              maxHeight: dynamicStyles.modalMaxHeight,
              // Center on tablets, anchor to bottom on phones
              ...(isTablet
                ? {
                    borderRadius: rs(20),
                    alignSelf: 'center',
                    minHeight: height * 0.5,
                  }
                : {
                    borderTopLeftRadius: scale(20),
                    borderTopRightRadius: scale(20),
                    borderBottomLeftRadius: 0,
                    borderBottomRightRadius: 0,
                    width: '100%',
                    height: height * 0.92,
                  }),
            },
          ]}>
          {/* Header */}
          <SafeAreaView edges={['top']} style={styles.headerSafeArea}>
            <View
              style={[styles.header, {padding: dynamicStyles.headerPadding}]}>
              <Text
                style={[styles.title, {fontSize: rf(18)}]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}>
                Adjust Stock
              </Text>
              <View style={[styles.headerActions, {gap: rs(12)}]}>
                {Object.keys(changeValues).length > 0 && (
                  <TouchableOpacity
                    onPress={handleDiscardAll}
                    style={styles.discardAllBtn}
                    hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
                    activeOpacity={0.6}>
                    <Text
                      style={[styles.discardAllBtnText, {fontSize: rf(14)}]}>
                      Cancel All
                    </Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={onClose}
                  hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
                  activeOpacity={0.6}>
                  <Text style={[styles.closeBtn, {fontSize: rf(22)}]}>✕</Text>
                </TouchableOpacity>
              </View>
            </View>
          </SafeAreaView>

          {/* Scrollable content */}
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={[
              styles.scrollContent,
              {
                padding: dynamicStyles.horizontalPadding,
                paddingBottom: insets.bottom + rs(24),
              },
            ]}
            showsVerticalScrollIndicator
            keyboardShouldPersistTaps="handled"
            bounces={false}>
            {/* Search Section */}
            {showSearch && (
              <View
                style={[
                  styles.section,
                  {
                    padding: dynamicStyles.sectionPadding,
                    marginBottom: rs(12),
                  },
                ]}>
                <Text
                  style={[
                    styles.sectionTitle,
                    {fontSize: rf(16), marginBottom: rs(12)},
                  ]}>
                  Search Medicine
                </Text>
                <FloatingInputApp
                  placeholder="Search medicine..."
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  marginTop={8}
                />
                {searching && (
                  <ActivityIndicator
                    size="small"
                    color={Colors.LogoColor}
                    style={{marginTop: 8}}
                  />
                )}
                {searchResults.length > 0 && !searching && (
                  <View style={styles.searchResults}>
                    {searchResults.slice(0, 8).map(item => (
                      <TouchableOpacity
                        key={item.id}
                        style={[styles.searchItem, {padding: rs(12)}]}
                        onPress={() => handleSelectMedicine(item)}>
                        <Text
                          style={[styles.searchItemText, {fontSize: rf(14)}]}>
                          {item.medicine_name || item.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            )}

            {selectedMedicine && (
              <>
                {/* Medicine Details */}
                <View
                  style={[
                    styles.section,
                    {
                      padding: dynamicStyles.sectionPadding,
                      marginBottom: rs(12),
                    },
                  ]}>
                  <Text
                    style={[
                      styles.sectionTitle,
                      {fontSize: rf(16), marginBottom: rs(12)},
                    ]}>
                    Medicine Details
                  </Text>
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, {fontSize: rf(13)}]}>
                      Name
                    </Text>
                    <Text style={[styles.detailValue, {fontSize: rf(13)}]}>
                      {selectedMedicine.medicine_name || 'N/A'}
                    </Text>
                  </View>
                  <View style={[styles.detailRow, styles.detailRowLast]}>
                    <Text style={[styles.detailLabel, {fontSize: rf(13)}]}>
                      Package Size
                    </Text>
                    <Text style={[styles.detailValue, {fontSize: rf(13)}]}>
                      {selectedMedicine.pack_size && selectedMedicine.pack_unit
                        ? `${selectedMedicine.pack_size} ${selectedMedicine.pack_unit}`
                        : 'N/A'}
                    </Text>
                  </View>
                </View>

                {/* Stock Details */}
                <View
                  style={[
                    styles.section,
                    {
                      padding: dynamicStyles.sectionPadding,
                      marginBottom: rs(12),
                    },
                  ]}>
                  <Text
                    style={[
                      styles.sectionTitle,
                      {fontSize: rf(16), marginBottom: rs(12)},
                    ]}>
                    Stock Details
                  </Text>
                  {loadingBatches ? (
                    <ActivityIndicator
                      size="large"
                      color={Colors.LogoColor}
                      style={{margin: rs(24)}}
                    />
                  ) : batches.length === 0 ? (
                    <Text style={[styles.emptyText, {fontSize: rf(14)}]}>
                      No batches found
                    </Text>
                  ) : (
                    // On large tablets, render batch cards in a 2-col grid
                    <View
                      style={
                        isLargeTablet
                          ? {
                              flexDirection: 'row',
                              flexWrap: 'wrap',
                              gap: rs(12),
                            }
                          : undefined
                      }>
                      {batches.map(batch => (
                        <View
                          key={batch.batch_id}
                          style={
                            isLargeTablet
                              ? {
                                  flexBasis: '48%',
                                  flexGrow: 1,
                                  maxWidth: '49%',
                                }
                              : undefined
                          }>
                          {renderBatchCard(batch)}
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </>
            )}
          </ScrollView>

          {/* Bottom safe area */}
          <SafeAreaView edges={['bottom']} style={styles.safeAreaBottom} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalBox: {
    backgroundColor: '#fff',
    width: '100%',
    overflow: 'hidden',
    flexShrink: 1,
  },
  safeAreaBottom: {
    backgroundColor: '#fff',
    minHeight: 0,
  },
  headerSafeArea: {
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
  discardAllBtn: {paddingVertical: 4, paddingHorizontal: 8},
  discardAllBtnText: {
    color: '#d32f2f',
    fontWeight: '600',
  },
  title: {fontWeight: 'bold', color: '#1a1a1a', flexShrink: 1},
  closeBtn: {color: '#666', padding: 4},
  scroll: {flex: 1},
  scrollContent: {
    flexGrow: 1,
  },
  section: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
  },
  sectionTitle: {
    fontWeight: 'bold',
    color: Colors.LogoColor,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    flexWrap: 'wrap',
  },
  detailRowLast: {
    borderBottomWidth: 0,
  },
  detailLabel: {color: '#666', flex: 1, minWidth: 80},
  detailValue: {
    color: '#1a1a1a',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
    minWidth: 80,
  },
  batchCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.LogoColor,
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  batchCardLabel: {
    fontWeight: '700',
    color: Colors.LogoColor,
  },
  batchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  batchField: {flex: 1, minWidth: 100},
  fieldLabel: {color: '#666', marginBottom: 2},
  fieldValue: {fontWeight: '600', color: '#1a1a1a'},
  newStockValue: {color: Colors.LogoColor},
  batchActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  batchBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {backgroundColor: Colors.LogoColor},
  saveBtnText: {color: '#fff', fontWeight: '600'},
  discardBtn: {backgroundColor: '#f5f5f5'},
  discardBtnText: {color: '#666', fontWeight: '600'},
  batchBtnDisabled: {opacity: 0.5},
  emptyText: {color: '#666', textAlign: 'center', padding: 16},
  searchResults: {
    marginTop: 8,
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
  },
  searchItem: {borderBottomWidth: 1, borderBottomColor: '#f0f0f0'},
  searchItemText: {color: '#333'},
});
