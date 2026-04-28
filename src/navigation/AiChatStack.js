import React, { memo } from "react";
import { createStackNavigator } from "@react-navigation/stack";
import { Routes } from "@configs";
import AiChat from "@container/AiChat";

const Stack = createStackNavigator();

const AiChatStack = memo(() => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name={Routes.AiChat}
        component={AiChat}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
});

export default AiChatStack;
