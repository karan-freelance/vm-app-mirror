import React, { memo } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
} from 'react-native';
import { Colors } from '../../../configs';
import scale from '../../../utils/scale';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Theme from '../../../style/Theme';

const PricePlanTable = memo((props) => {
    return (
        <View style={styles.container}>
            {/* Fixed Feature Column */}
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

            {/* Scrollable Columns */}
            <ScrollView horizontal>
                <View>
                    {/* Header Row */}
                    <View style={styles.scrollHeaderRow}>
                        {props.columns.map((col, index) => (
                            <View key={index} style={styles.scrollHeaderCell}>
                                <Text style={styles.headerText}>{col}</Text>
                            </View>
                        ))}
                    </View>

                    {/* Rows */}
                    <ScrollView>
                        {props.plans.map((plan, rowIndex) => (
                            <View key={rowIndex} style={styles.scrollRow}>
                                {plan.values.map((value, colIndex) => (
                                    <View key={colIndex} style={styles.scrollCell}>
                                        <Text style={styles.cellText}>{value}</Text>
                                    </View>
                                ))}
                            </View>
                        ))}
                        <View style={styles.scrollRow}>
                            {props.columns.map((col, index) => (
                                <View key={index} style={styles.scrollCell}>
                                    <ButtonLinear
                                        white
                                        title={'Buy Now'}
                                        onPress={props.onBuyPlan}
                                        style={styles.buyButton}
                                    />
                                </View>
                            ))}
                        </View>
                    </ScrollView>
                </View>
            </ScrollView>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        flex: 1,
    },
    buttonChildren: {
        ...Theme.icons,
    },
    fixedColumn: {
        width: scale(130), // Fixed width for the Feature column
        backgroundColor: Colors.LogoColor2,
        borderRightWidth: scale(1),
        borderRightColor: '#DDD',
    },
    fixedCell: {
        padding: scale(6),
        height: scale(65), // Allow cell to expand vertically for long text
        minHeight: scale(50), // Maintain minimum height
        maxHeight: scale(70),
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
        height: scale(65), // Allow height to adjust dynamically
        maxHeight: scale(70),
        minHeight: scale(50), // Maintain minimum height
        padding: scale(6),
        backgroundColor: Colors.LogoColor2,
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomWidth: scale(1),
        borderBottomColor: '#CCC',
    },
    scrollHeaderCell: {
        height: scale(65), // Allow height to adjust dynamically
        maxHeight: scale(70),
        minHeight: scale(50), // Maintain minimum height
        padding: scale(6),
        width: scale(130), // Set consistent width for each column
        justifyContent: 'center',
        alignItems: 'center',
        borderRightWidth: scale(1),
        borderRightColor: '#DDD',
    },
    scrollCell: {
        height: scale(65), // Allow height to adjust dynamically
        maxHeight: scale(70),
        minHeight: scale(50), // Maintain minimum height
        padding: scale(6),
        width: scale(130), // Consistent width for rows
        borderBottomWidth: scale(1),
        borderBottomColor: '#DDD',
        justifyContent: 'center',
        alignItems: 'center',
        borderRightWidth: scale(1),
        borderRightColor: '#DDD',
    },
    headerText: {
        fontWeight: 'bold',
        fontSize: scale(12), // Adjust font size for responsiveness
        textAlign: 'center',
        flexWrap: 'wrap', // Allow text to wrap
    },
    cellText: {
        fontSize: scale(12), // Adjust font size for responsiveness
        textAlign: 'center',
        flexWrap: 'wrap', // Allow text to wrap
    },
    buyButton: {
        paddingVertical: scale(6),
        paddingHorizontal: scale(10),
    },
});




export default PricePlanTable;
