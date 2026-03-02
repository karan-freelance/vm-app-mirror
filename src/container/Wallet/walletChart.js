import React, {memo, useMemo, useState} from 'react';
import {View, StyleSheet, ScrollView, TouchableOpacity} from 'react-native';
import {useRoute} from '@react-navigation/native';
import HighchartsReactNative from '@lib/highcharts-react-native';
import Text from '@components/Text';
import {height, width} from '@configs/Const';
import {Colors} from '@configs';
import Theme from '@style/Theme';
import Layout from '@components/Layout/Layout';
import Line from '@components/Layout/Line';
import scale from '@utils/scale';
import {formatNumber} from '@utils/formatNumber';

// ---------------- helpers ----------------
const TIME_FILTERS = [
  {id: 'today', label: 'This Day'},
  {id: 'week', label: 'This Week'},
  {id: 'month', label: 'This Month'},
  {id: 'lastMonth', label: 'Last Month'},
  {id: 'allTime', label: 'All Time'},
];

const toNum = v => Number(v) || 0;
const isCredit = txt =>
  String(txt || '')
    .toLowerCase()
    .includes('credit');
const isDebit = txt =>
  String(txt || '')
    .toLowerCase()
    .includes('debit');

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function endOfDay(d) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

function getRange(filterId) {
  const now = new Date();
  const todayStart = startOfDay(now),
    todayEnd = endOfDay(now);

  if (filterId === 'today') return {from: todayStart, to: todayEnd};

  if (filterId === 'week') {
    const day = now.getDay(); // 0..6
    const diffToMon = (day + 6) % 7;
    const from = startOfDay(new Date(now - diffToMon * 24 * 3600 * 1000));
    return {from, to: todayEnd};
  }

  if (filterId === 'month') {
    const from = new Date(now.getFullYear(), now.getMonth(), 1);
    return {from, to: todayEnd};
  }

  if (filterId === 'lastMonth') {
    const from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const to = endOfDay(new Date(now.getFullYear(), now.getMonth(), 0));
    return {from, to};
  }

  // allTime
  return {from: new Date(2000, 0, 1), to: todayEnd};
}

function inRange(createdAt, from, to) {
  const d = new Date(createdAt);
  return d >= from && d <= to;
}

// ---------------- component ----------------
export default memo(() => {
  const route = useRoute();
  const initialBalance = toNum(route?.params?.balance); // current balance (optional)
  const transactions = Array.isArray(route?.params?.transactions)
    ? route.params.transactions
    : [];

  const [selectedFilter, setSelectedFilter] = useState('month');

  const {
    pieData,
    legend,
    previousBalance,
    rechargeTotal,
    smsUsage,
    waUsage,
    currentBalance,
  } = useMemo(() => {
    const {from, to} = getRange(selectedFilter);

    // filter by time
    const tx = transactions.filter(t => inRange(t.created_at, from, to));

    // aggregate
    let credits = 0,
      debits = 0,
      sms = 0,
      wa = 0;

    for (const t of tx) {
      const amt = toNum(t.amount);
      const refType = String(t.referenceable_type_text || '').toLowerCase();

      if (isCredit(t.txn_type_text)) {
        credits += amt; // Recharge / top-ups
      } else if (isDebit(t.txn_type_text)) {
        debits += amt;
        if (refType.includes('sms')) sms += amt;
        else if (refType.includes('whatsapp') || refType.includes('whats'))
          wa += amt;
      }
    }

    const netChange = credits - debits;

    // Use provided current balance if available; else derive
    const current =
      Number.isFinite(initialBalance) && initialBalance !== 0
        ? initialBalance
        : credits - debits; // fallback

    // previous balance ≈ balance before period
    const prev = current - netChange;

    // pie shows share of current balance vs usages (period)
    // keep non-negative slices
    const balanceSlice = Math.max(current, 0);
    const smsSlice = Math.max(sms, 0);
    const waSlice = Math.max(wa, 0);

    const pieData = [
      {
        name: 'Balance',
        y: balanceSlice,
        color: Colors.Malachite,
        sliced: true,
        selected: true,
      },
      {name: 'SMS', y: smsSlice, color: Colors.RedNeonFuchsia},
      {name: 'WhatsApp', y: waSlice, color: Colors.TealBlue},
    ];

    const legend = [
      {name: 'Balance', color: Colors.Malachite},
      {name: 'SMS', color: Colors.RedNeonFuchsia},
      {name: 'WhatsApp', color: Colors.TealBlue},
    ];

    return {
      pieData,
      legend,
      previousBalance: prev,
      rechargeTotal: credits,
      smsUsage: sms,
      waUsage: wa,
      currentBalance: current,
    };
  }, [transactions, selectedFilter, initialBalance]);

  const optionsChartPie = useMemo(
    () => ({
      chart: {
        plotBackgroundColor: null,
        plotBorderWidth: null,
        plotShadow: false,
        type: 'pie',
      },
      title: {text: '', align: 'center', verticalAlign: 'middle', y: 20},
      credits: {enabled: false},
      plotOptions: {
        pie: {
          allowPointSelect: true,
          cursor: 'pointer',
          dataLabels: {enabled: false},
        },
      },
      series: [
        {
          name: ' ',
          colorByPoint: true,
          minPointSize: 10,
          innerSize: '60%',
          zMin: 0,
          data: pieData,
        },
      ],
    }),
    [pieData],
  );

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
            {legend.map((item, i) => (
              <View style={Theme.center} key={i}>
                <View
                  style={[
                    styles.icon,
                    {backgroundColor: item.color || Colors.DodgerBlue},
                  ]}
                />
                <Text size={11} marginTop={scale(8)}>
                  {item.name}
                </Text>
              </View>
            ))}
          </View>

          <Line />

          {/* Wallet Data Items (dynamic) */}
          <View style={styles.walletDataContainer}>
            <View style={styles.item}>
              <Text size={15}>Previous Balance:</Text>
              <Text size={17}>{formatNumber(previousBalance)}</Text>
            </View>
            <View style={styles.item}>
              <Text size={15}>Recharge:</Text>
              <Text size={17}>{formatNumber(rechargeTotal)}</Text>
            </View>
            <View style={styles.item}>
              <Text size={15}>SMS Usage:</Text>
              <Text size={17}>{formatNumber(smsUsage)}</Text>
            </View>
            <View style={styles.item}>
              <Text size={15}>WhatsApp:</Text>
              <Text size={17}>{formatNumber(waUsage)}</Text>
            </View>
            <View style={styles.item}>
              <Text size={15} bold>
                Balance:
              </Text>
              <Text size={17} bold color={Colors.Malachite}>
                {formatNumber(currentBalance)}
              </Text>
            </View>
          </View>
        </Layout>
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {flex: 1, width: width},
  blackText: {color: 'black'},
  whiteText: {color: 'white'},
  contentContainerStyle: {paddingTop: 0},
  box: {
    borderRadius: scale(16),
    shadowOffset: {width: 0, height: scale(5)},
    shadowColor: Colors.boxShadow,
    shadowOpacity: 1,
    marginHorizontal: scale(24),
    marginTop: scale(24),
    paddingBottom: scale(16),
  },
  filterContainer: {
    paddingHorizontal: scale(24),
    paddingVertical: scale(16),
    borderBottomWidth: 1,
    borderBottomColor: Colors.Snow,
  },
  filterScrollContent: {flexDirection: 'row', alignItems: 'center'},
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
  chartView: {flex: 1},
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
  walletDataContainer: {marginTop: scale(16)},
  item: {
    marginTop: scale(16),
    paddingHorizontal: scale(24),
    ...Theme.flexRowSpace,
  },
});
