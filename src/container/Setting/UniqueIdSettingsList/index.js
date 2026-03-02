import React, {useEffect, useState} from 'react';
import {FlatList, StyleSheet, TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Container from '@components/Layout/Container';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import Routes from '@configs/Routes';
import Text from '@components/Text';
import {useLoading} from '@context/LoadingContext';
import {getUniqueIdSettings} from '@services/settings';
import useCustomBack from '@hooks/useCustomBack';

const idTypes = [
  {key: 'uhid', label: 'UHID - Patient', prefix: 'UHID'},
  {key: 'case', label: 'Case ID', prefix: 'CASE'},
  {key: 'ipd', label: 'IPD - Patient', prefix: 'IP'},
  {key: 'invoice', label: 'Invoice', prefix: 'INV'},
  {key: 'receipt', label: 'Payment/Refund Receipt', prefix: 'RECIPT'},
  {key: 'po', label: 'PO', prefix: 'PO'},
  {key: 'medicine', label: 'Medicine Bills', prefix: 'BILL'},
  {key: 'estimate', label: 'Estimate / Quotation', prefix: 'QUOTE'},
];

const UniqueIdSettingsList = () => {
  const {navigate} = useNavigation();
  const {setLoading, loading} = useLoading();
  useCustomBack(Routes.setting.main);
  const [uniqueidTypeList, setuniqueidTypeList] = useState([]);
  const fetchUniqIdsSetting = async () => {
    setLoading(true);
    try {
      const response = await getUniqueIdSettings();
      if (response.status === 200 && response.data.data) {
        setuniqueidTypeList(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching setting:', error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchUniqIdsSetting();
  }, []);
  return (
    <Container style={styles.container}>
      {/* <Text style={styles.heading}>Unique ID Settings</Text> */}
      <FlatList
        data={uniqueidTypeList}
        keyExtractor={item => item.key}
        contentContainerStyle={{paddingBottom: scale(24)}}
        renderItem={({item}) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              navigate(Routes.setting.editUniqueIdSettings, {item})
            }>
            <View style={styles.row}>
              <View style={styles.infoBox}>
                <Text size={16} style={styles.title}>
                  {item.label}
                </Text>
                <Text style={styles.subText}>Tap to edit settings</Text>
              </View>
              <View style={styles.prefixBox}>
                <Text size={13} style={styles.prefixText}>
                  {item.prefix}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </Container>
  );
};

export default UniqueIdSettingsList;

const styles = StyleSheet.create({
  container: {
    padding: scale(16),
  },
  heading: {
    fontSize: scale.font(20),
    fontWeight: '700',
    marginBottom: scale(16),
    color: '#333',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: scale(10),
    padding: scale(16),
    marginBottom: scale(12),
    elevation: 2, // for Android
    shadowColor: '#000', // for iOS
    shadowOffset: {width: 0, height: scale(2)},
    shadowOpacity: 0.1,
    shadowRadius: scale(4),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoBox: {
    flex: 1,
    paddingRight: scale(12),
  },
  title: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: '#222',
  },
  subText: {
    fontSize: scale.font(13),
    color: '#777',
    marginTop: scale(2),
  },
  prefixBox: {
    backgroundColor: Colors.LogoColor,
    borderRadius: scale(6),
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
  },
  prefixText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
