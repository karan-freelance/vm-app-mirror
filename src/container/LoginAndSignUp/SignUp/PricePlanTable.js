import React, {memo, useState, useEffect} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Switch,
  Platform,
  TouchableOpacity,
} from 'react-native';
import {Colors} from '../../../configs';
import scale from '../../../utils/scale';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const PricePlanTable = memo(props => {
  // State to track which features are checked for each plan
  const [checkedFeatures, setCheckedFeatures] = useState({});
  // State to track the updated prices for each plan
  const [updatedPrices, setUpdatedPrices] = useState({});

  // Recalculate prices when switching between monthly and yearly
  useEffect(() => {
    recalculatePrices();
  }, [props.isYearly, checkedFeatures]);

  // Initialize the base prices from the plans data
  useEffect(() => {
    if (props.plans && props.plans.length > 0) {
      recalculatePrices();
    }
  }, [props.plans]);

  // Function to recalculate all prices based on current checked state
  const recalculatePrices = () => {
    if (!props.plans || props.plans.length === 0) return;

    const priceRow = props.plans.find(plan => plan.feature === 'Price');
    if (!priceRow) return;

    // Get base prices
    const basePrices = {};
    const priceArray = props.isYearly ? priceRow.yearly : priceRow.monthly;

    priceArray.forEach((price, index) => {
      const columnId = props.columnsID[index];
      basePrices[columnId] = price !== '-' ? parseFloat(price) || 0 : 0;
    });

    // Add prices for checked features
    const finalPrices = {...basePrices};

    Object.keys(checkedFeatures).forEach(key => {
      if (!checkedFeatures[key]) return;

      const [featureIndex, columnId] = key.split('-');
      const feature = props.plans[parseInt(featureIndex)];

      if (!feature) return;

      const priceAdjustment = props.isYearly
        ? parseFloat(feature.yearly_price) || 0
        : parseFloat(feature.monthly_price) || 0;

      finalPrices[columnId] = (finalPrices[columnId] || 0) + priceAdjustment;
    });

    setUpdatedPrices(finalPrices);
  };

  // Function to toggle checkbox and update price
  const toggleCheckbox = (featureIndex, columnIndex, columnId) => {
    const featureKey = `${featureIndex}-${columnId}`;

    // Toggle the checked state
    setCheckedFeatures(prev => ({
      ...prev,
      [featureKey]: !prev[featureKey],
    }));

    // Prices will be recalculated by the useEffect
  };

  const getBasePriceByColumnId = columnId => {
    const priceRow = props.plans.find(p => p.feature === 'Price');
    if (!priceRow) return 0;
    const priceArray = props.isYearly ? priceRow.yearly : priceRow.monthly;
    const idx = props.columnsID.indexOf(columnId);
    if (idx === -1) return 0;
    const raw = priceArray[idx];
    return raw !== '-' ? parseFloat(raw) || 0 : 0;
  };

  // Function to handle plan selection with checked features
  const handlePlanSelection = columnId => {
    // Get all checked features for this column
    const selectedFeatures = [];

    Object.keys(checkedFeatures).forEach(key => {
      if (!checkedFeatures[key]) return;

      const [featureIndex, keyColumnId] = key.split('-');

      // Only include features for the selected column
      if (parseInt(keyColumnId) === columnId) {
        const feature = props.plans[parseInt(featureIndex)];
        if (feature) {
          selectedFeatures.push({
            featureId: parseInt(featureIndex),
            featureName: feature.feature,
            price: props.isYearly
              ? feature.yearly_price
              : feature.monthly_price,
          });
        }
      }
    });

    // Get the final price for this plan
    const finalPrice = updatedPrices[columnId] || 0;

    // Call the parent's onBuyPlan with the column ID, checked features, and final price
    props.onBuyPlan(columnId, {
      selectedFeatures,
      finalPrice,
      isYearly: props.isYearly,
    });
  };

  // Function to render cell content based on value
  const renderCellContent = (value, rowIndex, colIndex) => {
    const columnId = props.columnsID[colIndex];

    if (value === 'checkbox') {
      const featureKey = `${rowIndex}-${columnId}`;
      const isChecked = checkedFeatures[featureKey] || false;

      return (
        <TouchableOpacity
          onPress={() => toggleCheckbox(rowIndex, colIndex, columnId)}
          style={styles.checkboxContainer}>
          <Icon
            name={isChecked ? 'checkbox-marked' : 'checkbox-blank-outline'}
            size={20}
            color={isChecked ? Colors.LogoColor : Colors.Gray}
          />
        </TouchableOpacity>
      );
    } else if (value === '✔') {
      return <Text style={styles.BodycellText}>✔</Text>;
    } else if (value === '✖') {
      return <Text style={styles.BodycellText}>✖</Text>;
    } else {
      return <Text style={styles.BodycellText}>{value}</Text>;
    }
  };

  // Render the price row separately
  const renderPriceRow = () => {
    const priceRow = props.plans.find(plan => plan.feature === 'Price');
    if (!priceRow) return null;

    const priceValues = props.isYearly ? priceRow.yearly : priceRow.monthly;

    return (
      <View style={styles.scrollRow}>
        {priceValues.map((value, colIndex) => {
          const columnId = props.columnsID[colIndex];
          const basePrice = value !== '-' ? value : '0';
          const updatedPrice = updatedPrices[columnId];

          // Display the updated price if available, otherwise show base price
          const displayPrice =
            updatedPrice !== undefined
              ? `₹${updatedPrice}`
              : value !== '-'
              ? `₹${basePrice}`
              : '-';

          return (
            <View key={colIndex} style={styles.scrollCell}>
              <Text style={[styles.BodycellText, styles.priceText]}>
                {displayPrice}
              </Text>
            </View>
          );
        })}
      </View>
    );
  };

  const isSubscriptionActive = props.currentPlanId && props.currentPlanId !== 0;

  return (
    <View style={styles.container}>
      {/* <View style={styles.switchContainer}>
        <Text style={styles.switchLabel}>Monthly</Text>
        <Switch
          value={props.isYearly}
          onValueChange={value => props.setIsYearly(value)}
          thumbColor={props.isYearly ? Colors.LogoColor : '#FFFFFF'}
          trackColor={{false: '#D1D5DB', true: Colors.LogoColor2}}
        />
        <Text style={styles.switchLabel}>Yearly</Text>
      </View> */}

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
              {renderPriceRow()}

              {props.plans
                .filter(plan => plan.feature !== 'Price')
                .map((plan, rowIndex) => {
                  // Adjust rowIndex to account for the filtered array
                  const actualRowIndex = props.plans.findIndex(
                    p => p.feature === plan.feature,
                  );

                  return (
                    <View key={actualRowIndex} style={styles.scrollRow}>
                      {plan.values &&
                        plan.values.map((value, colIndex) => (
                          <View key={colIndex} style={styles.scrollCell}>
                            {renderCellContent(value, actualRowIndex, colIndex)}
                          </View>
                        ))}
                    </View>
                  );
                })}

              <View style={styles.scrollRow}>
                {props.columnsID.map((colId, index) => {
                  const isCurrentPlan = props.currentPlanId === colId;
                  const isFreePlan = getBasePriceByColumnId(colId) === 0;

                  let button = null;

                  if (isSubscriptionActive) {
                    if (isCurrentPlan) {
                      // Already active plan → show disabled "Current Plan"
                      button = (
                        <ButtonLinear
                          white
                          title="Active"
                          style={styles.buyButton}
                          disabled
                        />
                      );
                    } else if (isFreePlan) {
                      button = null;
                    } else {
                      button = (
                        <ButtonLinear
                          white
                          title="Select"
                          onPress={() => handlePlanSelection(colId)}
                          style={styles.buyButton}
                        />
                      );
                    }
                  } else {
                    // No active paid subscription → show all buttons
                    button = (
                      <ButtonLinear
                        white
                        title={'Select'}
                        onPress={
                          !isCurrentPlan
                            ? () => handlePlanSelection(colId)
                            : undefined
                        }
                        style={styles.buyButton}
                        disabled={isCurrentPlan}
                      />
                    );
                  }

                  return (
                    <View key={index} style={styles.scrollCell}>
                      {button}
                    </View>
                  );
                })}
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
    padding: scale(0),
    // backgroundColor: Colors.White,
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
    width: scale(100),
    backgroundColor: Colors.LogoColor,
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
    backgroundColor: Colors.LogoColor,
    borderBottomWidth: scale(1),
    borderBottomColor: '#CCC',
  },
  scrollRow: {
    flexDirection: 'row',
  },
  headerCell: {
    height: scale(65),
    padding: scale(6),
    backgroundColor: Colors.LogoColor,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: scale(1),
    borderBottomColor: '#CCC',
    color: Colors.White,
  },
  scrollHeaderCell: {
    height: scale(65),
    padding: scale(6),
    width: scale(100),
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: scale(1),
    borderRightColor: '#DDD',
  },
  scrollCell: {
    height: scale(65),
    padding: scale(0),
    width: scale(100),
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
    color: Colors.White,
  },
  priceText: {
    fontWeight: 'bold',
    fontSize: scale(14),
  },
  cellText: {
    fontSize: scale(12),
    textAlign: 'center',
    flexWrap: 'wrap',
    color: Colors.White,
  },
  BodycellText: {
    fontSize: scale(12),
    textAlign: 'center',
    flexWrap: 'wrap',
    color: Colors.Black,
  },
  buyButton: {
    paddingVertical: scale(Platform.OS === 'ios' ? 0 : 6),
    paddingHorizontal: scale(Platform.OS === 'ios' ? 0 : 20),
  },
  checkboxContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default PricePlanTable;
