import React, { useState, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import Text from '@components/Text';
import InputApp from '@components/InputApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Container from '@components/Layout/Container';
import { Colors } from '@configs';
import HeaderButton from '../../../components/HeaderButton';
import { useNavigation } from '@react-navigation/native';
import { Routes } from '../../../configs';

const SignupBasicDetails = () => {
    const { navigate } = useNavigation();
    const [isOwnerDoctor, setIsOwnerDoctor] = useState(false);
    const [details, setDetails] = useState({
        name: '',
        regNo: '',
        address: '',
        city: '',
        state: '',
        country: '',
        pinCode: '',
        ownerName: '',
        ownerMobile: '',
        ownerEmail: '',
        ownerRegNo: '',
    });

    const handleInputChange = (key, value) => {
        setDetails((prevDetails) => ({
            ...prevDetails,
            [key]: value,
        }));
    };

    const signUpComplete = useCallback(() => {
        navigate(Routes.SignUpSuccessful);
    }, [navigate]);

    return (
        <Container style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                <HeaderButton route={Routes.SignupBasicInformation} />
                <Text type="H5" bold style={styles.sectionTitle}>
                    Clinic / Hospital / College Details
                </Text>
                <InputApp
                    backgroundColor={Colors.White}
                    title="Name"
                    value={details.name}
                    onChangeText={(text) => handleInputChange('name', text)}
                />
                <InputApp
                    backgroundColor={Colors.White}
                    title="Hospital Registration No."
                    value={details.regNo}
                    onChangeText={(text) => handleInputChange('regNo', text)}
                />
                <InputApp
                    backgroundColor={Colors.White}
                    title="Address"
                    value={details.address}
                    onChangeText={(text) => handleInputChange('address', text)}
                />
                <View style={styles.row}>
                    <InputApp
                        backgroundColor={Colors.White}
                        title="Country"
                        value={details.country}
                        onChangeText={(text) => handleInputChange('country', text)}
                        containerStyle={styles.flexInput}
                    />
                    <InputApp
                        backgroundColor={Colors.White}
                        title="State"
                        value={details.state}
                        onChangeText={(text) => handleInputChange('state', text)}
                        containerStyle={styles.flexInput}
                    />
                </View>
                <InputApp
                    backgroundColor={Colors.White}
                    title="City"
                    value={details.city}
                    onChangeText={(text) => handleInputChange('city', text)}
                />
                <InputApp
                    backgroundColor={Colors.White}
                    title="Pin Code"
                    value={details.pinCode}
                    onChangeText={(text) => handleInputChange('pinCode', text)}
                />
                <TouchableOpacity style={styles.uploadButton}>
                    <Text type="H6" color={Colors.White}>
                        Upload Logo
                    </Text>
                </TouchableOpacity>

                <Text type="H5" bold style={styles.sectionTitle}>
                    Owner / Doctor Details
                </Text>
                <TouchableOpacity
                    style={styles.checkboxContainer}
                    onPress={() => setIsOwnerDoctor(!isOwnerDoctor)}
                >
                    <View
                        style={[
                            styles.checkbox,
                            isOwnerDoctor && { backgroundColor: Colors.BlueCrayola },
                        ]}
                    />
                    <Text style={styles.checkboxLabel}>Owner is Doctor</Text>
                </TouchableOpacity>
                <InputApp
                    backgroundColor={Colors.White}
                    title="Owner Name"
                    value={details.ownerName}
                    onChangeText={(text) => handleInputChange('ownerName', text)}
                />
                <InputApp
                    backgroundColor={Colors.White}
                    title="Mobile"
                    value={details.ownerMobile}
                    onChangeText={(text) => handleInputChange('ownerMobile', text)}
                />
                <InputApp
                    backgroundColor={Colors.White}
                    title="Email"
                    value={details.ownerEmail}
                    onChangeText={(text) => handleInputChange('ownerEmail', text)}
                />
                <InputApp
                    backgroundColor={Colors.White}
                    title="Reg. No."
                    value={details.ownerRegNo}
                    onChangeText={(text) => handleInputChange('ownerRegNo', text)}
                />

                <ButtonLinear
                    white
                    title="Submit"
                    onPress={signUpComplete}
                    styleButton={styles.submitButton}
                />
            </ScrollView>
        </Container>
    );
};

export default SignupBasicDetails;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.White,
    },
    scrollContainer: {
        padding: 16,
    },
    sectionTitle: {
        marginTop: 24,
        marginBottom: 16,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    flexInput: {
        flex: 1,
        marginHorizontal: 4,
    },
    uploadButton: {
        backgroundColor: Colors.BlueCrayola,
        borderRadius: 8,
        alignItems: 'center',
        paddingVertical: 12,
        marginTop: 16,
        width: '50%',
        alignSelf: 'center',
    },
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    checkbox: {
        width: 20,
        height: 20,
        borderWidth: 1,
        borderColor: Colors.GrayBlue,
        marginRight: 8,
    },
    checkboxLabel: {
        color: Colors.DarkJungleGreen,
        fontSize: 16,
    },
    submitButton: {
        marginTop: 24,
    },
});
