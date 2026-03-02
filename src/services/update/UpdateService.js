/**
 * UpdateService.js
 *
 * Manages OTA updates using AppsOnAir API with backend control.
 *
 * Flow:
 * 1. Fetch update config from Laravel backend
 * 2. Check if force store update is required
 * 3. If OTA enabled, fetch latest bundle from AppsOnAir
 * 4. Download and apply OTA update
 *
 * Safety Features:
 * - Cooldown period to prevent excessive checks
 * - Timeout on API calls
 * - Fallback to last known config if network fails
 * - Crash-safe error handling
 * - Device-specific bucketing for gradual rollout
 */

import {Platform, AppState} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import RNFS from 'react-native-fs';
import RNRestart from 'react-native-restart';
import CodePush from '@code-push-next/react-native-code-push';
import Config from '../../configs/config';

const STORAGE_KEYS = {
  LAST_CHECK_TIME: '@update_last_check_time',
  LAST_CONFIG: '@update_last_config',
  DEVICE_ID: '@update_device_id',
  LAST_UPDATE_BUNDLE: '@update_last_bundle',
};

const COOLDOWN_MS = 30 * 60 * 1000; // 30 minutes default cooldown
const API_TIMEOUT_MS = 15000; // 15 seconds timeout for API calls

class UpdateService {
  constructor() {
    this.isChecking = false;
    this.isDownloading = false;
    this.lastCheckTime = 0;
    this.deviceId = null;
    this.currentConfig = null;
    this.statusCallback = null;
  }

  /**
   * Initialize the update service
   */
  async initialize() {
    try {
      // Get or create device ID
      let deviceId = await AsyncStorage.getItem(STORAGE_KEYS.DEVICE_ID);
      if (!deviceId) {
        deviceId = await DeviceInfo.getUniqueId();
        await AsyncStorage.setItem(STORAGE_KEYS.DEVICE_ID, deviceId);
      }
      this.deviceId = deviceId;

      // Load last check time
      const lastCheck = await AsyncStorage.getItem(
        STORAGE_KEYS.LAST_CHECK_TIME,
      );
      if (lastCheck) {
        this.lastCheckTime = parseInt(lastCheck, 10);
      }

      // Load last known config
      const lastConfig = await AsyncStorage.getItem(STORAGE_KEYS.LAST_CONFIG);
      if (lastConfig) {
        this.currentConfig = JSON.parse(lastConfig);
      }
    } catch (error) {
      console.error('[UpdateService] Initialization error:', error);
    }
  }

  /**
   * Set callback for update status changes
   */
  setStatusCallback(callback) {
    this.statusCallback = callback;
  }

