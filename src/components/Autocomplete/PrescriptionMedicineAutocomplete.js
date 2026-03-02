'use client';

import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ActivityIndicator,
} from 'react-native';
import Text from '@components/Text';
import Theme from '@style/Theme';
import api from '@configs/api';
import FloatingInputApp from '@components/FloatingInputApp';
import scale from '@utils/scale';
import Colors from '@configs/Colors';

const PrescriptionMedicineAutocomplete = ({
  value,
  onSelectItem,
  onChangeText,
  placeholder = 'Search Medicine',
  endpoint = '/setting/prescription-med/search',
  errorMessage,
  minLength = 2,
  clearInput = false,
  zIndex = 10,
  allowFreeText = false,
  onManualEntry,
  marginTop = 0,
  onSuggestionsOpenChange,
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const justSelectedRef = useRef(false);
  const blurTimeoutRef = useRef(null);

  // Sync value prop with query state
  useEffect(() => {
    setQuery(value || '');
  }, [value]);

  useEffect(() => {
    onSuggestionsOpenChange?.(showSuggestions);
  }, [showSuggestions, onSuggestionsOpenChange]);

  useEffect(() => {
    return () => {
      if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current);
      onSuggestionsOpenChange?.(false);
    };
  }, [onSuggestionsOpenChange]);

  // Fetch suggestions from API
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (query.length < minLength) {
        setSuggestions([]);
        return;
      }
      setIsLoading(true);
      try {
        const response = await api.get(`${endpoint}?query=${query}`);
        setSuggestions(response.data?.data || []);
      } catch (error) {
        console.error('PrescriptionMedicineAutocomplete Error:', error);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    };

    const debounce = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(debounce);
  }, [query, endpoint, minLength]);

  // Split suggestions into medicine and composition groups
  const medicineItems = suggestions.filter(item => !item.is_composition);
  const compositionItems = suggestions.filter(item => item.is_composition);

  // Handle free text submission (when user blurs without picking a suggestion)
  const commitTypedText = () => {
    if (!allowFreeText) return;
    const trimmed = (query || '').trim();
    if (!trimmed) return;

    const manualItem = {
      id: null,
      name: trimmed,
      is_composition: false,
    };

    if (onManualEntry) onManualEntry(trimmed);
    onSelectItem(manualItem);

    if (!clearInput) {
      setQuery(trimmed);
    } else {
      setQuery('');
    }
    setShowSuggestions(false);
  };

  // Deferred blur handler so tap on suggestion is processed before we commit typed text
  const handleBlur = () => {
    if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current);
    blurTimeoutRef.current = setTimeout(() => {
      blurTimeoutRef.current = null;
      if (!justSelectedRef.current) {
        commitTypedText();
      }
      justSelectedRef.current = false;
    }, 250);
  };

  // Handle item selection (set ref so onBlur doesn't commit typed text over this selection)
  const handleSelect = item => {
    justSelectedRef.current = true;
    // console.log('select Handle');
    if (!clearInput) {
      setQuery(item.name);
    } else {
      setQuery('');
    }
    setShowSuggestions(false);
    onSelectItem(item);
  };

  // Helper function to get company name from first company in array
  const getCompanyName = companies => {
    if (Array.isArray(companies) && companies.length > 0) {
      return companies[0]?.name || '';
    }
    return '';
  };

  // Helper function to get medicine type name
  const getMedicineTypeName = item => {
    if (item.medicine_type?.name) {
      return item.medicine_type.name;
    }
    return '';
  };

  // Helper function to get composition subtitle (joined medicine names)
  const getCompositionSubtitle = item => {
    if (Array.isArray(item.medicines) && item.medicines.length > 0) {
      return item.medicines
        .map(med => med.medicine?.name || '')
        .filter(Boolean)
        .join(' + ');
    }
    return '';
  };

  // Render section header (non-clickable)
  const renderSectionHeader = (title, containerKey) => (
    <View key={containerKey} style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{title}</Text>
    </View>
  );

  // Render a medicine item
  const renderMedicineItem = item => (
    <TouchableOpacity
      key={`medicine-${item.id}`}
      style={styles.suggestionItem}
      activeOpacity={0.7}
      delayPressIn={0}
      onPress={() => handleSelect(item)}>
      <Text style={styles.suggestionTitle}>{item.name}</Text>
      {(getMedicineTypeName(item) || getCompanyName(item.companies)) && (
        <Text style={styles.suggestionSubtitle}>
          {getMedicineTypeName(item) && `Type: ${getMedicineTypeName(item)}`}
          {getMedicineTypeName(item) && getCompanyName(item.companies) && ' · '}
          {getCompanyName(item.companies) &&
            `Company: ${getCompanyName(item.companies)}`}
        </Text>
      )}
    </TouchableOpacity>
  );

  // Render a composition item
  const renderCompositionItem = item => (
    <TouchableOpacity
      key={`composition-${item.id}`}
      style={styles.suggestionItem}
      activeOpacity={0.7}
      delayPressIn={0}
      onPress={() => handleSelect(item)}>
      <Text style={styles.suggestionTitle}>{item.name}</Text>
      {getCompositionSubtitle(item) && (
        <Text style={styles.suggestionSubtitle}>
          {getCompositionSubtitle(item)}
        </Text>
      )}
    </TouchableOpacity>
  );

  // Build the data structure with section headers
  const buildDropdownData = () => {
    const data = [];

    if (medicineItems.length > 0) {
      data.push({id: 'medicines-header', type: 'header', title: 'Medicines'});
      medicineItems.forEach(item => {
        data.push({...item, type: 'medicine'});
      });
    }

    if (compositionItems.length > 0) {
      data.push({
        id: 'composition-header',
        type: 'header',
        title: 'Composition',
      });
      compositionItems.forEach(item => {
        data.push({...item, type: 'composition'});
      });
    }

    return data;
  };

  // Render dropdown list item
  const renderDropdownItem = ({item}) => {
    if (item.type === 'header') {
      return renderSectionHeader(item.title, item.id);
    }
    if (item.type === 'medicine') {
      return renderMedicineItem(item);
    }
    if (item.type === 'composition') {
      return renderCompositionItem(item);
    }
    return null;
  };

  // Render the dropdown
  const renderDropdown = () => {
    const trimmed = (query || '').trim();
    const hasManualOption = allowFreeText && trimmed;
    const dropdownData = buildDropdownData();

    if (!showSuggestions || (!hasManualOption && dropdownData.length === 0)) {
      return null;
    }

    const dropdownList = (
      <FlatList
        data={dropdownData}
        keyExtractor={item => item.id.toString()}
        renderItem={renderDropdownItem}
        ListFooterComponent={
          hasManualOption ? (
            <TouchableOpacity
              style={styles.suggestionItem}
              onPress={() => {
                justSelectedRef.current = true;
                commitTypedText();
              }}>
              <Text>Use "{trimmed}"</Text>
            </TouchableOpacity>
          ) : null
        }
        style={styles.suggestionsFlatList}
        scrollEnabled={true}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.suggestionsList}
        nestedScrollEnabled={true}
        bounces={false}
      />
    );

    // In-place dropdown (no Modal) so keyboard stays open while typing.
    // Parent should disable its ScrollView when dropdown is open so this list can scroll.
    return (
      <View style={styles.suggestionsContainer} pointerEvents="box-none">
        {dropdownList}
      </View>
    );
  };

  return (
    <View style={[styles.wrapper, {marginTop: scale(marginTop), zIndex}]}>
      <FloatingInputApp
        value={query}
        onChangeText={text => {
          setQuery(text);
          setShowSuggestions(true);
          if (onChangeText) {
            onChangeText(text);
          }
        }}
        placeholder={placeholder}
        onFocus={() => setShowSuggestions(true)}
        autoCorrect={false}
        autoCapitalize="none"
        onBlur={handleBlur}
        onSubmitEditing={commitTypedText}
      />

      {errorMessage ? (
        <Text
          size={scale.font(12)}
          style={{color: Colors.Red}}
          marginTop={scale(8)}>
          {errorMessage}
        </Text>
      ) : null}

      {renderDropdown()}

      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={Colors.primary} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    zIndex: Platform.OS === 'ios' ? 1 : 1000,
  },
  suggestionsContainer: {
    position: 'absolute',
    backgroundColor: '#fff',
    top: scale(50),
    left: 0,
    right: 0,
    maxHeight: scale(280),
    zIndex: 9999,
    elevation: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: scale(8),
    overflow: 'hidden',
    marginTop: scale(4),
  },
  suggestionsFlatList: {
    maxHeight: scale(280),
  },
  suggestionsList: {
    paddingHorizontal: scale(8),
    flexGrow: 0,
    paddingBottom: scale(8),
  },
  sectionHeader: {
    paddingVertical: scale(6),
    paddingHorizontal: scale(12),
    backgroundColor: '#f5f5f5',
  },
  sectionHeaderText: {
    fontWeight: '700',
    fontSize: scale.font(12),
    color: '#666',
  },
  suggestionItem: {
    paddingVertical: scale(10),
    paddingHorizontal: scale(12),
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  suggestionTitle: {
    fontSize: scale.font(14),
    fontWeight: '500',
    color: '#333',
  },
  suggestionSubtitle: {
    fontSize: scale.font(11),
    color: '#777',
    marginTop: scale(2),
  },
  loadingContainer: {
    padding: scale(8),
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
});

export default PrescriptionMedicineAutocomplete;
