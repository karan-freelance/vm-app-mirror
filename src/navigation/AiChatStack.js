import React, {memo} from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import {Routes} from '@configs';
import AiChat from '@container/AiChat';
import AiLanding from '@container/AiLanding';

const Stack = createStackNavigator();

const AiChatStack = memo(() => {
  return (
    <Stack.Navigator initialRouteName={Routes.AiLanding}>
      <Stack.Screen
        name={Routes.AiLanding}
        component={AiLanding}
        options={{
          headerShown: false,
          presentation: 'modal',
          cardOverlayEnabled: true,
          gestureEnabled: true,
        }}
      />
      <Stack.Screen
        name={Routes.AiChat}
        component={AiChat}
        options={{headerShown: true, headerTitle: 'AI Chat'}}
      />
    </Stack.Navigator>
  );
});

export default AiChatStack;
