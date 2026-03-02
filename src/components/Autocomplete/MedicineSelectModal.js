'use client';

import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Modal,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  Dimensions,
} from 'react-native';
import Text from '@components/Text';
import api from '@configs/api';
import FloatingInputApp from '@components/FloatingInputApp';
import scale from '@utils/scale';
import Colors from '@configs/Colors';
import Feather from 'react-native-vector-icons/Feather';

/**
 * Select2-style medicine picker: tap to open a modal with search + scrollable list.
 * Keyboard stays open while typing; list scrolls without conflict with parent ScrollView.
 */
const MedicineSelectModal = ({
  value,
  onSelectItem,
  placeholder = 'Search Medicine',
  endpoint = '/setting/prescription-med/search',
  minLength = 2,
  allowFreeText = false,
  marginTop = 0,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const displayValue = value && String(value).trim() ? value : '';

  // Keep modal content above the keyboard
  useEffect(() => {
    if (!modalVisible) return;
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      e => setKeyboardHeight(e.endCoordinates.height),
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardHeight(0),
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [modalVisible]);

  // Fetch suggestions when search query changes (inside modal)
  useEffect(() => {
    if (!modalVisible) return;
    const fetchSuggestions = async () => {
      if (searchQuery.length < minLength) {
        setSuggestions([]);
        return;
      }
      setIsLoading(true);
      try {
        const response = await api.get(`${endpoint}?query=${searchQuery}`);
        setSuggestions(response.data?.data || []);
      } catch (error) {
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    };
    const t = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(t);
  }, [modalVisible, searchQuery, endpoint, minLength]);

  const openModal = useCallback(() => {
    setModalVisible(true);
    setSearchQuery('');
    setSuggestions([]);
  }, []);

  const closeModal = useCallback(() => {
    setModalVisible(false);
    setSearchQuery('');
    setKeyboardHeight(0);
  }, []);

  const medicineItems = suggestions.filter(item => !item.is_composition);
  const compositionItems = suggestions.filter(item => item.is_composition);

  const getCompanyName = companies => {
    if (Array.isArray(companies) && companies.length > 0) {
      return companies[0]?.name || '';
    }
    return '';
  };

  const getMedicineTypeName = item => {
    return item.medicine_type?.name || '';
  };

  const getCompositionSubtitle = item => {
    if (Array.isArray(item.medicines) && item.medicines.length > 0) {
      return item.medicines
        .map(med => med.medicine?.name || '')
        .filter(Boolean)
        .join(' + ');
    }
    return '';
  };

  const handleSelect = useCallback(
    item => {
      closeModal();
      onSelectItem(item);
    },
    [closeModal, onSelectItem],
  );

  const handleUseFreeText = useCallback(() => {
    const trimmed = (searchQuery || '').trim();
    if (!allowFreeText || !trimmed) return;
    handleSelect({
      id: null,
      name: trimmed,
      is_composition: false,
    });
  }, [allowFreeText, searchQuery, handleSelect]);

  const buildListData = () => {
    const data = [];
    if (medicineItems.length > 0) {
      data.push({id: 'med-header', type: 'header', title: 'Medicines'});
      medicineItems.forEach(item => data.push({...item, type: 'medicine'}));
    }
    if (compositionItems.length > 0) {
      data.push({id: 'comp-header', type: 'header', title: 'Composition'});
      compositionItems.forEach(item =>
        data.push({...item, type: 'composition'}),
      );
    }
    return data;
  };

  const renderItem = ({item}) => {
    if (item.type === 'header') {
      return (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionHeaderText}>{item.title}</Text>
        </View>
      );
    }
    if (item.type === 'medicine') {
      return (
        <TouchableOpacity
          style={styles.row}
          activeOpacity={0.7}
          onPress={() => handleSelect(item)}>
          <Text style={styles.rowTitle}>{item.name}</Text>
          {(getMedicineTypeName(item) || getCompanyName(item.companies)) && (
            <Text style={styles.rowSubtitle}>
              {getMedicineTypeName(item) &&
                `Type: ${getMedicineTypeName(item)}`}
              {getMedicineTypeName(item) && getCompanyName(item.companies)
                ? ' · '
                : ''}
              {getCompanyName(item.companies) &&
                `Company: ${getCompanyName(item.companies)}`}
            </Text>
          )}
        </TouchableOpacity>
      );
    }
    if (item.type === 'composition') {
      return (
        <TouchableOpacity
          style={styles.row}
          activeOpacity={0.7}
          onPress={() => handleSelect(item)}>
          <Text style={styles.rowTitle}>{item.name}</Text>
          {getCompositionSubtitle(item) ? (
            <Text style={styles.rowSubtitle}>
              {getCompositionSubtitle(item)}
            </Text>
          ) : null}
        </TouchableOpacity>
      );
    }
    return null;
  };

  const listData = buildListData();
  const trimmedQuery = (searchQuery || '').trim();
  const showUseFreeText = allowFreeText && trimmedQuery.length > 0;

  return (
    <>
      <TouchableOpacity
        style={[styles.trigger, {marginTop: scale(marginTop)}]}
        onPress={openModal}
        activeOpacity={0.7}>
        <Text
          style={[
            styles.triggerText,
            !displayValue && styles.triggerPlaceholder,
          ]}
          numberOfLines={1}>
          {displayValue || placeholder}
        </Text>
        <Feather name="chevron-down" size={scale(18)} color={Colors.GrayBlue} />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={closeModal}>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={closeModal}
          />
          <View
            style={[
              styles.modalBox,
              keyboardHeight > 0 && {
                marginBottom: keyboardHeight,
                maxHeight:
                  Dimensions.get('window').height - keyboardHeight - scale(24),
                minHeight: Math.min(
                  580,
                  Dimensions.get('window').height - keyboardHeight - scale(80),
                ),
              },
            ]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{placeholder}</Text>
              <TouchableOpacity
                onPress={closeModal}
                hitSlop={{top: 12, bottom: 12, left: 12, right: 12}}>
                <Feather name="x" size={scale(24)} color="#333" />
              </TouchableOpacity>
            </View>

            <View style={styles.searchWrap}>
              <FloatingInputApp
                placeholder="Type to search..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCorrect={false}
                autoCapitalize="none"
                autoFocus
              />
            </View>

            {isLoading ? (
              <View style={styles.loadingWrap}>
                <ActivityIndicator size="small" color={Colors.LogoColor} />
              </View>
            ) : (
              <FlatList
                data={listData}
                keyExtractor={item => item.id.toString()}
                renderItem={renderItem}
                style={styles.list}
                contentContainerStyle={styles.listContent}
                keyboardShouldPersistTaps="handled"
                ListEmptyComponent={
                  searchQuery.length >= minLength ? (
                    <View style={styles.emptyWrap}>
                      <Text style={styles.emptyText}>No results</Text>
                    </View>
                  ) : (
                    <View style={styles.emptyWrap}>
                      <Text style={styles.emptyHint}>
                        Type at least {minLength} characters
                      </Text>
                    </View>
                  )
                }
                ListFooterComponent={
                  showUseFreeText ? (
                    <TouchableOpacity
                      style={styles.useFreeTextRow}
                      onPress={handleUseFreeText}>
                      <Text style={styles.useFreeTextLabel}>
                        Use "{trimmedQuery}"
                      </Text>
                    </TouchableOpacity>
                  ) : null
                }
              />
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: scale(48),
    paddingHorizontal: scale(12),
    paddingVertical: scale(10),
    borderWidth: 1,
    borderColor: Colors.GrayBlue,
    borderRadius: scale(8),
    backgroundColor: '#fff',
  },
  triggerText: {
    fontSize: scale.font(14),
    color: '#333',
    flex: 1,
    marginRight: scale(8),
  },
  triggerPlaceholder: {
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalBox: {
    backgroundColor: '#fff',
    borderTopLeftRadius: scale(16),
    borderTopRightRadius: scale(16),
    maxHeight: '90%',
    minHeight: 580,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(16),
    paddingVertical: scale(12),
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: '#333',
  },
  searchWrap: {
    paddingHorizontal: scale(16),
    paddingTop: scale(12),
    paddingBottom: scale(8),
  },
  loadingWrap: {
    padding: scale(24),
    alignItems: 'center',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: scale(24),
  },
  sectionHeader: {
    paddingVertical: scale(8),
    paddingHorizontal: scale(16),
    backgroundColor: '#f5f5f5',
  },
  sectionHeaderText: {
    fontSize: scale.font(12),
    fontWeight: '700',
    color: '#666',
  },
  row: {
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  rowTitle: {
    fontSize: scale.font(14),
    fontWeight: '500',
    color: '#333',
  },
  rowSubtitle: {
    fontSize: scale.font(12),
    color: '#777',
    marginTop: scale(2),
  },
  emptyWrap: {
    padding: scale(24),
    alignItems: 'center',
  },
  emptyText: {
    fontSize: scale.font(14),
    color: '#999',
  },
  emptyHint: {
    fontSize: scale.font(13),
    color: '#aaa',
  },
  useFreeTextRow: {
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    marginTop: scale(8),
    backgroundColor: '#f8f8f8',
    marginHorizontal: scale(16),
    borderRadius: scale(8),
  },
  useFreeTextLabel: {
    fontSize: scale.font(14),
    color: Colors.LogoColor,
    fontWeight: '500',
  },
});

export default MedicineSelectModal;
