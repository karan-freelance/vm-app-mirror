import React, {
  memo,
  useState,
  useCallback,
  useEffect,
  Dispatch,
  SetStateAction,
} from 'react';
import {
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Keyboard,
  TouchableWithoutFeedback,
  Platform,
  useWindowDimensions,
} from 'react-native';
import HeaderButton from '@components/HeaderButton';
import Theme from '@style/Theme';
import Text from '@components/Text';
import scale from '@utils/scale';
import {Colors} from '@configs';
import InputApp from '@components/InputApp';
import TextInput from '@components/TextInput';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import ButtonChangeCode from '@components/ButtonChangeCode';
import Container from '@components/Layout/Container';
import {useTheme} from '@configs/Theme';
import {useLoading} from '@context/LoadingContext';
import Routes from '@configs/Routes';
import FloatingInputApp from '@components/FloatingInputApp';

const SignUpUi = memo(
  ({
    email,
    setEmail,
    isValidEmail,
    codeArea,
    phoneNumber,
    setPhoneNumber,
    password,
    setPassword,
    visiblePassword,
    onShowHidePassword,
    onSignUp,
    onTermOfUse,
    onPrivacyPolicy,
    onGoToLogin,
    openModalChange,
    loading,
  }) => {
    const {theme} = useTheme();
    const {width} = useWindowDimensions();
    const isTablet = width >= 768;
    const contentMaxWidth = isTablet ? 500 : '100%';

    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{flex: 1}}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ScrollView
            contentContainerStyle={{flexGrow: 1}}
            keyboardShouldPersistTaps="handled">
            <Container
              style={[
                styles.container,
                isTablet && {
                  alignItems: 'center',
                  paddingHorizontal: scale(24),
                },
              ]}>
              <View
                style={[
                  {width: '100%'},
                  isTablet && {maxWidth: contentMaxWidth},
                ]}>
                {/* <HeaderButton route={Routes.OnBoarding} /> */}
                <Text size={24} lineHeight={28} bold marginTop={scale(40)}>
                  Welcome to Vaidyamanager!
                </Text>
                <Text
                  size={13}
                  lineHeight={22}
                  marginTop={16}
                  color={Colors.DarkJungleGreen}>
                  Join 300+ Ayush doctors today.
                </Text>

                <FloatingInputApp
                  backgroundColor={theme.backgroundItem}
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  placeholder={'Mobile'}
                  marginTop={scale(32)}
                  maxLength={10}
                  keyboardType="number-pad"
                  icon={
                    <Image
                      source={require('images/ic_accept.png')}
                      style={Theme.icons}
                    />
                  }
                />

                <ButtonLinear
                  title={'Sign Up'}
                  onPress={onSignUp}
                  styleButton={styles.buttonLinear}
                  white
                />

                <View style={styles.bottom}>
                  <Text type="H6" color={Colors.GrayBlue}>
                    Already have an account?{' '}
                    <Text
                      type="H6"
                      color={Colors.BlueCrayola}
                      semiBold
                      onPress={onGoToLogin}>
                      Log In
                    </Text>
                  </Text>
                </View>
              </View>
            </Container>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    );
  },
);

export default SignUpUi;

const styles = StyleSheet.create({
  container: {
    ...Theme.container,
  },
  password: {
    marginTop: 24,
  },
  phoneNumber: {
    marginLeft: 8,
    flex: 1,
  },
  emailInput: {
    marginTop: scale(34),
  },
  bottom: {
    ...Theme.flexOne,
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: scale(15),
  },
  flag: {
    width: 32,
    height: 20,
  },
  changePhoneCode: {
    position: 'absolute',
    right: 16,
    alignSelf: 'center',
  },
  phoneView: {
    ...Theme.flexRow,
    marginTop: 4,
  },
  buttonLinear: {
    marginTop: 24,
  },
});
