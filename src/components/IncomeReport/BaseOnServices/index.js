import React, { memo } from "react";
import { View, StyleSheet, ScrollView, Image } from "react-native";
import Text from "../../Text";
import { height, width } from "../../../configs/Const";
import { Colors } from "../../../configs";
import { SOURCE_ICON } from "../../../images";
import HighchartsReactNative from "@lib/highcharts-react-native";
import Theme from "../../../style/Theme";
import { formatNumber } from "../../../utils/formatNumber";
import Layout from "../../Layout/Layout";
import Line from "../../Layout/Line";

export const CHART_DATA = [
  {
    name: "Live Chat",
    y: 18.2,
    color: Colors.Malachite,
    sliced: true,
    selected: true,
  },
  { name: "Voice Call", y: 16.7, color: Colors.RedNeonFuchsia },
  { name: "Message", y: 10.4, color: Colors.TealBlue },
  { name: "Video Call", y: 54.7, color: Colors.DodgerBlue },
];

export const CHART_FEATURE = [
  { name: "Video Call", color: Colors.DodgerBlue },
  { name: "Voice Call", color: Colors.RedNeonFuchsia },
  { name: "Live Chat", color: Colors.Malachite },
  { name: "Message", color: Colors.TealBlue },
];

export default memo(() => {
  const optionsChartPie = {
    chart: {
      plotBackgroundColor: null,
      plotBorderWidth: null,
      plotShadow: false,
      type: "pie",
    },
    title: {
      text: "",
      align: "center",
      verticalAlign: "middle",
      y: 20,
    },
    credits: {
      enabled: false,
    },
    plotOptions: {
      pie: {
        allowPointSelect: true,
        cursor: "pointer",
        dataLabels: {
          enabled: true,
          format: "{point.percentage:.1f} %",
          connectorWidth: 1,
          distance: 20,
        },
      },
    },
    series: [
      {
        name: " ",
        colorByPoint: true,
        minPointSize: 10,
        innerSize: "60%",
        zMin: 0,
        data: CHART_DATA,
      },
    ],
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainerStyle}
      >
        <Layout style={styles.box}>
          <View style={[styles.topView, Theme.flexRow]}>
            <Text size={13}>Time:{"  "}</Text>
            <View style={Theme.flexRow}>
              <Text color={Colors.DodgerBlue} bold size={13}>
                This month
              </Text>
              <Image style={styles.arrow} source={SOURCE_ICON.arrowRight} />
            </View>
          </View>
          <View style={styles.chart}>
            <HighchartsReactNative
              styles={styles.chartView}
              options={optionsChartPie}
            />
          </View>
          <View style={styles.featureView}>
            {CHART_FEATURE.map((item, index) => {
              const { name, color } = item;
              return (
                <View style={Theme.center} key={index}>
                  <View
                    style={[
                      styles.icon,
                      { backgroundColor: color ? color : Colors.DodgerBlue },
                    ]}
                  >
                    <Image source={SOURCE_ICON[`${name}`]} />
                  </View>
                  <Text size={11} marginTop={8}>
                    {name}
                  </Text>
                </View>
              );
            })}
          </View>
          <Line />
          <View style={styles.incomeView}>
            <View>
              <Text size={17} lineHeight={20} bold>
                Income
              </Text>
              <Text size={13} lineHeight={16} marginTop={8}>
                Jan 01 - Jan 05
              </Text>
            </View>
            <Text size={40} lineHeight={59}>
              {formatNumber(2490)}
            </Text>
          </View>
          <View style={styles.item}>
            <Text size={15}>Video Call</Text>
            <Text size={17}>{formatNumber(1362)}</Text>
          </View>
          <View style={styles.item}>
            <Text size={15}>Voice Call</Text>
            <Text size={17}>{formatNumber(453)}</Text>
          </View>
          <View style={styles.item}>
            <Text size={15}>Live Chat</Text>
            <Text size={17}>{formatNumber(416)}</Text>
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
  contentContainerStyle: {
    paddingTop: 24,
  },
  box: {
    borderRadius: 16,
    shadowOffset: { width: 0, height: 5 },
    shadowColor: Colors.boxShadow,
    shadowOpacity: 1,
    marginHorizontal: 24,
    marginTop: 24,
    paddingBottom: 16,
  },
  topView: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.Snow,
  },
  chart: {
    height: height / 3.5,
    width: width / 1,
    alignSelf: "center",
    paddingHorizontal: 24,
  },
  chartView: {
    flex: 1,
  },
  arrow: {
    transform: [{ rotate: "90deg" }],
    marginBottom: 4,
    marginLeft: 6,
  },
  icon: {
    width: 16,
    height: 16,
    borderRadius: 4,
    ...Theme.center,
  },
  featureView: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    ...Theme.flexRowSpace,

    marginTop: 24,
  },
  incomeView: {
    marginHorizontal: 24,
    marginTop: 24,
    ...Theme.flexRowSpace,
  },
  item: {
    marginTop: 16,
    paddingHorizontal: 24,
    ...Theme.flexRowSpace,
  },
});
