import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
} from 'react-native';
import PropTypes from 'prop-types';

const Dropdown = ({
  title,
  data,
  selectedValue,
  onValueChange,
  placeholder,
  containerStyle,
  titleStyle,
  buttonStyle,
  optionStyle,
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);

  const handleSelect = value => {
    onValueChange(value);
    setIsModalVisible(false);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {title && <Text style={[styles.title, titleStyle]}>{title}</Text>}
      <TouchableOpacity
        style={[styles.button, buttonStyle]}
        onPress={() => setIsModalVisible(true)}>
        <Text style={styles.buttonText}>
          {selectedValue
            ? data.find(item => item.id === selectedValue)?.name || placeholder
            : placeholder || 'Select...'}
        </Text>
      </TouchableOpacity>

      {/* Modal for Dropdown */}
      <Modal
        visible={isModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <FlatList
              data={data}
              keyExtractor={item => item.id.toString()}
              renderItem={({item}) => (
                <TouchableOpacity
                  style={[styles.option, optionStyle]}
                  onPress={() => handleSelect(item.id)}>
                  <Text style={styles.optionText}>{item.name}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

Dropdown.propTypes = {
  title: PropTypes.string,
  data: PropTypes.array.isRequired,
  selectedValue: PropTypes.string.isRequired,
  onValueChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  containerStyle: PropTypes.object,
  titleStyle: PropTypes.object,
  buttonStyle: PropTypes.object,
  optionStyle: PropTypes.object,
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,
  },
  title: {
    marginTop: 10,
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
    // fontWeight: 'bold',
  },
  button: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#fff',
  },
  buttonText: {
    color: '#000',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    maxHeight: '60%',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
  },
  option: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  optionText: {
    fontSize: 16,
    color: '#000',
  },
});

export default Dropdown;