  /**
   * Main entry point: Check for updates and apply if needed
   * @param {boolean} forceFetch - Force check even if within cooldown period
   */
  async checkAndApplyUpdates(forceFetch = false) {
    // Prevent concurrent checks
    if (this.isChecking) {
      return;
    }

    try {
      this.isChecking = true;

      // Check cooldown unless forced or mandatory
      const now = Date.now();
      const timeSinceLastCheck = now - this.lastCheckTime;

      if (!forceFetch && timeSinceLastCheck < COOLDOWN_MS) {
        return;
      }

      // Fetch config from backend
      const config = await this.fetchUpdateConfig();

      if (!config) {
        console.warn(
          '[UpdateService] Failed to fetch config, using last known config',
        );
        if (this.currentConfig) {
          return await this.handleUpdateConfig(this.currentConfig);
        }
        return;
      }

      // Save config and check time
      this.currentConfig = config;
      this.lastCheckTime = now;
      await AsyncStorage.setItem(
        STORAGE_KEYS.LAST_CONFIG,
        JSON.stringify(config),
      );
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_CHECK_TIME, now.toString());

      // Handle the update based on config
      await this.handleUpdateConfig(config);
    } catch (error) {
      console.error('[UpdateService] Error in checkAndApplyUpdates:', error);
      await this.logUpdateStatus('ERROR', error.message);
    } finally {
      this.isChecking = false;
    }
  }

  /**
   * Check and download update using CodePush SDK
   */
  async checkAndDownloadAppsOnAirUpdate(config) {
    try {
      this.notifyStatus('CHECKING_FOR_UPDATE', config);

      const updateInfo = await CodePush.checkForUpdate();

      if (!updateInfo) {
        this.notifyStatus('UP_TO_DATE', config);
        await this.logUpdateStatus('NO_UPDATE_AVAILABLE');
        return;
      }

      // Check device eligibility (rollout percentage)
      if (!this.isDeviceEligibleForUpdate(updateInfo, config)) {
        this.notifyStatus('UP_TO_DATE', config);
        await this.logUpdateStatus('DEVICE_NOT_IN_ROLLOUT');
        return;
      }

      const installMode = this.getInstallMode(config?.mandatory_install_mode);

      const syncPromise = CodePush.sync(
        {
          installMode,
          mandatoryInstallMode: CodePush.InstallMode.IMMEDIATE, // Always immediate for mandatory
        },
        status => {
          switch (status) {
            case CodePush.SyncStatus.CHECKING_FOR_UPDATE:
              this.notifyStatus('CHECKING_FOR_UPDATE', config);
              break;
            case CodePush.SyncStatus.DOWNLOADING_PACKAGE:
              this.notifyStatus('DOWNLOADING_PACKAGE', config);
              break;
            case CodePush.SyncStatus.INSTALLING_UPDATE:
              this.notifyStatus('INSTALLING_UPDATE', config);
              break;
            case CodePush.SyncStatus.UPDATE_INSTALLED:
              this.notifyStatus('UPDATE_INSTALLED', config);
              this.logUpdateStatus('UPDATE_INSTALLED_SUCCESSFULLY');
              // Force restart to apply changes immediately
              setTimeout(() => {
                RNRestart.restart();
              }, 500);
              break;
            case CodePush.SyncStatus.UP_TO_DATE:
              this.notifyStatus('UP_TO_DATE', config);
              break;
            case CodePush.SyncStatus.UNKNOWN_ERROR:
              // SDK will reject the promise with the real error; we just update UI here
              this.notifyStatus('ERROR', config);
              break;
            default:
              break;
          }
        },
        progress => {
          const total = progress.totalBytes || 0;
          const received = progress.receivedBytes || 0;
          const percent = total ? Math.round((received / total) * 100) : 0;
          this.notifyStatus('DOWNLOADING_PACKAGE', config, {
            received,
            total,
            percent,
          });
        },
      );

      await syncPromise;
    } catch (error) {
      const message = error?.message || String(error);
      console.error('[UpdateService] CodePush update error:', message, error);
      this.notifyStatus('ERROR', config);
      await this.logUpdateStatus('APPSONSAIR_CHECK_ERROR', message);
    }
  }

  getInstallMode(mode) {
    switch (mode) {
      case 'ON_NEXT_RESTART':
        return CodePush.InstallMode.ON_NEXT_RESTART;
      case 'ON_NEXT_RESUME':
        return CodePush.InstallMode.ON_NEXT_RESUME;
      case 'IMMEDIATE':
      default:
        return CodePush.InstallMode.IMMEDIATE; // Auto-restart immediately ✅
    }
  }

  /**
   * Fetch update configuration from Laravel backend
   */
  async fetchUpdateConfig() {
    try {
      const appVersion = DeviceInfo.getVersion();
      const buildNumber = DeviceInfo.getBuildNumber();
      const platform = Platform.OS;

      const url = `${Config.API_BASE_URL}api/mobile/app-update-config`;
      const params = new URLSearchParams({
        platform,
        app_version: appVersion,
        build_number: buildNumber,
        device_id: this.deviceId,
      });

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

      const response = await fetch(`${url}?${params}`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const config = await response.json();

      return config;
    } catch (error) {
      if (error.name === 'AbortError') {
        console.error('[UpdateService] Request timeout');
      } else {
        console.error('[UpdateService] Fetch config error:', error);
      }
      return null;
    }
  }

  /**
   * Handle update logic based on config
   */
  async handleUpdateConfig(config) {
    try {
      // Check kill switch first
      if (config.kill_switch) {
        console.warn('[UpdateService] Kill switch activated');
        this.notifyStatus('KILL_SWITCH', config);
        await this.logUpdateStatus('KILL_SWITCH_ACTIVATED');
        return;
      }

      // Check if force store update is required
      if (config.force_store_update) {
        this.notifyStatus('FORCE_STORE_UPDATE', config);
        await this.logUpdateStatus('FORCE_STORE_UPDATE_REQUIRED');
        return;
      }

      // OTA is enabled, check and apply AppsOnAir update
      if (config.ota_enabled) {
        await this.checkAndDownloadAppsOnAirUpdate(config);
      } else {
        // App is up to date
        this.notifyStatus('UP_TO_DATE', config);
        await this.logUpdateStatus('UP_TO_DATE');
      }
    } catch (error) {
      console.error('[UpdateService] Error handling config:', error);
      await this.logUpdateStatus('ERROR', error.message);
    }
  }

  /**
   * Check if device is eligible for update (rollout percentage)
   */
  isDeviceEligibleForUpdate(updateInfo, config) {
    if (!config.rollout_percentage || config.rollout_percentage >= 100) {
      return true;
    }

    // Use device hash for consistent bucketing
    const deviceHash = this.hashDeviceId(this.deviceId);
    const bucket = (deviceHash % 100) + 1; // 1-100

    return bucket <= config.rollout_percentage;
  }

  /**
   * Hash device ID to consistent bucket
   */
  hashDeviceId(deviceId) {
    let hash = 0;
    for (let i = 0; i < deviceId.length; i++) {
      const char = deviceId.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Download and apply update from AppsOnAir
   */
  async downloadAndApplyUpdate(updateInfo, config) {
    try {
      this.isDownloading = true;
      this.notifyStatus('DOWNLOADING_PACKAGE', config);

      const bundleUrl = updateInfo.bundle_url;
      const bundleSize = updateInfo.bundle_size || 0;
      const bundleHash = updateInfo.bundle_hash;

      // Download bundle
      const downloadPath = `${RNFS.DocumentDirectoryPath}/ota_bundle.zip`;

      const downloadResult = await RNFS.downloadFile({
        fromUrl: bundleUrl,
        toFile: downloadPath,
        progressInterval: 500,
        progress: (received, total) => {
          const progress = {
            received,
            total,
            percent: Math.round((received / total) * 100),
          };
          this.notifyStatus('DOWNLOADING_PACKAGE', config, progress);
        },
      }).promise;

      if (downloadResult.statusCode !== 200) {
        throw new Error(
          `Download failed with status ${downloadResult.statusCode}`,
        );
      }

      // Verify bundle hash if provided
      if (bundleHash) {
        const fileHash = await this.calculateFileHash(downloadPath);
        if (fileHash !== bundleHash) {
          throw new Error('Bundle hash verification failed');
        }
      }

      // Install update
      this.notifyStatus('INSTALLING_UPDATE', config);
      await this.installUpdate(downloadPath, updateInfo, config);

      // Save bundle info
      await AsyncStorage.setItem(
        STORAGE_KEYS.LAST_UPDATE_BUNDLE,
        JSON.stringify({
          version: updateInfo.bundle_version,
          timestamp: new Date().toISOString(),
        }),
      );

      this.notifyStatus('UPDATE_INSTALLED', config);
      await this.logUpdateStatus('UPDATE_INSTALLED_SUCCESSFULLY', null, {
        bundle_version: updateInfo.bundle_version,
      });

      // Restart app if immediate install mode
      if (config.mandatory_install_mode === 'IMMEDIATE') {
        setTimeout(() => {
          RNRestart.Restart();
        }, 1000);
      }
    } catch (error) {
      console.error('[UpdateService] Download/install error:', error);
      this.notifyStatus('ERROR', config);
      await this.logUpdateStatus('UPDATE_INSTALLATION_FAILED', error.message);
    } finally {
      this.isDownloading = false;
    }
  }

  /**
   * Install update bundle
   */
  async installUpdate(bundlePath, updateInfo, config) {
    try {
      // Extract and apply bundle
      const updateDir = `${RNFS.DocumentDirectoryPath}/ota_update`;
      await RNFS.mkdir(updateDir);

      // In production, implement proper bundle loading
      // This might involve extracting zip and calling native code
    } catch (error) {
      console.error('[UpdateService] Install error:', error);
      throw error;
    }
  }

  /**
   * Calculate file hash
   */
  async calculateFileHash(filePath) {
    try {
      // Use file size as simple verification (placeholder)
      const stats = await RNFS.stat(filePath);
      return stats.size.toString();
    } catch (error) {
      console.error('[UpdateService] Hash calculation error:', error);
      return null;
    }
  }

  /**
   * Fetch with timeout
   */
  async fetchWithTimeout(url, options, timeout) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  /**
   * Notify status to callback
   */
  notifyStatus(status, config = null, progress = null) {
    if (this.statusCallback) {
      this.statusCallback({
        type: status,
        config,
        progress,
      });
    }
  }

  /**
   * Log update status to backend (non-blocking)
   */
  async logUpdateStatus(status, error = null, metadata = null) {
    try {
      const appVersion = DeviceInfo.getVersion();
      const buildNumber = DeviceInfo.getBuildNumber();
      const platform = Platform.OS;

      const payload = {
        device_id: this.deviceId,
        platform,
        app_version: appVersion,
        build_number: buildNumber,
        status,
        error,
        metadata: metadata || {},
        timestamp: new Date().toISOString(),
      };

      // Non-blocking fire-and-forget
      fetch(`${Config.API_BASE_URL}api/mobile/app-update-log`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }).catch(err => {
        console.warn('[UpdateService] Failed to log status:', err.message);
      });
    } catch (error) {
      console.warn('[UpdateService] Error in logUpdateStatus:', error);
    }
  }

  /**
   * Clear cached config (for testing/debugging)
   */
  async clearCache() {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.LAST_CHECK_TIME,
        STORAGE_KEYS.LAST_CONFIG,
        STORAGE_KEYS.LAST_UPDATE_BUNDLE,
      ]);
      this.lastCheckTime = 0;
      this.currentConfig = null;
    } catch (error) {
      console.error('[UpdateService] Error clearing cache:', error);
    }
  }
}

// Export singleton instance
export default new UpdateService();
