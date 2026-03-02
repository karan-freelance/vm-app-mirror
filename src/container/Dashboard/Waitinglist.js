import React, {memo, useCallback} from 'react';
import {View, StyleSheet, ScrollView, Image} from 'react-native';
import Text from '@components/Text';
import {width} from '@configs/Const';
import Theme from '@style/Theme';
import scale from '@utils/scale';
import {Colors} from '@configs';
import PatientList from '@components/PatientList';
import {useNavigation} from '@react-navigation/native';
import Routes from '@configs/Routes';

const Waitinglist = memo(props => {
  const {navigate} = useNavigation();

  // Action Menu options
  /*const onPressItem = useCallback(
    // item => {
    //   console.log('item', item);      
    // },
    navigate(Routes.prescription);
    [navigate],
  );*/

  const onPressItem = useCallback(() => {
    navigate(Routes.prescription);
  }, [navigate]);

  const actionMenu = item => [
    {
      label: 'Prescription',
      icon: 'stethoscope',
      action: () => onPressItem(item),
    },
    {
      label: 'Delete',
      icon: 'trash',
      action: () => console.log('Delete Clicked', item),
    },
  ];

  const fakeData1 = [
    {
      id: 1,
      user: {
        name: 'Virginia Bailey',
        gender: 'Female',
        age: 24,
        phone: '753-140-5210',
      },
      status: 'OPD/123456',
      type: 'UHID/123456',
      time: {date: 'Today, Jan 5, 2020', timeRange: '09:30 AM - 10:00 AM'},
    },
    {
      id: 2,
      user: {name: 'Dainit', gender: 'Female', age: 24, phone: '753-140-5210'},
      status: 'OPD/123457',
      type: 'UHID/123457',
      time: {date: 'Today, Jan 5, 2020', timeRange: '09:30 AM - 10:00 AM'},
    },
  ];

  return (
    <View style={styles.container}>
      {fakeData1.length !== 0 ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{paddingTop: 40, paddingHorizontal: 24}}>
          <View style={Theme.paddingBottom}>
            <Text
              size={13}
              lineHeight={16}
              semiBold
              marginBottom={23}
              color={Colors.GrayBlue}>
              Waiting Patient [{fakeData1.length}]
            </Text>

            {fakeData1.map(item => (
              <PatientList
                {...item}
                actionMenu={actionMenu(item)}
                key={item.id.toString()}
              />
            ))}
          </View>
        </ScrollView>
      ) : (
        <View style={{height: '70%', ...Theme.center}}>
          <Image
            source={require('images/Consults/img_no_upcoming.png')}
            style={{width: scale(160, true), height: scale(160, true)}}
          />
          <Text size={15} lineHeight={24} marginTop={scale(56, true)}>
            No upcoming consults!
          </Text>
        </View>
      )}
    </View>
  );
});

export default Waitinglist;

const styles = StyleSheet.create({
  container: {
    width: width,
    flex: 1,
  },
});
