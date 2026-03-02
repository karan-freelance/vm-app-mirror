/**
 * UpdateModal.js
 *
 * Optional modal to show during OTA update download/installation.
 * Shows progress and prevents user interaction during critical updates.
 */

import React from 'react';
import {
  Modal,
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
} from 'react-native';

const {width} = Dimensions.get('window');

const UpdateModal = ({visible, status, progress, config}) => {
  const getStatusMessage = () => {
    switch (status) {
      case 'CHECKING_FOR_UPDATE':
        return 'Checking for updates...';
      case 'DOWNLOADING_PACKAGE':
        return 'Downloading update...';
      case 'INSTALLING_UPDATE':
        return 'Installing update...';
      case 'UPDATE_INSTALLED':
        return 'Update installed successfully!';
      default:
        return 'Processing update...';
    }
  };

  const showProgress = status === 'DOWNLOADING_PACKAGE' && progress;
  const isMandatory = config?.mandatory_ota || false;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        // Prevent closing if mandatory
        if (!isMandatory) {
          // Allow dismissal for optional updates
        }
      }}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <ActivityIndicator
            size="large"
            color="#007AFF"
            style={styles.spinner}
          />

          <Text style={styles.title}>
            {config?.message?.title || 'Updating'}
          </Text>

          <Text style={styles.message}>{getStatusMessage()}</Text>

          {showProgress && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {width: `${progress.percentage}%`},
                  ]}
                />
              </View>
              <Text style={styles.progressText}>{progress.percentage}%</Text>
            </View>
          )}

          {isMandatory && (
            <Text style={styles.mandatoryText}>
              This update is required to continue
            </Text>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: width * 0.85,
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  spinner: {
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 16,
  },
  progressContainer: {
    width: '100%',
    marginTop: 8,
  },
  progressBar: {
    width: '100%',
    height: 6,
    backgroundColor: '#E5E5E5',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 13,
    color: '#666666',
    textAlign: 'center',
    marginTop: 8,
  },
  mandatoryText: {
    fontSize: 12,
    color: '#FF3B30',
    textAlign: 'center',
    marginTop: 12,
    fontWeight: '500',
  },
});

export default UpdateModal;
