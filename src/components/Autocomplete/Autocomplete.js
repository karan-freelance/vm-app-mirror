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
 * Select2-style autocomplete: tap to open a modal with search + scrollable list.
 * Works with both local data (data + searchKey) and API (endpoint).
 * Keyboard stays above content; list scrolls without conflict.
 */
const Autocomplete = ({
  title,
  marginTop = 0,
  value,
  onSelectItem,
  onChangeText,
  placeholder = 'Search...',
  endpoint = '/therapy/search',
  errorMessage,
  minLength = 2,
  data,
  searchKey = 'name',
  clearInput = false,
  zIndex = 10,
  allowFreeText = false,
  onManualEntry,
  isShowIconLeft,
  iconLeft,
  iconPressLeft,
  isShowIcon,
  icon,
  iconPress,
  style: styleProp,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const displayValue =
    typeof value === 'string'
      ? value
      : value && value[searchKey]
        ? String(value[searchKey])
        : '';
  const displayText = (displayValue || '').trim() ? displayValue : '';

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

  // Suggestions: local data filter or API
  useEffect(() => {
    if (!modalVisible) return;

    if (data && Array.isArray(data)) {
      const queryStr = String(searchQuery || '').trim();
      if (queryStr.length < minLength) {
        setSuggestions([]);
        return;
      }
      const filtered = data.filter(item =>
        (item[searchKey] || '')
          .toLowerCase()
          .includes(queryStr.toLowerCase()),
      );
      setSuggestions(filtered);
      return;
    }

    const fetchSuggestions = async () => {
      const queryStr = String(searchQuery || '').trim();
      if (queryStr.length < minLength) {
        setSuggestions([]);
        return;
      }
      setIsLoading(true);
      try {
        const response = await api.get(`${endpoint}?query=${queryStr}`);
        setSuggestions(response.data?.data || []);
      } catch (error) {
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    };
    const t = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(t);
  }, [modalVisible, searchQuery, data, endpoint, minLength, searchKey]);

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

  const handleSelect = useCallback(
    item => {
      closeModal();
      if (onChangeText && item[searchKey]) {
        onChangeText(item[searchKey]);
      }
      onSelectItem(item);
    },
    [closeModal, onSelectItem, onChangeText, searchKey],
  );

  const handleUseFreeText = useCallback(() => {
    const trimmed = (searchQuery || '').trim();
    if (!allowFreeText || !trimmed) return;
    const manualItem = {[searchKey]: trimmed, id: null};
    if (onManualEntry) onManualEntry(trimmed);
    handleSelect(manualItem);
  }, [allowFreeText, searchQuery, searchKey, onManualEntry, handleSelect]);

  const listData = suggestions;
  const trimmedQuery = (searchQuery || '').trim();
  const showUseFreeText = allowFreeText && trimmedQuery.length > 0;

  const renderItem = ({item}) => (
    <TouchableOpacity
      style={styles.row}
      activeOpacity={0.7}
      onPress={() => handleSelect(item)}>
      <Text style={styles.rowTitle} numberOfLines={1}>
        {item[searchKey] ?? ''}
      </Text>
    </TouchableOpacity>
  );

  const modalTitle = title || placeholder;

  return (
    <View
      style={[
        styles.wrapper,
        {marginTop: scale(marginTop), zIndex},
        styleProp,
      ]}>
      <TouchableOpacity
        style={styles.trigger}
        onPress={openModal}
        activeOpacity={0.7}>
        {isShowIconLeft && iconLeft ? (
          <TouchableOpacity
            onPress={e => {
              e?.stopPropagation?.();
              iconPressLeft?.();
            }}
            style={styles.triggerIconLeft}>
            {iconLeft}
          </TouchableOpacity>
        ) : null}
        <Text
          style={[styles.triggerText, !displayText && styles.triggerPlaceholder]}
          numberOfLines={1}>
          {displayText || placeholder}
        </Text>
        {isShowIcon && icon ? (
          <TouchableOpacity
            onPress={e => {
              e?.stopPropagation?.();
              iconPress?.();
            }}
            style={styles.triggerIconRight}>
            {icon}
          </TouchableOpacity>
        ) : (
          <Feather
            name="chevron-down"
            size={scale(18)}
            color={Colors.GrayBlue}
          />
        )}
      </TouchableOpacity>

      {errorMessage ? (
        <Text
          size={scale.font(12)}
          style={{color: Colors.Red}}
          marginTop={scale(8)}>
          {errorMessage}
        </Text>
      ) : null}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={closeModal}>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={0}>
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
                  Dimensions.get('window').height -
                  keyboardHeight -
                  scale(24),
                minHeight: Math.min(
                  320,
                  Dimensions.get('window').height -
                    keyboardHeight -
                    scale(80),
                ),
              },
            ]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{modalTitle}</Text>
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

            {!data && isLoading ? (
              <View style={styles.loadingWrap}>
                <ActivityIndicator
                  size="small"
                  color={Colors.LogoColor}
                />
              </View>
            ) : (
              <FlatList
                data={listData}
                keyExtractor={(item, index) => {
                  const id = item?.id ?? item?.[searchKey];
                  return id ? String(id) : `item-${index}`;
                }}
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
                        Type at least {minLength} character
                        {minLength !== 1 ? 's' : ''}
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
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    zIndex: Platform.OS === 'ios' ? 1 : 1000,
  },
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
  triggerIconLeft: {
    marginRight: scale(8),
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
  triggerIconRight: {
    marginLeft: scale(4),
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
    minHeight: 380,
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

export default Autocomplete;
