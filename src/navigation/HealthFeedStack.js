import React, { memo } from "react";
import { createStackNavigator } from "@react-navigation/stack";
import { Routes } from "@configs";
import HealthFeed from "@container/HealthFeed/HealthFeed";

const Stack = createStackNavigator();

const HealthFeedStack = memo(() => {
  return (
    <Stack.Navigator>
      <Stack.Screen name={Routes.HealthFeedStack} component={HealthFeed} />
    </Stack.Navigator>
  );
});

export default HealthFeedStack;
