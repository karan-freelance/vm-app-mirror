import React, { memo, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import Text from '@components/Text';
import HeaderButton from '@components/HeaderButton';
import Theme from '@style/Theme';
import scale from '@utils/scale';
import { Colors, Routes } from '@configs';
import InputApp from '@components/InputApp';
import GenderItem from '@components/UpdateProfile/BasicInformation/GenderItem';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import { useNavigation } from '@react-navigation/native';
import AvatarProfile from '@components/UpdateProfile/BasicInformation/AvatarProfile';
import Container from '@components/Layout/Container';


const genders = [
  {
    id: 1,
    title: 'Male',
    icon: require('images/ic_male.png'),
  },
  {
    id: 0,
    title: 'Female',
    icon: require('images/ic_female.png'),
  },
];

const BasicInformation = memo((props) => {
  const [firstName, setFirstName] = useState('Martin');
  const [lastName, setLastName] = useState('Wallace');
  const [nationId, setNationId] = useState('0196428357');
  const [homeAddress, setHomeAddress] = useState('934 Miller Turnpike');
  const [birthday, setBirthday] = useState('02/12/1956');
  const [gender, setGender] = useState({ id: null, title: null, icon: null });

  const { navigate } = useNavigation();

  const onGotoWorkProfile = useCallback(() => {
    navigate(Routes.WorkProfile);
  }, [navigate]);
  const onUploadAvatar = useCallback(() => {}, []);

  const onChangeBirthday = useCallback((text) => {}, []);
  const onGoToChangeAddress = useCallback(() => {
    navigate(Routes.SelectAddress, { onChangeAddress: setHomeAddress });
  }, []);

  return (
    <Container style={styles.container}>
      <HeaderButton />
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text size={13} lineHeight={16} bold marginTop={32}>
          Step 1 of 3
        </Text>
        <Text size={24} lineHeight={28} bold marginTop={16}>
          Basic Information
        </Text>
        <Text size={13} lineHeight={22} marginTop={16}>
          Basic Your information will be share with our Medical Expert team who
          will verify your identity.
        </Text>
        <AvatarProfile onPress={onUploadAvatar} />
        <InputApp
          title={'First Name'}
          marginTop={38}
          value={firstName}
          onChangeText={setFirstName}
        />
        <InputApp
          title={'Last Name'}
          marginTop={24}
          value={lastName}
          onChangeText={setLastName}
        />
        <InputApp
          title={'National ID'}
          marginTop={24}
          value={nationId}
          onChangeText={setNationId}
        />
        <Text size={13} lineHeight={16} medium marginTop={24}>
          Gender
        </Text>
        <View style={styles.genders}>
          {genders.map((i, index) => {
            const onPress = () => {
              setGender(i);
            };
            return (
              <GenderItem
                {...i}
                isChoose={i.id == gender.id}
                isLastItem={index === genders.length - 1}
                onPress={onPress}
                key={i.id.toString()}
              />
            );
          })}
        </View>
        <InputApp
          title={'Home Address'}
          marginTop={38}
          value={homeAddress}
          iconLeft={
            <Image
              source={require('images/ic_pin_map.png')}
              style={Theme.icons}
            />
          }
          isShowIconLeft
          editable={false}
          onPress={onGoToChangeAddress}
        />
        <InputApp
          title={'Birthday'}
          marginTop={24}
          value={birthday}
          onChangeText={setBirthday}
          iconLeft={
            <Image
              source={require('images/ic_calendar.png')}
              style={Theme.icons}
            />
          }
          isShowIconLeft
        />
        <ButtonLinear
          white
          title={'Continue'}
          children={
            <Image
              source={require('images/ic_next.png')}
              style={styles.buttonChildren}
            />
          }
          onPress={onGotoWorkProfile}
          style={styles.buttonLinear}
        />
      </ScrollView>
    </Container>
  );
});

export default BasicInformation;

const styles = StyleSheet.create({
  container: {
    ...Theme.container,
  },
  buttonChildren: {
    ...Theme.icons,
    marginLeft: 8,
  },
  inputApp: {
    marginTop: 24,
  },
  firstName: {
    marginTop: scale(38),
  },
  homeAddress: {
    marginTop: 32,
  },
  buttonLinear: {
    marginTop: 52,
  },
  genders: {
    marginTop: 24,
    ...Theme.flexRow,
    ...Theme.center,
  },
});
