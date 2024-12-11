import React, { memo } from "react";
import { View, StyleSheet } from "react-native";
import Theme from "../../../style/Theme";
import { Routes } from "../../../configs";
import FeatureItem from "../../FeatureItem";
import { useTheme } from "../../../configs/Theme";

const mainFeature = [
  {
    img: require("../../../images/Home/img_schedule.png"),
    title: "Schedule",
    route: Routes.Schedule,
  },
  {
    img: require("../../../images/Home/img_consult_history.png"),
    title: "Consult History",
    route: Routes.Consult,
  },
  {
    img: require("../../../images/Home/img_patient_management.png"),
    title: "Patient Management",
  },
  {
    img: require("../../../images/Home/img_free_question.png"),
    title: Routes.FreeConsults,
    route: Routes.FreeConsults,
    numberNew: 1004,
  },
];

const MainControl = memo(() => {
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      {mainFeature.map((item) => (
        <FeatureItem
          {...item}
          key={item.title}
          style={{ backgroundColor: theme.backgroundItem }}
        />
      ))}
    </View>
  );
});

export default MainControl;

const styles = StyleSheet.create({
  container: {
    ...Theme.flexDirection,
    justifyContent: "space-between",
    flexWrap: "wrap",
    marginTop: 45,
  },
});
