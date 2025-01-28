import React, { memo, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';
import Text from '@components/Text';
import HeaderButton from '@components/HeaderButton';
import Theme from '@style/Theme';
import scale from '@utils/scale';
import { Routes } from '@configs';
import InputApp from '@components/InputApp';

import ButtonLinear from '@components/Buttons/ButtonLinear';
import { useNavigation } from '@react-navigation/native';
import Container from '@components/Layout/Container';
import CheckBox from '@components/CheckBox';

const PatientStep3 = memo((props) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [homeAddress, setHomeAddress] = useState('');
  const { navigate } = useNavigation();
  const [term, setTerm] = useState(true);

  // Toggle checkbox
  const termCheck = useCallback(() => {
    setTerm(!term);
  }, [term]);

  // Submit function
  const FinalSubmit = useCallback(() => {
    navigate(Routes.MainTab);
  }, [navigate]);

  return (
    <Container style={styles.container}>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text size={13} lineHeight={16} bold marginTop={32}>
          Step 3 of 3
        </Text>
        {/* <Text size={24} lineHeight={28} bold marginTop={16}>
          Primary Doctor Details
        </Text> */}


        <InputApp
          title={'Present illness'}
          marginTop={20}
        />
        <InputApp
          title={'Previously taken treatment'}
          marginTop={24}
        />
        <InputApp
          title={'Reference From'}
          marginTop={24}
        />
        <InputApp
          title={'Consultation Department'}
          marginTop={38}
        />
        <InputApp
          title={'Doctor'}
          marginTop={38}
        />
        <ButtonLinear
          white
          title={'Submit'}
          children={
            <Image
              source={require('images/ic_next.png')}
              style={styles.buttonChildren}
            />
          }
          onPress={FinalSubmit}
          style={styles.buttonLinear}
        />
      </ScrollView>
    </Container>
  );
});

export default PatientStep3;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: scale(24),
  },
  buttonChildren: {
    ...Theme.icons,
    marginLeft: 8,
  },
  buttonLinear: {
    marginTop: 52,
  },
});
