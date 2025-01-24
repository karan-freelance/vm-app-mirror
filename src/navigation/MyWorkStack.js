import React, { memo } from "react";
import { createStackNavigator } from "@react-navigation/stack";
import { Routes } from "@configs";
import MyWork from "@container/MyWorkFinanceReport/MyWork";

const Stack = createStackNavigator();

const MyWorkStack = memo(() => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name={Routes.MyWork}
        component={MyWork}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
});

export default MyWorkStack;
