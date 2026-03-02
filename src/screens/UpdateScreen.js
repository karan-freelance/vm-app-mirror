/**
 * UpdateScreen.js
 *
 * Blocking full-screen component that forces user to update via store.
 * Shown when:
 * - force_store_update is true
 * - current version < min_required_version
 * - kill switch is activated
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Linking,
  Platform,
  BackHandler,
  StatusBar,
} from 'react-native';
import {useEffect} from 'react';

const UpdateScreen = ({config, onRefresh}) => {
  // Disable hardware back button on Android
  useEffect(() => {
    const onBackPress = () => {
      // Prevent back navigation
      return true;
    };

    BackHandler.addEventListener('hardwareBackPress', onBackPress);

    return () =>
      BackHandler.removeEventListener('hardwareBackPress', onBackPress);
  }, []);

  const handleUpdatePress = async () => {
    const storeUrl = config?.store_url || getDefaultStoreUrl();

    try {
      const supported = await Linking.canOpenURL(storeUrl);
      if (supported) {
        await Linking.openURL(storeUrl);
      } else {
        console.error('Cannot open store URL:', storeUrl);
      }
    } catch (error) {
      console.error('Error opening store:', error);
    }
  };

  const getDefaultStoreUrl = () => {
    if (Platform.OS === 'ios') {
      // Replace with your App Store ID
      return 'itms-apps://itunes.apple.com/app/idYOUR_APP_ID';
    } else {
      // Replace with your package name
      return 'market://details?id=com.vaidyamanager';
    }
  };

  const isKillSwitch = config?.kill_switch;
  const title =
    config?.message?.title ||
    (isKillSwitch ? 'Service Unavailable' : 'Update Required');
  const body =
    config?.message?.body ||
    (isKillSwitch
      ? 'The app is currently undergoing maintenance. Please try again later.'
      : 'A new version of the app is available. Please update to continue using the app.');

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View style={styles.content}>
        {/* Icon/Illustration */}
        <View style={styles.iconContainer}>
          <Text style={styles.iconText}>📱</Text>
        </View>

        {/* Title */}
        <Text style={styles.title}>{title}</Text>

        {/* Description */}
        <Text style={styles.description}>{body}</Text>

        {/* Version Info */}
        {config?.latest_version && !isKillSwitch && (
          <View style={styles.versionContainer}>
            <Text style={styles.versionLabel}>Latest Version</Text>
            <Text style={styles.versionText}>{config.latest_version}</Text>
          </View>
        )}

        {/* Update Button */}
        {!isKillSwitch && (
          <TouchableOpacity
            style={styles.updateButton}
            onPress={handleUpdatePress}
            activeOpacity={0.8}>
            <Text style={styles.updateButtonText}>
              {Platform.OS === 'ios'
                ? 'Update on App Store'
                : 'Update on Play Store'}
            </Text>
          </TouchableOpacity>
        )}

        {/* Refresh Button (for kill switch or to retry) */}
        {onRefresh && (
          <TouchableOpacity
            style={[
              styles.refreshButton,
              isKillSwitch && styles.refreshButtonPrimary,
            ]}
            onPress={onRefresh}
            activeOpacity={0.8}>
            <Text
              style={[
                styles.refreshButtonText,
                isKillSwitch && styles.refreshButtonTextPrimary,
              ]}>
              {isKillSwitch ? 'Try Again' : "I've Updated"}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Vaidya Manager</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  iconText: {
    fontSize: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  versionContainer: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    marginBottom: 32,
  },
  versionLabel: {
    fontSize: 12,
    color: '#999999',
    textAlign: 'center',
    marginBottom: 4,
  },
  versionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  updateButton: {
    width: '100%',
    maxWidth: 300,
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#007AFF',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  updateButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  refreshButton: {
    width: '100%',
    maxWidth: 300,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  refreshButtonPrimary: {
    backgroundColor: '#007AFF',
    borderWidth: 0,
  },
  refreshButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#007AFF',
  },
  refreshButtonTextPrimary: {
    color: '#FFFFFF',
  },
  footer: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#CCCCCC',
  },
});

export default UpdateScreen;
