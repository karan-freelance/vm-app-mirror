import React, { memo, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    Switch,
    Platform,
} from 'react-native';
import { Colors } from '../../../configs';
import scale from '../../../utils/scale';
import ButtonLinear from '@components/Buttons/ButtonLinear';

const PricePlanTable = memo((props) => {
    // const [isYearly, setIsYearly] = useState(false);

    return (
        <View style={styles.container}>
            <View style={styles.switchContainer}>
                <Text style={styles.switchLabel}>Monthly</Text>
                <Switch
                    value={props.isYearly}
                    onValueChange={(value) => props.setIsYearly(value)}
                    thumbColor={props.isYearly ? Colors.LogoColor : Colors.Gray}
                    trackColor={{ false: Colors.Gray, true: Colors.LogoColor2 }}
                />
                <Text style={styles.switchLabel}>Yearly</Text>
            </View>

            <View style={styles.tableContainer}>
                <View style={styles.fixedColumn}>
                    <View style={styles.headerCell}>
                        <Text style={styles.headerText}>Plan Name</Text>
                    </View>
                    {props.plans.map((plan, index) => (
                        <View key={index} style={styles.fixedCell}>
                            <Text style={styles.cellText}>{plan.feature}</Text>
                        </View>
                    ))}
                </View>

                <ScrollView horizontal>
                    <View>
                        <View style={styles.scrollHeaderRow}>
                            {props.columns.map((col, index) => (
                                <View key={index} style={styles.scrollHeaderCell}>
                                    <Text style={styles.headerText}>{col}</Text>
                                </View>
                            ))}
                        </View>

                        <ScrollView>
                            {props.plans.map((plan, rowIndex) => (
                                <View key={rowIndex} style={styles.scrollRow}>
                                    {(props.isYearly && plan.yearly ? plan.yearly : plan.monthly || plan.values).map((value, colIndex) => (
                                        <View key={colIndex} style={styles.scrollCell}>
                                            <Text style={styles.cellText}>{value}</Text>
                                        </View>
                                    ))}
                                </View>
                            ))}
                            <View style={styles.scrollRow}>
                                {props.columnsID.map((col, index) => (
                                    <View key={index} style={styles.scrollCell}>
                                        <ButtonLinear
                                            white
                                            title="Buy Now"
                                            onPress={() => props.onBuyPlan(col)}
                                            style={styles.buyButton}
                                        />
                                    </View>
                                ))}
                            </View>
                        </ScrollView>
                    </View>
                </ScrollView>
            </View>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: scale(10),
        backgroundColor: Colors.White,
    },
    switchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: scale(10),
    },
    switchLabel: {
        fontSize: scale(14),
        color: Colors.Black,
        marginHorizontal: scale(5),
        fontWeight: 'bold',
    },
    tableContainer: {
        flexDirection: 'row',
        flex: 1,
    },
    fixedColumn: {
        width: scale(130),
        backgroundColor: Colors.LogoColor2,
        borderRightWidth: scale(1),
        borderRightColor: '#DDD',
    },
    fixedCell: {
        padding: scale(6),
        height: scale(65),
        borderBottomWidth: scale(1),
        borderBottomColor: '#DDD',
        justifyContent: 'center',
    },
    scrollHeaderRow: {
        flexDirection: 'row',
        backgroundColor: Colors.LogoColor2,
        borderBottomWidth: scale(1),
        borderBottomColor: '#CCC',
    },
    scrollRow: {
        flexDirection: 'row',
    },
    headerCell: {
        height: scale(65),
        padding: scale(6),
        backgroundColor: Colors.LogoColor2,
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomWidth: scale(1),
        borderBottomColor: '#CCC',
    },
    scrollHeaderCell: {
        height: scale(65),
        padding: scale(6),
        width: scale(130),
        justifyContent: 'center',
        alignItems: 'center',
        borderRightWidth: scale(1),
        borderRightColor: '#DDD',
    },
    scrollCell: {
        height: scale(65),
        padding: scale(6),
        width: scale(130),
        borderBottomWidth: scale(1),
        borderBottomColor: '#DDD',
        justifyContent: 'center',
        alignItems: 'center',
        borderRightWidth: scale(1),
        borderRightColor: '#DDD',
    },
    headerText: {
        fontWeight: 'bold',
        fontSize: scale(12),
        textAlign: 'center',
        flexWrap: 'wrap',
    },
    cellText: {
        fontSize: scale(12),
        textAlign: 'center',
        flexWrap: 'wrap',
    },
    buyButton: {
        paddingVertical: scale(Platform.OS === 'ios' ? (0) : (6)),
        paddingHorizontal: scale(Platform.OS === 'ios' ? (0) : (32)),
    },
});

export default PricePlanTable;