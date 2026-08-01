import 'react-native-gesture-handler';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import React, {useCallback, useEffect, useMemo, useState, useRef} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {Provider} from 'react-redux';
import ModalDisconnect from './src/components/ModalDisconnect';
import {
  StatusBar,
  View,
  Modal,
  Text,
  TouchableOpacity,
  StyleSheet,
  BackHandler,
  ActivityIndicator,
  Platform,
  AppState,
} from 'react-native';
import Theme from './src/style/Theme';
import {store} from './src/redux/reducer';
import RootStack from './src/navigation';
import {themes, ThemeContext} from './src/configs/Theme';
import {Colors} from './src/configs';
import AuthProvider from './src/context/AuthContext';
import {setNavigator} from '@configs/NavigationService';
import Toast from 'react-native-toast-message';
import {LoadingProvider} from '@context/LoadingContext';
import DeviceInfo from 'react-native-device-info';
import api from '@configs/api';
import UpdateService from './src/services/update/UpdateService';
import UpdateModal from './src/components/UpdateModal';
import UpdateScreen from './src/screens/UpdateScreen';
import {showToast} from './src/configs/alert';
import {MessagesProvider} from '@context/MessagesContext';
import {AddPatientPrefillProvider} from '@context/AddPatientPrefillContext';
import {BottomSheetModalProvider} from '@gorhom/bottom-sheet';
import {GestureHandlerRootView} from 'react-native-gesture-handler';

function App() {
  const [mode, setMode] = useState('dark');

  // ==================== CODEPUSH OTA UPDATE STATE ====================
  const [updateStatus, setUpdateStatus] = useState(null);
  const [updateProgress, setUpdateProgress] = useState(null);
  const [updateConfig, setUpdateConfig] = useState(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showForceUpdateScreen, setShowForceUpdateScreen] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const appState = useRef(AppState.currentState);

  const toggleTheme = useCallback(() => {
    setMode(prevMode => (prevMode === 'light' ? 'dark' : 'light'));
  }, []);

  // ==================== UPDATE SERVICE INITIALIZATION ====================
  useEffect(() => {
    const initializeUpdateService = async () => {
      try {
        console.log('[App] Initializing UpdateService...');
        await UpdateService.initialize();

        // Set status callback
        UpdateService.setStatusCallback(({type, config, progress}) => {
          console.log('[App] Update status:', type);
          setUpdateStatus(type);

          if (progress) {
            setUpdateProgress(progress);
          }

          if (config) {
            setUpdateConfig(config);
          }

          // Handle force update screen
          if (type === 'FORCE_STORE_UPDATE' || type === 'KILL_SWITCH') {
            setShowForceUpdateScreen(true);
            setShowUpdateModal(false);
          } else if (
            type === 'DOWNLOADING_PACKAGE' ||
            type === 'INSTALLING_UPDATE' ||
            type === 'UPDATE_INSTALLED'
          ) {
            // Only show modal when an update is actually downloading/installing or just installed (not when checking every 30 min)
            setShowUpdateModal(true);
          } else if (
            type === 'UP_TO_DATE' ||
            type === 'CHECKING_FOR_UPDATE' ||
            type === 'ERROR'
          ) {
            // Close modal when up to date, still checking, or when update failed so user can continue using the app
            setShowUpdateModal(false);
            if (type === 'ERROR') {
              showToast(
                'error',
                'Update failed',
                'You can continue using the app. Try again later.',
              );
            }
          }
        });

        // Initial check
        await UpdateService.checkAndApplyUpdates(true);
        setIsInitializing(false);
      } catch (error) {
        console.error('[App] Error initializing UpdateService:', error);
        setIsInitializing(false);
      }
    };

    initializeUpdateService();
  }, []);

  // ==================== APP STATE CHANGE HANDLER ====================
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        console.log(
          '[App] App has come to foreground, checking for updates...',
        );
        UpdateService.checkAndApplyUpdates(false);
      }

      appState.current = nextAppState;
    });

    return () => {
      subscription?.remove();
    };
  }, []);

  // ==================== HANDLE REFRESH FROM UPDATE SCREEN ====================
  const handleRefreshUpdate = useCallback(async () => {
    console.log('[App] Refreshing update check...');
    setIsInitializing(true);
    await UpdateService.checkAndApplyUpdates(true);
    setIsInitializing(false);
  }, []);

  const theme = useMemo(
    () => (mode === 'light' ? themes.dark : themes.light),
    [mode],
  );

  const isDisconnect = false;

  // ==================== LOADING SCREEN ====================
  const renderLoadingScreen = () => {
    if (!isInitializing) return null;

    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Initializing...</Text>
      </View>
    );
  };

  // ==================== RENDER FORCE UPDATE SCREEN ====================
  if (!showForceUpdateScreen) {
    return (
      <SafeAreaProvider>
        <Provider store={store}>
          <ThemeContext.Provider value={{theme, toggleTheme}}>
            <StatusBar
              backgroundColor={Colors.StatusBar}
              barStyle={mode === 'light' ? 'light-content' : 'dark-content'}
            />
            <UpdateScreen
              config={updateConfig}
              onRefresh={handleRefreshUpdate}
            />
          </ThemeContext.Provider>
        </Provider>
      </SafeAreaProvider>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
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
                        <SafeAreaView
                          style={{flex: 1, backgroundColor: theme.background}}
                          edges={['bottom']}>
                          {/* Show loading screen while initializing */}
                          {isInitializing ? renderLoadingScreen() : <RootStack />}
                        </SafeAreaView>
                        <Toast />
                      </BottomSheetModalProvider>
                    </AddPatientPrefillProvider>
                  </MessagesProvider>
                </LoadingProvider>
              </NavigationContainer>
              {isDisconnect && <ModalDisconnect />}

              {/* Show OTA update modal */}
              <UpdateModal
                visible={showUpdateModal}
                status={updateStatus}
                progress={updateProgress}
                config={updateConfig}
              />
            </AuthProvider>
          </ThemeContext.Provider>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

// ==================== STYLES ====================
const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  // Loading Screen Styles
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#333333',
    fontWeight: '500',
  },
});

export default App;
