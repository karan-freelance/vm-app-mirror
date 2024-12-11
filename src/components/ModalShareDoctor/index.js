import React, { memo, useCallback, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ImageSourcePropType,
} from 'react-native';
import Text from '@components/Text';
import { Colors } from '@configs';
import ButtonIconHeader from '@components/ButtonIconHeader';
import Theme from '@style/Theme';
import { getStatusBarHeight } from 'react-native-iphone-x-helper';
import SearchBox from '@components/Home/SearchBox';
import DoctorItem from './DoctorItem';
import Container from '@components/Layout/Container';
import Layout from '@components/Layout/Layout';


const fakeData = [
  {
    id: 0,
    name: 'Margaret Wells',
    faculty: 'Allergy & Immunology',
    isInNetwork: true,
    img: require('images/avatar/doctor-1.png'),
  },
  {
    id: 1,
    name: 'Eugenia Butler',
    faculty: 'Diagnostic radiology',
    isInNetwork: true,
    img: require('images/avatar/doctor-7.png'),
  },
  {
    id: 2,
    name: 'Peter Coleman',
    faculty: 'Psychiatry',
    isInNetwork: true,
    img: require('images/avatar/doctor-6.png'),
  },
  {
    id: 3,
    name: 'Chris White',
    faculty: 'Diagnostic radiology',
    isInNetwork: false,
    img: require('images/avatar/doctor-5.png'),
  },
  {
    id: 4,
    name: 'Sadie Weber',
    faculty: 'Medical genetics',
    isInNetwork: false,
    img: require('images/avatar/doctor-4.png'),
  },
  {
    id: 5,
    name: 'Lily Foster',
    faculty: 'Anesthesiology',
    isInNetwork: false,
    img: require('images/avatar/doctor-3.png'),
  },
  {
    id: 6,
    name: 'Lily Foster',
    faculty: 'Anesthesiology',
    isInNetwork: false,
    img: require('images/avatar/doctor-2.png'),
  },
  {
    id: 7,
    name: 'Lily Foster',
    faculty: 'Anesthesiology',
    isInNetwork: false,
    img: require('images/avatar/doctor-2.png'),
  },
  {
    id: 8,
    name: 'Lily Foster',
    faculty: 'Anesthesiology',
    isInNetwork: false,
    img: require('images/avatar/doctor-2.png'),
  },
];

const ModalShareDoctor = memo((props) => {
  const [searchDoctor, setSearchDoctor] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState({});

  const onShare = useCallback(() => {}, []);
  const onClose = useCallback(() => {
    props.onClose();
  }, []);

  return (
    <Container style={styles.container}>
      <Layout style={styles.header}>
        <ButtonIconHeader
          icon={require('images/ic_close.png')}
          onPress={onClose}
        />
        <Text size={17} lineHeight={20} bold>
          Share Doctor
        </Text>
        <TouchableOpacity onPress={onShare}>
          <Text size={15} color={Colors.DodgerBlue} bold>
            Share
          </Text>
        </TouchableOpacity>
      </Layout>
      <SearchBox
        placeholder="Enter name, speciality..."
        value={searchDoctor}
        onChangeText={setSearchDoctor}
        onSubmitEditing={() => {}}
        borderColor={Colors.Isabelline}
        shadow={false}
        style={{
          backgroundColor: Colors.Isabelline,
          margin: 24,
          marginTop: 24,
          marginBottom: 4,
        }}
      />
      <ScrollView contentContainerStyle={{ paddingVertical: 24 }}>
        <Text
          size={17}
          lineHeight={20}
          bold
          marginLeft={24}
          marginTop={36}
          marginBottom={12}
        >
          My Network
        </Text>
        {fakeData.map((item) => {
          const onPress = () => {
            setSelectedDoctor((prev) => {
              return item;
            });
          };
          const isCheck = item.id === selectedDoctor.id;
          return (
            item.isInNetwork && (
              <DoctorItem
                key={item.id}
                {...item}
                onPress={onPress}
                isCheck={isCheck}
              />
            )
          );
        })}
        <Text
          size={17}
          lineHeight={20}
          bold
          marginLeft={24}
          marginTop={36}
          marginBottom={12}
        >
          Maybe you know
        </Text>
        {fakeData.map((item) => {
          const onPress = () => {
            setSelectedDoctor((prev) => {
              return item;
            });
          };
          const isCheck = item.id === selectedDoctor.id;
          return (
            !item.isInNetwork && (
              <DoctorItem
                key={item.id}
                {...item}
                onPress={onPress}
                isCheck={isCheck}
              />
            )
          );
        })}
      </ScrollView>
    </Container>
  );
});

export default ModalShareDoctor;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    ...Theme.flexRowSpace,
    paddingTop: getStatusBarHeight(),
    height: 108,
    paddingHorizontal: 24,
  },
});
