import React, { memo } from "react";
import { createStackNavigator } from "@react-navigation/stack";
import { Routes } from "@configs";
import PatientList from "@container/PatientList";

const Stack = createStackNavigator();

const PatientStack = memo(() => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name={Routes.PatientList}
        component={PatientList}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
});

export default PatientStack;
