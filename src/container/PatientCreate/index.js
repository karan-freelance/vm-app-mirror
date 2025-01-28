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
import Uploaditem from '@components/UpdateProfile/BasicInformation/Uploaditem';
import Container from '@components/Layout/Container';
import { getBottomSpace, getStatusBarHeight } from 'react-native-iphone-x-helper';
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
const PatientCreate = memo((props) => {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [hnr, sethnr] = useState('');
    const [state, setState] = useState('');
    const [country, setcountry] = useState('');
    const [city, setCity] = useState('');
    const [pincode, setPincode] = useState('');
    const [homeAddress, setHomeAddress] = useState('');
    const [birthday, setBirthday] = useState('');
    const { navigate } = useNavigation();
    const [gender, setGender] = useState({ id: 1, title: 'Male', icon: require('images/ic_male.png') });
    const onStepNext = useCallback(() => {
        navigate(Routes.PatientStep2);
    }, [navigate]);
    const onUploadAvatar = useCallback(() => { }, []);

    const onChangeBirthday = useCallback((text) => { }, []);
    const onGoToChangeAddress = useCallback(() => {
        navigate(Routes.SelectAddress, { onChangeAddress: setHomeAddress });
    }, []);

    return (
        <Container style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <Text size={13} lineHeight={16} bold marginTop={32}>
                    Step 1 of 3
                </Text>
                <Text size={24} lineHeight={28} bold marginTop={16}>
                    Basic Information
                </Text>
                <View style={styles.inputApp}>
                    <InputApp
                        title={'Titles'}
                        value={hnr}
                        styleView={styles.hnrInput}
                        onChangeText={sethnr}
                    />
                    <InputApp
                        title={'Name'}
                        value={firstName}
                        styleView={Theme.flexOne}
                        onChangeText={setFirstName}
                    />
                </View>
                <View style={styles.inputApp}>
                    <InputApp
                        title={'Birthday'}
                        value={birthday}
                        styleView={Theme.flexOne}
                        onChangeText={setBirthday}
                        iconLeft={
                            <Image
                                source={require('images/ic_calendar.png')}
                                style={Theme.icons}
                            />
                        }
                        isShowIconLeft
                    />
                    <InputApp
                        title={'Age'}
                        styleView={styles.TwoInputL}
                    />
                </View>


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
                    title={'Address'}
                    marginTop={38}
                    value={homeAddress}
                    iconLeft={
                        <Image
                            source={require('images/ic_pin_map.png')}
                            style={Theme.icons}
                        />
                    }
                    isShowIconLeft
                />
                <View style={styles.inputApp}>
                    <InputApp
                        title={'City'}
                        onChangeText={setCity}
                        value={city}
                        styleView={styles.licenseNumber}
                    />
                    <InputApp
                        title={'State'}
                        onChangeText={setState}
                        value={state}
                        styleView={styles.licenseNumber}
                    />
                    <InputApp
                        title={'Country'}
                        onChangeText={setcountry}
                        value={country}
                        styleView={styles.licenseNumber}
                    />
                </View>
                <InputApp
                    title={'Pincode'}
                    marginTop={24}
                    value={pincode}
                    onChangeText={setPincode}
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
                    onPress={onStepNext}
                    style={styles.buttonLinear}
                />
            </ScrollView>
        </Container>
    );
});

export default PatientCreate;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: scale(24),
    },
    inputApp: {
        marginTop: scale(24),
        ...Theme.flexDirection,
    },
    hnrInput: {
        width: 100,
        marginRight: scale(8),
    },
    TwoInputR: {
        width: 100,
        marginRight: scale(8),
    },
    TwoInputL: {
        width: 100,
        marginLeft: scale(8),
    },
    licenseNumber: {
        ...Theme.flexOne,
        marginRight: scale(8),
    },
    buttonChildren: {
        ...Theme.icons,
        marginLeft: scale(8),
    },
    firstName: {
        marginTop: scale(38),
    },
    homeAddress: {
        marginTop: scale(32),
    },
    buttonLinear: {
        marginTop: scale(52),
    },
    genders: {
        marginTop: scale(24),
        ...Theme.flexRow,
        ...Theme.center,
    },
});
