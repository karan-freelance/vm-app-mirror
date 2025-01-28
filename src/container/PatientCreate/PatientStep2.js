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
import { Routes } from '@configs';
import InputApp from '@components/InputApp';

import ButtonLinear from '@components/Buttons/ButtonLinear';
import { useNavigation } from '@react-navigation/native';
import Uploaditem from '@components/UpdateProfile/BasicInformation/Uploaditem';
import Container from '@components/Layout/Container';
import CheckBox from '@components/CheckBox';

const PatientStep2 = memo((props) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [homeAddress, setHomeAddress] = useState('');
  const { navigate } = useNavigation();
  const [term, setTerm] = useState(true);
  const termCheck = useCallback(() => {
    setTerm(!term);
  }, [term]);
  const OnNextStep = useCallback(() => {
    navigate(Routes.PatientStep3);
  }, [navigate]);
  const onUploadAvatar = useCallback(() => { }, []);

  return (
    <Container style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text size={13} lineHeight={16} bold marginTop={32}>
          Step 2 of 3
        </Text>
        <Text size={24} lineHeight={28} bold marginTop={16}>
          General Examination
        </Text>
        <View style={styles.inputApp}>
          <InputApp
            title={'Height'}
            styleView={styles.TwoInputR}
          />
          <InputApp
            title={'Weight'}
            styleView={styles.TwoInputR}
          />
          <InputApp
            title={'BMI'}
            styleView={styles.TwoInputR}
          />
        </View>
        <View style={styles.inputApp}>
          <InputApp
            title={'Temperature'}
            styleView={styles.TwoInputR}
          />
          <InputApp
            title={'SPO2'}
            styleView={styles.TwoInputR}
          />
        </View>
        <View style={styles.inputApp}>
          <InputApp
            title={'Blood Pressure'}
            styleView={styles.TwoInputR}
          />
          <InputApp
            title={'Pulse Rate'}
            styleView={styles.TwoInputR}
          />
        </View>
        <ButtonLinear
          white
          title={'Continue'}
          children={
            <Image
              source={require('images/ic_next.png')}
              style={styles.buttonChildren}
            />
          }
          onPress={OnNextStep}
          style={styles.buttonLinear}
        />
      </ScrollView>
    </Container>
  );
});

export default PatientStep2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: scale(24),
  },
  accountType: {
    ...Theme.flexRow,
    marginBottom: 24,
    paddingTop: 16,
  },
  checkBox: {
    marginRight: 64,
    marginLeft: 8,
  },
  buttonChildren: {
    ...Theme.icons,
    marginLeft: 8,
  },
  inputApp: {
    marginTop: scale(24),
    ...Theme.flexDirection,
  },
  TwoInputR: {
    ...Theme.flexOne,
    marginRight: scale(8),
  },
  TwoInputL: {
    ...Theme.flexOne,
    marginLeft: scale(8),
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
