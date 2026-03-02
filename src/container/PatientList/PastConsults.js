import React, {memo, useCallback} from 'react';
import {View, StyleSheet, ScrollView, Image} from 'react-native';
import Text from '@components/Text';
import {width, ConsultsType, ConsultsStatus} from '@configs/Const';
import Theme from '@style/Theme';
import scale from '@utils/scale';
import {Colors} from '@configs';
import OldPatient from '@components/PastConsultsItem/OldPatient';
import InputApp from '@components/InputApp';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

export const fakeData = [
  {
    id: 0,
    user: {
      name: 'Virginia Bailey',
      gender: 'Female',
      age: 24,
      phone: '753-140-5210',
      // img: require('images/avatar/avatar-5.png'),
    },
    status: 'OPD/123456',
    time: {
      date: 'Today, Jan 5, 2020',
      timeRange: '09:30 AM - 10:00 AM',
    },
    type: 'UHID/123456',
    details: {
      askFor: 'For her daughter, 3 years old',
      question:
        'I think my child has been exposed to chickenpox, what should I do? How long does it take to show signs of chickenpoxafter being exposed?',
      image: {
        uri: require('images/Consults/img-4.png'),
        title: 'Redness on the back of the neck',
        uploadTime: 'Uploaded Jan, 03 2020',
      },
    },
    additionalInformation: {
      diagnosedConditions: {
        value: 'Chickenpox',
        time: '(Jan 5, 2020)',
      },
      medications: null,
      allergies: null,
    },
  },
  {
    id: 1,
    user: {
      // img: require('images/avatar/avatar-8.png'),
      name: 'Carolyn Goodwin',
      gender: 'Female',
      age: 24,
      phone: '753-140-5210',
    },
    status: ConsultsStatus.completed,
    type: ConsultsType.Message,
    time: {
      date: 'Today, Jan 5, 2020',
      receivedTime: 'Answered at 7:21 AM',
    },
    details: {
      askFor: 'Ask for her daughter, 4 years old',
      question:
        'I think my child has been exposed to chickenpox, what should I do? How long does it take to show signs of chickenpoxafter being exposed?',
      image: {
        uri: require('images/Consults/img-4.png'),
        title: 'Redness dot on back',
        uploadTime: 'Uploaded Jan, 03 2020',
      },
    },
    additionalInformation: {
      diagnosedConditions: {
        value: 'Chickenpox',
        time: '(Jan 5, 2020)',
      },
      medications: null,
      allergies: null,
    },
  },
  {
    id: 2,
    user: {
      name: 'John Ray',
      gender: 'Male',
      age: 30,
      phone: '968-926-0227',
      // img: require('images/avatar/avatar-7.png'),
    },
    status: ConsultsStatus.patientCanceled,
    type: ConsultsType.VoiceCall,
    time: {
      date: 'Today, Jan 5, 2020',
      timeRange: '05:30 AM - 06:00 AM',
    },
    details: {
      askFor: 'For his daughter, 4 years old',
      question:
        'Late falling of milk teeth on a child, resulting in two rows of milk and permanent teeth at the same time, what could help?',
      image: {
        uri: require('images/Consults/img.png'),
        title: 'Redness on the back of the neck',
        uploadTime: 'Uploaded Jan, 03 2020',
      },
    },
    additionalInformation: {
      diagnosedConditions: {
        value: 'Chickenpox',
        time: '(Jan 5, 2020)',
      },
      medications: null,
      allergies: null,
    },
  },
  {
    id: 3,
    user: {
      name: 'Frank Muller',
      gender: 'Male',
      age: 28,
      phone: '542-430-3167',
      // img: require('images/avatar/avatar-6.png'),
    },
    status: ConsultsStatus.completed,
    type: ConsultsType.LiveChat,
    time: {
      date: 'Today, Jan 5, 2020',
      timeRange: '08:00 PM - 08:30 PM',
    },
    details: {
      askFor: 'For her daughter, 3 years old',
      question:
        'I think my child has been exposed to chickenpox, what should I do? How long does it take to show signs of chickenpoxafter being exposed?',
      image: null,
    },
    additionalInformation: {
      diagnosedConditions: {
        value: 'Chickenpox',
        time: '(Jan 5, 2020)',
      },
      medications: null,
      allergies: null,
    },
  },
];

const PastConsults = memo(props => {
  return (
    <View style={styles.container}>
      {fakeData.length !== 0 ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: 20,
            paddingHorizontal: 24,
          }}>
          <View style={Theme.paddingBottom}>
            <InputApp
              title={'Search Patient'}
              styleView={Theme.flexOne}
              icon={
                <FontAwesome
                  name="search"
                  size={scale.font(24)}
                  color={Colors.GrayBlue}
                />
              }
              isShowIcon
            />
            {fakeData.map(item => (
              <OldPatient {...item} key={item.id.toString()} />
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

export default PastConsults;

const styles = StyleSheet.create({
  container: {
    width: width,
    flex: 1,
  },
});
