import React, { useCallback, useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Text } from 'react-native';
import { Colors } from '@configs';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Container from '../../../components/Layout/Container';
import HeaderButton from '../../../components/HeaderButton';
import { useNavigation } from '@react-navigation/native';
import { Routes } from '@configs';

const SoftwarePricingScreen = () => {
    const [selectedSoftwareType, setSelectedSoftwareType] = useState(null);
    const { navigate } = useNavigation();
    const onBuyPlan = useCallback(() => {
        navigate(Routes.SignUpSuccessful);
    }, [navigate]);
    const softwareTypes = [
        'Ayurvedic OPD Clinic',
        'Homeopathy OPD Clinic',
        'Naturopathy Clinic',
        'ePharma',
        'IPD Hospital',
        'Therapy Centers & Spa',
        'Multi Branch OPD/IPD Centers',
        'College & Institution',
        'Wellness/Naturopathy Resort',
    ];

    const plans = [
        {
            title: 'Free',
            features: ['✔ Patient Management', '✔ 5 Patient Day', '✖ Inventory', '✖ Reports', '✔ 24/7 Support'],
            price: 'Free',
            color: Colors.Black,
        },
        {
            title: 'Startup',
            features: ['✔ Patient Management', '✔ 15 Patient Day', '✖ Inventory', '✖ Reports', '✔ 24/7 Support'],
            price: 'Rs. 999',
            color: Colors.Black,
        },
        {
            title: 'Personal',
            features: ['✔ Patient Management', '✔ 50 Patient Day', '✔ Inventory', '✖ Reports', '✔ 24/7 Support'],
            price: 'Rs. 5000',
            color: Colors.Black,
        },
        {
            title: 'Premium',
            features: ['✔ Patient Management', '✔ Unlimited Patient', '✔ Inventory', '✔ Reports', '✔ 24/7 Support'],
            price: 'Rs. 8000',
            color: Colors.Purple,
        },
        {
            title: 'Enterprise',
            features: ['✔ Patient Management', '✔ Unlimited Patient', '✔ Inventory', '✔ Reports', '✔ 24/7 Support'],
            price: 'Custom',
            color: Colors.Orange,
        },
    ];

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <HeaderButton />
            {/* Software Type Section */}
            <Text style={styles.sectionTitle}>Select Software Type</Text>
            <View style={styles.grid}>
                {softwareTypes.map((type, index) => (
                    <TouchableOpacity
                        key={index}
                        style={[
                            styles.radioBox,
                            selectedSoftwareType === type && styles.selectedBox,
                        ]}
                        onPress={() => setSelectedSoftwareType(type)}
                    >
                        <Text
                            style={[
                                styles.radioBoxText,
                                selectedSoftwareType === type && styles.selectedText,
                            ]}
                        >
                            {type}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Pricing Plans Section */}
            <Text style={styles.sectionTitle}>Our Subscription Plans</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.horizontalGrid}>
                    {plans.map((plan, index) => (
                        <View key={index} style={[styles.planCard, { borderColor: Colors.Black }]}>
                            <Text style={[styles.planTitle, { color: Colors.Black }]}>{plan.title}</Text>
                            <View style={styles.divider} />
                            {plan.features.map((feature, featureIndex) => (
                                <Text
                                    key={featureIndex}
                                    style={[
                                        styles.featureText,
                                        { color: feature.includes('✔') ? Colors.DarkJungleGreen : Colors.Tomato },
                                    ]}
                                >
                                    {feature}
                                </Text>
                            ))}
                            <View style={styles.priceContainer}>
                                <Text style={styles.priceText}>{plan.price}</Text>
                                <Text style={styles.perMonthText}>per month</Text>
                            </View>
                            <ButtonLinear
                                title="Buy Now"
                                onPress={() => onBuyPlan(plan.title)}
                                styleButton={[styles.buyButton]}
                                titleColor={Colors.White}
                            />
                        </View>
                    ))}
                </View>
            </ScrollView>
        </ScrollView>
    );
};

export default SoftwarePricingScreen;

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 16,
        backgroundColor: Colors.Isabelline,
    },
    sectionTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 20,
        color: Colors.DarkJungleGreen,
        marginBottom: 10,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginTop: 16,
    },
    radioBox: {
        width: '28%',
        height: 100,
        marginBottom: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.GrayBlue,
        borderRadius: 12,
        backgroundColor: Colors.Isabelline,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    selectedBox: {
        backgroundColor: Colors.LogoColor,
        borderColor: Colors.LogoColor,
    },
    radioBoxText: {
        fontSize: 11,
        padding: 10,
        textAlign: 'center',
        color: Colors.DarkJungleGreen,
        fontWeight: 'bold',
    },
    selectedText: {
        color: Colors.White,
    },
    horizontalGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 8,
    },
    planCard: {
        width: 200,
        marginHorizontal: 8,
        marginBottom: 16,
        padding: 16,
        borderWidth: 2,
        borderRadius: 12,
        backgroundColor: Colors.White,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    planTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    divider: {
        height: 1,
        backgroundColor: Colors.GrayBlue,
        marginVertical: 8,
    },
    featureText: {
        fontSize: 14,
        marginVertical: 4,
        textAlign: 'center',
    },
    priceContainer: {
        marginTop: 12,
        marginBottom: 8,
        alignItems: 'center',
    },
    priceText: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    perMonthText: {
        fontSize: 14,
        color: Colors.GrayBlue,
    },
    buyButton: {
        marginTop: 10,
        borderRadius: 8,
        // paddingVertical: 10,
    },
});
