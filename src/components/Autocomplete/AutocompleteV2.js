import React, {useState, useEffect} from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Modal,
  ActivityIndicator,
} from 'react-native';
import Text from '@components/Text';
import Theme from '@style/Theme';
import api from '@configs/api';
import FloatingInputApp from '@components/FloatingInputApp';
import scale from '@utils/scale';
import Colors from '@configs/Colors';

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
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [hasSelectedItem, setHasSelectedItem] = useState(false);

  useEffect(() => {
    setQuery(typeof value === 'string' ? value : '');
  }, [value]);
  useEffect(() => {
    // If using local data
    if (data && Array.isArray(data)) {
      const queryStr = String(query || '');
      if (queryStr.length < minLength) {
        setSuggestions([]);
        return;
      }
      const filtered = data.filter(item =>
        item[searchKey]?.toLowerCase().includes(queryStr.toLowerCase()),
      );
      setSuggestions(filtered);
      setIsLoading(false);
      return;
    }

    // If using API
    const fetchSuggestions = async () => {
      const queryStr = String(query || '');
      if (queryStr.length < minLength) {
        setSuggestions([]);
        return;
      }
      setIsLoading(true);
      try {
        const response = await api.get(`${endpoint}?query=${queryStr}`);
        setSuggestions(response.data?.data || []);
      } catch (error) {
        console.error('Autocomplete Error:', error);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    };

    const debounce = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(debounce);
  }, [query, data, endpoint, minLength, searchKey]);

  const commitTypedText = () => {
    // If already selected an item, don't process onBlur
    if (hasSelectedItem) {
      setShowSuggestions(false);
      return;
    }

    if (!allowFreeText) return;
    const trimmed = String(query || '').trim();
    if (!trimmed) return;

    // Parent je structure expect kare e pramāṇe ek object pass karo:
    const manualItem = {[searchKey]: trimmed, id: null};

    // Parent nu custom handler hoy to
    if (onManualEntry) onManualEntry(trimmed);

    // Existing onSelectItem thi pan work thai jāy (parent ma same flow)
    onSelectItem(manualItem);

    if (!clearInput) {
      setQuery(trimmed);
    } else {
      setQuery('');
    }
    setShowSuggestions(false);
    setHasSelectedItem(true);
  };

  const handleSelect = item => {
    if (!clearInput) {
      setQuery(item[searchKey]);
    } else {
      setQuery('');
    }
    setShowSuggestions(false);
    setHasSelectedItem(true);
    onSelectItem(item);
  };

  const renderDropdown = () => {
    // if (!showSuggestions || suggestions.length === 0) return null;
    // if (!showSuggestions) return null;
    const trimmed = String(query || '').trim();
    const hasManualOption = allowFreeText && trimmed;
    if (!showSuggestions || (!hasManualOption && suggestions.length === 0)) {
      return null;
    }
    const dropdownList = (
      <FlatList
        data={suggestions}
        keyExtractor={(item, index) => {
          const candidateId = item?.id ?? item?.[searchKey];
          return candidateId ? String(candidateId) : `item-${index}`;
        }}
        renderItem={({item}) => (
          <TouchableOpacity
            style={styles.suggestionItem}
            onPress={() => handleSelect(item)}>
            <Text>{item[searchKey]}</Text>
          </TouchableOpacity>
        )}
        ListFooterComponent={
          hasManualOption ? (
            <TouchableOpacity
              style={styles.suggestionItem}
              onPress={commitTypedText}>
              <Text>Use “{trimmed}”</Text>
            </TouchableOpacity>
          ) : null
        }
        scrollEnabled={true}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.suggestionsList}
        maxHeight={200}
      />
    );

    if (Platform.OS === 'ios') {
      return (
        <Modal
          transparent
          visible={showSuggestions}
          animationType="fade"
          onRequestClose={() => setShowSuggestions(false)}>
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setShowSuggestions(false)}
            style={styles.modalOverlay}>
            <View style={styles.iosSuggestionsContainer}>{dropdownList}</View>
          </TouchableOpacity>
        </Modal>
      );
    }

    return <View style={styles.suggestionsContainer}>{dropdownList}</View>;
  };

  return (
    <View style={[styles.wrapper, {marginTop: scale(marginTop), zIndex}]}>
      <FloatingInputApp
        value={query}
        onChangeText={text => {
          setQuery(text);
          setShowSuggestions(true);
          setHasSelectedItem(false);
          if (onChangeText) {
            onChangeText(text);
          }
        }}
        placeholder={placeholder}
        onFocus={() => setShowSuggestions(true)}
        autoCorrect={false}
        autoCapitalize="none"
        onBlur={commitTypedText}
        onSubmitEditing={commitTypedText}
        isShowIconLeft={isShowIconLeft}
        iconLeft={iconLeft}
        iconPressLeft={iconPressLeft}
        isShowIcon={isShowIcon}
        icon={icon}
        iconPress={iconPress}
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
    zIndex: 9999,
    elevation: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: scale(8),
    paddingVertical: scale(4),
    marginTop: scale(4),
  },
  iosSuggestionsContainer: {
    marginTop: scale(120),
    width: '90%',
    alignSelf: 'center',
    backgroundColor: '#fff',
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: '#ddd',
    paddingVertical: scale(8),
  },
  suggestionsList: {
    paddingHorizontal: scale(8),
  },
  suggestionItem: {
    paddingVertical: scale(10),
    paddingHorizontal: scale(12),
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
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

export default Autocomplete;
