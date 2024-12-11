import React, { memo } from "react";
import { createStackNavigator } from "@react-navigation/stack";
import { Routes } from "@configs";
import Account from "@container/Account/Account";

const Stack = createStackNavigator();

const AccountStack = memo(() => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name={Routes.Account}
        component={Account}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
});

export default AccountStack;
