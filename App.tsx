import 'react-native-gesture-handler';
import React, {useCallback, useMemo, useState} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {Provider} from 'react-redux';
import ModalDisconnect from './src/components/ModalDisconnect';
import {StatusBar, View} from 'react-native';
import Theme from './src/style/Theme';
import {store} from './src/redux/reducer';
import RootStack from './src/navigation';
import {themes, ThemeContext} from './src/configs/Theme';
import {Colors} from './src/configs';
import AuthProvider from './src/context/AuthContext';
import {setNavigator} from '@configs/NavigationService';
import Toast from 'react-native-toast-message';
import {LoadingProvider} from '@context/LoadingContext';
import {MessagesProvider} from '@context/MessagesContext';
import {AddPatientPrefillProvider} from '@context/AddPatientPrefillContext';
import {BottomSheetModalProvider} from '@gorhom/bottom-sheet';
export default function App() {
  const [mode, setMode] = useState('dark');

  const toggleTheme = useCallback(() => {
    setMode(prevMode => (prevMode === 'light' ? 'dark' : 'light'));
  }, []);

  const theme = useMemo(
    () => (mode === 'light' ? themes.dark : themes.light),
    [mode],
  );

  const isDisconnect = false;

  return (
    <View style={[Theme.flexOne, {backgroundColor: theme.background}]}>
      <Provider store={store}>
        <ThemeContext.Provider value={{theme, toggleTheme}}>
          <StatusBar
            backgroundColor={Colors.StatusBar}
            barStyle={mode === 'light' ? 'light-content' : 'dark-content'}
          />
          <AuthProvider>
            <NavigationContainer
              ref={navigatorRef => setNavigator(navigatorRef)}>
              <LoadingProvider>
                <MessagesProvider>
                  <AddPatientPrefillProvider>
                    <BottomSheetModalProvider>
                      <RootStack />
                      <Toast />
                    </BottomSheetModalProvider>
                  </AddPatientPrefillProvider>
                </MessagesProvider>
              </LoadingProvider>
            </NavigationContainer>
            {isDisconnect && <ModalDisconnect />}
          </AuthProvider>
        </ThemeContext.Provider>
      </Provider>
    </View>
  );
}
