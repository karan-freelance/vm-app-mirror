import React, { memo, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import Theme from '@style/Theme';
import LinearColors from '@components/LinearColors';
import { Colors, Constants, Routes } from '@configs';
import OnboardingPage from '@components/OnBoarding/OnBoardingPage';
import DotProgress from '@components/OnBoarding/DotProgress';
import ButtonText from '@components/Buttons/ButtonText';
import Text from '@components/Text';
import { getBottomSpace } from 'react-native-iphone-x-helper';
import { useNavigation } from '@react-navigation/native';
import { ScrollView } from 'react-native-gesture-handler';

const onboardingPages = [
  {
    id: 1,
    image: require('images/OnBoarding/img-1.png'),
    desc: 'Help millions of people everywhere, every time!',
  },
  {
    id: 2,
    image: require('images/OnBoarding/img-2.png'),
    desc: 'Connect with colleagues and enhance reputation!',
  },
  {
    id: 3,
    image: require('images/OnBoarding/img-3.png'),
    desc: 'Private care to patients via video, voice, or text chat!',
  },
  {
    id: 4,
    image: require('images/OnBoarding/img-4.png'),
    desc: 'Manage your income from what you do best!',
  },
];

const OnBoarding = memo(() => {
  const { navigate } = useNavigation();

  const onLogin = useCallback(() => {
    navigate(Routes.Login);
  }, [navigate]);

  const onSignUp = useCallback(() => {
    navigate(Routes.SignUp);
  }, [navigate]);

  const onGetHere = useCallback(() => {}, []);

  return (
    <View style={styles.container}>
      <LinearColors
        style={StyleSheet.absoluteFillObject}
        colors={[Colors.TealBlue, Colors.TurquoiseBlue]}
      >
        <ScrollView
          horizontal
          snapToInterval={Constants.width}
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          bounces={false}
        >
          {onboardingPages.map((i, index) => (
            <OnboardingPage
              {...i}
              key={i.id.toString()}
              isFirstItem={index === 0}
              isLastItem={index === onboardingPages.length - 1}
            />
          ))}
        </ScrollView>
        <DotProgress numberOfDots={onboardingPages.length} />
        <ButtonText
          borderColor={Colors.White}
          title={'Log in'}
          style={styles.loginButton}
          white
          textProps={{ bold: true }}
          onPress={onLogin}
        />
        <ButtonText
          title={'Sign Up'}
          style={styles.signUpButton}
          textProps={{ bold: true }}
          onPress={onSignUp}
          hilight
        />
        <View style={styles.changeApp}>
          <Text white type="H6" color={Colors.White}>
            Are you a patient?{' '}
            <Text
              white
              type="H6"
              color={Colors.White}
              style={{ textDecorationLine: 'underline' }}
              onPress={onGetHere}
            >
              Get here!
            </Text>
          </Text>
        </View>
      </LinearColors>
    </View>
  );
});

export default OnBoarding;

const styles = StyleSheet.create({
  container: {
    ...Theme.container,
  },
  loginButton: {
    width: (Constants.width - 88) / 2,
    height: 50,
    position: 'absolute',
    bottom: (Constants.height / 812) * 77 + getBottomSpace(),
    left: 32,
  },
  signUpButton: {
    width: (Constants.width - 88) / 2,
    height: 50,
    position: 'absolute',
    bottom: (Constants.height / 812) * 77 + getBottomSpace(),
    right: 32,
    backgroundColor: Colors.White,
  },
  changeApp: {
    position: 'absolute',
    bottom: 16 + getBottomSpace(),
    alignSelf: 'center',
  },
});
