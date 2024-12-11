import React, { memo, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  Modal,
  TouchableOpacity,
} from 'react-native';
import Text from '@components/Text';
import HeaderButton from '@components/HeaderButton';
import Theme from '@style/Theme';
import InputApp from '@components/InputApp';
import scale from '@utils/scale';
import { Colors, Routes } from '@configs';
import TextInput from '@components/TextInput';
import ButtonChangeCode from '@components/ButtonChangeCode';
import ModalSlideBottom from '@components/ModalSlideBottom';
import ModalChangePhoneCode from '@components/SignUp/ModalChangePhoneCode';
import useModalAnimation from '@hooks/useModalAnimation';
import { phonesAreaCodes } from '@configs/Data';
import TagItem from '@components/WorkProfile/TagItem';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import { useNavigation } from '@react-navigation/native';
import Layout from '@components/Layout/Layout';
import Content from '@components/Layout/Content';
import Container from '@components/Layout/Container';
import { useTheme } from '@configs/Theme';


const specialities = [
  'Allergy & Immunology',
  'Cardiology',
  'Cardiology',
  'Cardiology',
  'Cardiology',
];
const insurancePlans = [
  'Aetna',
  'AmeriHealth',
  'BlueCross BlueShield',
  'Cigna',
];

const languages = ['English', 'Spanish', 'French'];

const WorkProfile = memo((props) => {
  const { theme } = useTheme();
  const [hospitalName, setHospitalName] = useState(
    'New York Downtown Hospital',
  );
  const { navigate } = useNavigation();
  const [address, setAddress] = useState('');
  const [code, setCode] = useState(phonesAreaCodes[0]);
  const [phoneNumber, setPhoneNumber] = useState('481-766-6767');
  const [yearExperience, setYearExperience] = useState('23');
  const onChangeCode = useCallback((item) => {
    setCode(item);
    close();
  }, []);
  const onGoToOtherInfo = useCallback(() => {
    navigate(Routes.OtherInformation);
  }, [navigate]);

  const { visible, open, close, transY } = useModalAnimation();

  return (
    <Container style={styles.container}>
      <HeaderButton />
      <Content showsVerticalScrollIndicator={false}>
        <Text size={13} lineHeight={16} bold marginTop={32}>
          Step 2 of 3
        </Text>
        <Text size={24} lineHeight={28} bold marginTop={16}>
          Your Work Profile
        </Text>
        <Text size={13} lineHeight={22} marginTop={16}>
          Your information will be share with our Medical Expert team who will
          verify your identity.
        </Text>
        <InputApp
          title={'Specialities'}
          value={'Select'}
          marginTop={scale(40)}
          isShowIconLeft
          iconLeft={
            <Image
              source={require('images/ic_search_normal.png')}
              style={styles.iconSearch}
            />
          }
        />
        <View style={styles.spec}>
          {specialities.map((i, index) => (
            <TagItem title={i} key={index.toString()} />
          ))}
        </View>
        <Text size={15} lineHeight={18} bold marginTop={32}>
          Primary Hospital/Clinic
        </Text>
        <InputApp
          title={'Hospital/Clinic Name'}
          marginTop={24}
          value={hospitalName}
          onChangeText={setHospitalName}
        />
        <InputApp
          title={'Hospital/Clinic Name'}
          marginTop={24}
          value={address}
        />
        <Text size={13} lineHeight={16} semiBold marginTop={24}>
          Office Phone Number
        </Text>

        <View style={styles.phoneView}>
          <ButtonChangeCode codeArea={code} onPress={open} />
          <TextInput
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            style={styles.phoneNumber}
            borderColor={Colors.Isabelline}
          />
        </View>
        <Text size={13} lineHeight={16} semiBold marginTop={24}>
          Accepted Insurance Plans
        </Text>
        <Layout
          style={[styles.insurancePlans, { borderColor: theme.innearColor }]}
        >
          {insurancePlans.map((i, index) => (
            <Text size={15} lineHeight={24} semiBold key={index.toString()}>
              {i}
            </Text>
          ))}
        </Layout>

        <TouchableOpacity style={styles.buttonAdd}>
          <Image
            source={require('images/ic_add_16.png')}
            style={styles.iconRight}
          />
          <Text size={13} lineHeight={16} color={Colors.GrayBlue} bold>
            Add More Hospital/Clinic
          </Text>
        </TouchableOpacity>
        <View style={styles.bottomContent}>
          <InputApp
            title={'Year Experience'}
            value={yearExperience}
            onChangeText={setYearExperience}
          />
          <InputApp
            title={'Language'}
            value={'Select'}
            iconLeft={
              <Image
                source={require('images/ic_search_normal.png')}
                style={styles.iconSearch}
              />
            }
            isShowIconLeft
          />
        </View>
        <View style={styles.specLanguage}>
          {languages.map((i, index) => (
            <TagItem title={i} key={index.toString()} />
          ))}
        </View>
        <ButtonLinear
          title={'Continue'}
          white
          children={
            <Image
              source={require('images/ic_next.png')}
              style={styles.buttonChildren}
            />
          }
          onPress={onGoToOtherInfo}
        />
      </Content>
      <Modal
        visible={visible}
        onRequestClose={close}
        transparent
        animationType={'none'}
      >
        <ModalSlideBottom onClose={close} transY={transY}>
          <ModalChangePhoneCode onChangeCode={onChangeCode} />
        </ModalSlideBottom>
      </Modal>
    </Container>
  );
});

export default WorkProfile;

const styles = StyleSheet.create({
  container: { ...Theme.container },
  phoneView: {
    ...Theme.flexRow,
    marginTop: 4,
  },
  phoneNumber: {
    marginLeft: 8,
    flex: 1,
  },
  iconSearch: {
    ...Theme.icons,
    tintColor: Colors.DodgerBlue,
  },
  spec: {
    marginTop: 8,
    ...Theme.flexRow,
    flexWrap: 'wrap',
    paddingBottom: 32,
    borderBottomColor: Colors.TealBlue,
    borderBottomWidth: 1,
  },
  specLanguage: {
    marginTop: 8,
    ...Theme.flexRow,
    flexWrap: 'wrap',
    paddingBottom: 52,
  },
  insurancePlans: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 4,
  },
  buttonChildren: {
    ...Theme.icons,
    marginLeft: 8,
  },
  buttonAdd: {
    marginTop: 24,
    borderWidth: 1,
    borderColor: Colors.Platinum,
    height: 36,
    ...Theme.center,
    borderRadius: 8,
    ...Theme.flexDirection,
  },
  iconRight: {
    width: 16,
    height: 16,
    marginRight: 8,
  },
  bottomContent: {
    paddingTop: 32,
    borderTopColor: Colors.TealBlue,
    borderTopWidth: 1,
    marginTop: 32,
  },
});
