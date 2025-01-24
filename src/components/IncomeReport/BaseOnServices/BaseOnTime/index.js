import React, { memo } from "react";
import { View, StyleSheet, ScrollView, Image } from "react-native";
import Text from "../../../Text";
import Theme from "../../../../style/Theme";
import HighchartsReactNative from "@lib/highcharts-react-native";
import { height, width } from "../../../../configs/Const";
import { Colors } from "../../../../configs";
import { SOURCE_ICON } from "../../../../images";
import { formatNumber } from "../../../../utils/formatNumber";
import Layout from "../../../Layout/Layout";

export default memo(() => {
  const chartOptions = {
    chart: {
      type: "spline",
      scrollablePlotArea: {
        minWidth: width,
        scrollPositionX: 1,
      },
    },
    credits: {
      enabled: false,
    },
    title: {
      text: "",
    },
    xAxis: {
      labels: {
        overflow: "justify",
      },
      categories: [
        "01",
        "02",
        "03",
        "04",
        "05",
        "06",
        "07",
        "08",
        "09",
        "10",
        "11",
        "12",
      ],
    },
    yAxis: {
      title: {
        text: "",
      },
      minorGridLineWidth: 0,
      gridLineWidth: 0,
      alternateGridColor: null,
    },
    tooltip: {
      headerFormat: "<b>$</b>",
      pointFormat: "{point.y}",
      backgroundColor: Colors.TealBlue,
      padding: 10,
      borderRadius: 21,
      style: {
        color: Colors.White,
        fontSize: 17,
        fontWeight: "bold",
      },
    },
    plotOptions: {
      spline: {
        lineWidth: 2,
        lineColor: Colors.TealBlue,
        states: {
          hover: {
            lineWidth: 2,
          },
        },
        marker: {
          enabled: false,
          radius: 8,
          fillColor: Colors.TealBlue,
          lineColor: Colors.White,
          lineWidth: 2,
        },
      },
    },
    series: [
      {
        name: "",
        data: [420, 500, 730, 400, 645, 150, 420, 500, 730, 400, 645, 150],
      },
    ],
    navigation: {
      menuItemStyle: {
        fontSize: "1px",
      },
    },
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainerStyle}
      >
        <Layout style={styles.box}>
          <View style={styles.topView}>
            <View style={Theme.flexRow}>
              <Text size={13}>Time:{"  "}</Text>
              <View style={Theme.flexRow}>
                <Text color={Colors.DodgerBlue} bold size={13}>
                  This month
                </Text>
                <Image style={styles.arrow} source={SOURCE_ICON.arrowRight} />
              </View>
            </View>
            <View style={Theme.flexRow}>
              <Text size={13}>View by:{"  "}</Text>
              <View style={Theme.flexRow}>
                <Text color={Colors.DodgerBlue} bold size={13}>
                  Day
                </Text>
                <Image style={styles.arrow} source={SOURCE_ICON.arrowRight} />
              </View>
            </View>
          </View>
          <View style={styles.chart}>
            <HighchartsReactNative
              styles={styles.chartView}
              options={chartOptions}
            />
          </View>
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
            <Text size={15}>Today</Text>
            <Text size={17}>{formatNumber(185)}</Text>
          </View>
          <View style={styles.item}>
            <Text size={15}>Yesterday</Text>
            <Text size={17}>{formatNumber(645)}</Text>
          </View>
          <View style={styles.item}>
            <Text size={15}>Live Chat</Text>
            <Text size={17}>{formatNumber(525)}</Text>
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
    ...Theme.flexRowSpace,
  },
  chart: {
    height: height / 3.5,
    width: width / 1,
    alignSelf: "center",
    paddingHorizontal: 24,
  },
  chartView: {
    flex: 1,
    backgroundColor: Colors.Red,
  },
  arrow: {
    transform: [{ rotate: "90deg" }],
    marginBottom: 4,
    marginLeft: 6,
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
