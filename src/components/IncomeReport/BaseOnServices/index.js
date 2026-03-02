import React, {memo, useState} from 'react';
import {View, StyleSheet, ScrollView, TouchableOpacity} from 'react-native';
import Text from '../../Text';
import {height, width} from '../../../configs/Const';
import {Colors} from '../../../configs';
import HighchartsReactNative from '@lib/highcharts-react-native';
import Theme from '../../../style/Theme';
import {formatNumber} from '../../../utils/formatNumber';
import Layout from '../../Layout/Layout';
import Line from '../../Layout/Line';
import scale from '@utils/scale';

export const CHART_DATA = [
  {
    name: 'Balance',
    y: 45.2,
    color: Colors.Malachite,
    sliced: true,
    selected: true,
  },
  {name: 'SMS', y: 32.7, color: Colors.RedNeonFuchsia},
  {name: 'WhatsApp', y: 22.1, color: Colors.TealBlue},
];

export const CHART_FEATURE = [
  {name: 'Balance', color: Colors.Malachite},
  {name: 'SMS', color: Colors.RedNeonFuchsia},
  {name: 'WhatsApp', color: Colors.TealBlue},
];

const TIME_FILTERS = [
  {id: 'today', label: 'This Day'},
  {id: 'week', label: 'This Week'},
  {id: 'month', label: 'This Month'},
  {id: 'lastMonth', label: 'Last Month'},
  {id: 'allTime', label: 'All Time'},
];

export default memo(() => {
  const [selectedFilter, setSelectedFilter] = useState('month');

  const optionsChartPie = {
    chart: {
      plotBackgroundColor: null,
      plotBorderWidth: null,
      plotShadow: false,
      type: 'pie',
    },
    title: {
      text: '',
      align: 'center',
      verticalAlign: 'middle',
      y: 20,
    },
    credits: {
      enabled: false,
    },
    plotOptions: {
      pie: {
        allowPointSelect: true,
        cursor: 'pointer',
        dataLabels: {
          enabled: false, // Disabled to match the sketch
        },
      },
    },
    series: [
      {
        name: ' ',
        colorByPoint: true,
        minPointSize: 10,
        innerSize: '60%',
        zMin: 0,
        data: CHART_DATA,
      },
    ],
  };

  const renderTimeFilter = filter => {
    const isSelected = selectedFilter === filter.id;
    return (
      <TouchableOpacity
        key={filter.id}
        style={[styles.filterButton, isSelected && styles.selectedFilterButton]}
        onPress={() => setSelectedFilter(filter.id)}>
        <Text
          size={11}
          style={isSelected ? styles.whiteText : styles.blackText}
          bold={isSelected}>
          {filter.label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainerStyle}>
        <Layout style={styles.box}>
          {/* Title */}
          {/* <View style={styles.titleView}>
            <Text size={18} bold>
              Wallet Usage
            </Text>
          </View> */}

          {/* Time Filter Buttons */}
          <View style={styles.filterContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterScrollContent}>
              {TIME_FILTERS.map(renderTimeFilter)}
            </ScrollView>
          </View>

          {/* Chart */}
          <View style={styles.chart}>
            <HighchartsReactNative
              styles={styles.chartView}
              options={optionsChartPie}
            />
          </View>

          {/* Chart Legend */}
          <View style={styles.featureView}>
            {CHART_FEATURE.map((item, index) => {
              const {name, color} = item;
              return (
                <View style={Theme.center} key={index}>
                  <View
                    style={[
                      styles.icon,
                      {backgroundColor: color ? color : Colors.DodgerBlue},
                    ]}
                  />
                  <Text size={11} marginTop={scale(8)}>
                    {name}
                  </Text>
                </View>
              );
            })}
          </View>

          <Line />

          {/* Wallet Data Items */}
          <View style={styles.walletDataContainer}>
            <View style={styles.item}>
              <Text size={15}>Previous Balance:</Text>
              <Text size={17}>{formatNumber(5240)}</Text>
            </View>
            <View style={styles.item}>
              <Text size={15}>Recharge:</Text>
              <Text size={17}>{formatNumber(1000)}</Text>
            </View>
            <View style={styles.item}>
              <Text size={15}>SMS Usage:</Text>
              <Text size={17}>{formatNumber(320)}</Text>
            </View>
            <View style={styles.item}>
              <Text size={15}>WhatsApp:</Text>
              <Text size={17}>{formatNumber(180)}</Text>
            </View>
            <View style={styles.item}>
              <Text size={15} bold>
                Balance:
              </Text>
              <Text size={17} bold color={Colors.Malachite}>
                {formatNumber(5740)}
              </Text>
            </View>
          </View>
        </Layout>
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: width,
  },
  blackText: {
    color: 'black',
  },
  whiteText: {
    color: 'white',
  },
  contentContainerStyle: {
    paddingTop: 0,
  },
  box: {
    borderRadius: scale(16),
    shadowOffset: {width: 0, height: scale(5)},
    shadowColor: Colors.boxShadow,
    shadowOpacity: 1,
    marginHorizontal: scale(24),
    marginTop: scale(24),
    paddingBottom: scale(16),
  },
  titleView: {
    paddingHorizontal: scale(24),
    paddingTop: scale(16),
    paddingBottom: scale(8),
    alignItems: 'center',
  },
  filterContainer: {
    paddingHorizontal: scale(24),
    paddingVertical: scale(16),
    borderBottomWidth: 1,
    borderBottomColor: Colors.Snow,
  },
  filterScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterButton: {
    paddingHorizontal: scale(16),
    paddingVertical: scale(8),
    marginRight: scale(8),
    borderRadius: scale(20),
    borderWidth: 1,
    borderColor: Colors.LightGray,
    backgroundColor: Colors.White,
  },
  selectedFilterButton: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chart: {
    height: scale(height / 3.5),
    width: scale(width / 1),
    alignSelf: 'center',
    paddingHorizontal: scale(24),
    marginTop: scale(16),
  },
  chartView: {
    flex: 1,
  },
  icon: {
    width: scale(16),
    height: scale(16),
    borderRadius: scale(4),
    ...Theme.center,
  },
  featureView: {
    paddingHorizontal: scale(24),
    paddingBottom: scale(24),
    ...Theme.flexRowSpace,
    marginTop: scale(16),
  },
  walletDataContainer: {
    marginTop: scale(16),
  },
  item: {
    marginTop: scale(16),
    paddingHorizontal: scale(24),
    ...Theme.flexRowSpace,
  },
});
