import React, {useState, useEffect} from 'react';
import {View, TouchableOpacity, Switch, StyleSheet} from 'react-native';
import Text from '@components/Text';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import Feather from 'react-native-vector-icons/Feather';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import FloatingInputApp from '@components/FloatingInputApp';
import TextInput from '@components/TextInput';

const EXAMPLE_PACKAGES = [
  {
    id: 1,
    name: 'Diabetes 1',
    validity: '30',
    amount: '1500',
    share_with_others: true,
    therapies: [
      {id: 1, name: 'Jalneti', days: '3'},
      {id: 2, name: 'Nasyam', days: '2'},
    ],
  },
  {
    id: 2,
    name: 'Package 1',
    validity: '30',
    amount: '1500',
    share_with_others: true,
    therapies: [
      {id: 1, name: 'Jalneti', days: '3'},
      {id: 2, name: 'Nasyam', days: '2'},
    ],
  },
  {
    id: 3,
    name: 'Package 2',
    validity: '60',
    amount: '3000',
    share_with_others: true,
    therapies: [
      {id: 1, name: 'Jalneti', days: '3'},
      {id: 2, name: 'Nasyam', days: '2'},
    ],
  },
];

export default function TherapyForm({
  value,
  onChange,
  visible,
  style,
  packageList = EXAMPLE_PACKAGES,
}) {
  const [selectPackage, setSelectPackage] = useState(
    value?.selectPackage || false,
  );
  const [selectedPackage, setSelectedPackage] = useState(
    value?.selectedPackage || null,
  );
  const [selectedTherapies, setSelectedTherapies] = useState(
    value?.selectedTherapies || [],
  );
  const [validity, setValidity] = useState(value?.validity || '');
  const [amount, setAmount] = useState(value?.amount || '');
  const [shareWithOthers, setShareWithOthers] = useState(
    value?.shareWithOthers || false,
  );

  useEffect(() => {
    if (onChange) {
      onChange({
        selectPackage,
        selectedPackage,
        selectedTherapies,
        validity,
        amount,
        shareWithOthers,
      });
    }
  }, [
    selectPackage,
    selectedPackage,
    selectedTherapies,
    validity,
    amount,
    shareWithOthers,
  ]);

  const handleSelectPackage = pkg => {
    setSelectedPackage(pkg);
    setSelectedTherapies(pkg.therapies);
    setValidity(pkg.validity);
    setAmount(pkg.amount);
    setShareWithOthers(pkg.share_with_others);
  };
  const handleClearPackage = () => {
    setSelectedPackage(null);
    setSelectedTherapies([]);
    setValidity('');
    setAmount('');
    setShareWithOthers(false);
  };
  const handleSelectTherapy = therapy => {
    if (!selectedTherapies.some(item => item.id === therapy.id)) {
      setSelectedTherapies([...selectedTherapies, {...therapy, days: '1'}]);
    }
  };
  const handleDeleteTherapy = therapyId => {
    setSelectedTherapies(selectedTherapies.filter(t => t.id !== therapyId));
  };
  const handleTherapyDaysChange = (therapyId, days) => {
    setSelectedTherapies(
      selectedTherapies.map(t => (t.id === therapyId ? {...t, days} : t)),
    );
  };
  const getInitials = name => {
    if (!name) return '';
    const words = name.split(' ');
    if (words.length === 1) {
      return name.substring(0, 2).toUpperCase();
    } else {
      return (words[0][0] + (words[1] ? words[1][0] : '')).toUpperCase();
    }
  };

  if (!visible) return null;

  return (
    <View style={style}>
      {/* Select Package Toggle */}
      <View style={styles.toggleRow}>
        <Text>Select Package</Text>
        <Switch
          value={selectPackage}
          onValueChange={value => {
            setSelectPackage(value);
            if (!value) handleClearPackage();
          }}
        />
      </View>
      {/* Package Search */}
      {selectPackage && (
        <Autocomplete
          zIndex={20}
          placeholder="Search Package"
          onSelectItem={handleSelectPackage}
          data={packageList}
          searchKey="name"
        />
      )}
      {/* Therapy Search */}
      <Autocomplete
        placeholder="Search Therapy"
        onSelectItem={handleSelectTherapy}
        endpoint="/city/search"
        marginTop={scale(15)}
      />

      {/* Therapies List */}
      <View style={styles.selectedTherapiesContainer}>
        {selectedTherapies.map(therapy => (
          <View key={therapy.id} style={styles.therapyTag}>
            <View style={styles.therapyIconContainer}>
              <Text style={styles.therapyInitials}>
                {getInitials(therapy.name)}
              </Text>
            </View>
            <Text style={styles.therapyTagText}>{therapy.name}</Text>
            <View style={styles.daysContainer}>
              <Text style={styles.daysLabel}>Sittings:</Text>
              <TextInput
                style={styles.daysInput}
                value={therapy.days}
                onChangeText={text => handleTherapyDaysChange(therapy.id, text)}
                keyboardType="numeric"
                maxLength={3}
              />
            </View>
            <TouchableOpacity
              onPress={() => handleDeleteTherapy(therapy.id)}
              style={styles.deleteTherapyButton}>
              <Feather name="trash-2" size={16} color="#ff5252" />
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Validity, Amount, Sharing */}
      <View style={styles.row}>
        <View style={styles.flex}>
          <FloatingInputApp
            placeholder="Validity days"
            value={validity}
            onChangeText={setValidity}
            keyboardType="numeric"
            style={styles.input}
          />
        </View>
        <View style={styles.flex}>
          <FloatingInputApp
            placeholder="Amount"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            style={styles.input}
          />
        </View>
      </View>
      <View style={styles.row}>
        <View style={styles.switchRow}>
          <Text bold fontSize={12}>
            Sharing with Others ?
          </Text>
          <Switch value={shareWithOthers} onValueChange={setShareWithOthers} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: scale(8),
  },
  selectedTherapiesContainer: {marginVertical: scale(8)},
  therapyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.White,
    borderRadius: scale(8),
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    marginBottom: scale(8),
    borderLeftWidth: scale(1),
    borderLeftColor: Colors.Gray,
    borderRightWidth: scale(1),
    borderRightColor: Colors.Gray,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: scale(1)},
    shadowOpacity: 0.1,
    shadowRadius: scale(2),
    elevation: 2,
  },
  therapyIconContainer: {
    backgroundColor: '#e8f5ee',
    borderRadius: scale(20),
    width: scale(36),
    height: scale(36),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(12),
  },
  therapyInitials: {
    color: '#0a7d3e',
    fontSize: scale.font(14),
    fontWeight: 'bold',
  },
  therapyTagText: {
    color: '#333',
    fontSize: scale.font(15),
    flex: 1,
    fontWeight: '500',
  },
  daysContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: scale(8),
    backgroundColor: '#eef8f2',
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    borderRadius: scale(4),
  },
  daysLabel: {
    color: '#0a7d3e',
    fontSize: scale.font(12),
    marginRight: scale(4),
  },
  daysInput: {
    backgroundColor: 'white',
    borderRadius: scale(4),
    borderWidth: 1,
    borderColor: '#ddd',
    width: scale(40),
    height: scale(28),
    textAlign: 'center',
    padding: 0,
    color: '#0a7d3e',
    fontWeight: 'bold',
    fontSize: scale.font(13),
  },
  deleteTherapyButton: {
    padding: scale(8),
    backgroundColor: '#fff0f0',
    borderRadius: scale(20),
    width: scale(36),
    height: scale(36),
    justifyContent: 'center',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: scale(0),
    gap: scale(8),
  },
  flex: {flex: 1},
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: scale(-10),
  },
  input: {
    marginBottom: scale(12),
  },
});
