import React, { memo } from "react";
import { createStackNavigator } from "@react-navigation/stack";
import { Routes } from "@configs";
import PrivateChat from "@container/PrivateChat/PrivateChat";

const Stack = createStackNavigator();

const PrivateChatStack = memo(() => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name={Routes.PrivateChat}
        component={PrivateChat}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
});

export default PrivateChatStack;
