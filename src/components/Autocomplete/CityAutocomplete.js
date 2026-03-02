import {useState, useEffect} from 'react';
import {
  View,
  TextInput,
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
import Colors from '@configs/Colors';
import scale from '@utils/scale';

const CityAutocomplete = ({
  title,
  marginTop = 0,
  value = '',
  onSelectCity,
  errorMessage,
  editable = true,
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  useEffect(() => {
    setQuery(value || '');
  }, [value]);
  useEffect(() => {
    const fetchCitySuggestions = async () => {
      if (query.length < 2) {
        setSuggestions([]);
        return;
      }
      setIsLoading(true);
      try {
        const response = await api.get(`/city/search?query=${query}`);
        const data = response.data;
        setSuggestions(data.data || []);
      } catch (error) {
        console.error('Error fetching city suggestions:', error);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    };
    const debounceTimer = setTimeout(() => {
      fetchCitySuggestions();
    }, 300);
    // console.log('Fetching suggestions for:', query);
    return () => clearTimeout(debounceTimer);
  }, [query]);

  const handleSelectCity = city => {
    onSelectCity(city);
    setQuery(city.name || '');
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
                    onPress={() => handleSelectCity(item)}>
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
              onPress={() => handleSelectCity(item)}>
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
      {/* <Text size={14} lineHeight={18} marginBottom={8}>
        {title}
      </Text> */}
      <FloatingInputApp
        // style={styles.input}
        marginTop={marginTop}
        value={query}
        onChangeText={text => {
          setQuery(text);
          setShowSuggestions(true);
        }}
        placeholder="City"
        onFocus={() => editable && setShowSuggestions(true)}
        autoCorrect={false}
        autoCapitalize="words"
        editable={editable}
      />
      {/* <TextInput
        style={styles.input}
        value={query}
        onChangeText={text => {
          setQuery(text);
          setShowSuggestions(true);
        }}
        placeholder="Type city name..."
        onFocus={() => setShowSuggestions(true)}
        autoCorrect={false}
        autoCapitalize="words"
      /> */}

      {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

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
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    ...Platform.select({
      ios: {
        paddingVertical: 12,
      },
      android: {
        paddingVertical: 8,
      },
    }),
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
  errorText: {
    marginTop: scale(4),
    fontSize: scale.font(12),
    color: Colors.Red,
    fontFamily: 'Mulish-Regular',
  },
});

export default CityAutocomplete;
