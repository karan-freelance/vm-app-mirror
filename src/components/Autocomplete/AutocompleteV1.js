import {useState, useEffect} from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Modal,
} from 'react-native';
import Text from '@components/Text';
import Theme from '@style/Theme';
import api from '@configs/api';
import FloatingInputApp from '@components/FloatingInputApp';

const AutocompleteV1 = ({
  title,
  marginTop = 0,
  value,
  onSelectItem,
  placeholder = 'Search therapy',
  endpoint = '/therapy/search',
  errorMessage,
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (query.length < 2) {
        setSuggestions([]);
        return;
      }
      setIsLoading(true);
      try {
        const response = await api.get(`${endpoint}?query=${query}`);
        const data = response.data;
        setSuggestions(data.data || []);
      } catch (error) {
        console.error('Error fetching suggestions:', error);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    };
    const debounceTimer = setTimeout(() => {
      fetchSuggestions();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [query, endpoint]);

  const handleSelectItem = item => {
    onSelectItem(item);
    setQuery('');
    setShowSuggestions(false);
  };

  const renderSuggestions = () => {
    if (!showSuggestions || suggestions.length === 0) {
      return null;
    }

    if (Platform.OS === 'ios') {
      return (
        <Modal
          transparent={true}
          visible={showSuggestions}
          animationType="fade"
          onRequestClose={() => setShowSuggestions(false)}>
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setShowSuggestions(false)}>
            <View
              style={[
                styles.suggestionsContainer,
                styles.iosSuggestionsContainer,
              ]}>
              <FlatList
                data={suggestions}
                keyExtractor={item => item.id.toString()}
                renderItem={({item}) => (
                  <TouchableOpacity
                    style={styles.suggestionItem}
                    onPress={() => handleSelectItem(item)}>
                    <Text>{item.name}</Text>
                  </TouchableOpacity>
                )}
                style={styles.suggestionsList}
                keyboardShouldPersistTaps="handled"
              />
            </View>
          </TouchableOpacity>
        </Modal>
      );
    }

    // On Android, use absolute positioning
    return (
      <View style={styles.suggestionsContainer}>
        <FlatList
          data={suggestions}
          keyExtractor={item => item.id.toString()}
          renderItem={({item}) => (
            <TouchableOpacity
              style={styles.suggestionItem}
              onPress={() => handleSelectItem(item)}>
              <Text>{item.name}</Text>
            </TouchableOpacity>
          )}
          style={styles.suggestionsList}
          keyboardShouldPersistTaps="handled"
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FloatingInputApp
        marginTop={marginTop}
        value={query}
        onChangeText={text => {
          setQuery(text);
          setShowSuggestions(true);
        }}
        placeholder={placeholder}
        onFocus={() => setShowSuggestions(true)}
        autoCorrect={false}
        autoCapitalize="words"
      />

      {errorMessage ? (
        <Text size={12} color={Theme.colors.red} marginTop={8}>
          {errorMessage}
        </Text>
      ) : null}

      {renderSuggestions()}

      {isLoading && (
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
    position: 'relative',
    zIndex: Platform.OS === 'ios' ? 1 : 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 100,
  },
  suggestionsContainer: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    maxHeight: 200,
    width: '90%',
    ...Platform.select({
      android: {
        position: 'absolute',
        top: 70,
        left: 0,
        right: 0,
        zIndex: 20,
        elevation: 5,
      },
    }),
  },
  iosSuggestionsContainer: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    width: '90%',
  },
  suggestionsList: {
    width: '100%',
  },
  suggestionItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  loadingContainer: {
    padding: 12,
    alignItems: 'center',
  },
});

export default AutocompleteV1;
