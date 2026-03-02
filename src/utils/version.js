/**
 * version.js
 *
 * Utilities for version comparison and validation.
 * Supports semantic versioning (semver) with build numbers.
 *
 * Format: MAJOR.MINOR.PATCH (e.g., 1.4.2)
 * Build Number: Integer (e.g., 142)
 */

/**
 * Parse version string into components
 * @param {string} version - Version string (e.g., "1.4.2")
 * @returns {object} - { major, minor, patch }
 */
export const parseVersion = version => {
  if (!version || typeof version !== 'string') {
    return {major: 0, minor: 0, patch: 0};
  }

  const parts = version.split('.').map(part => {
    const num = parseInt(part, 10);
    return isNaN(num) ? 0 : num;
  });

  return {
    major: parts[0] || 0,
    minor: parts[1] || 0,
    patch: parts[2] || 0,
  };
};

/**
 * Compare two version strings
 * @param {string} version1 - First version
 * @param {string} version2 - Second version
 * @returns {number} - -1 if v1 < v2, 0 if equal, 1 if v1 > v2
 */
export const compareVersions = (version1, version2) => {
  const v1 = parseVersion(version1);
  const v2 = parseVersion(version2);

  // Compare major
  if (v1.major !== v2.major) {
    return v1.major > v2.major ? 1 : -1;
  }

  // Compare minor
  if (v1.minor !== v2.minor) {
    return v1.minor > v2.minor ? 1 : -1;
  }

  // Compare patch
  if (v1.patch !== v2.patch) {
    return v1.patch > v2.patch ? 1 : -1;
  }

  return 0;
};

/**
 * Check if version1 is less than version2
 * @param {string} version1
 * @param {string} version2
 * @returns {boolean}
 */
export const isVersionLessThan = (version1, version2) => {
  return compareVersions(version1, version2) < 0;
};

/**
 * Check if version1 is greater than version2
 * @param {string} version1
 * @param {string} version2
 * @returns {boolean}
 */
export const isVersionGreaterThan = (version1, version2) => {
  return compareVersions(version1, version2) > 0;
};

/**
 * Check if version1 equals version2
 * @param {string} version1
 * @param {string} version2
 * @returns {boolean}
 */
export const isVersionEqual = (version1, version2) => {
  return compareVersions(version1, version2) === 0;
};

/**
 * Check if version1 is greater than or equal to version2
 * @param {string} version1
 * @param {string} version2
 * @returns {boolean}
 */
export const isVersionGreaterThanOrEqual = (version1, version2) => {
  return compareVersions(version1, version2) >= 0;
};

/**
 * Check if version1 is less than or equal to version2
 * @param {string} version1
 * @param {string} version2
 * @returns {boolean}
 */
export const isVersionLessThanOrEqual = (version1, version2) => {
  return compareVersions(version1, version2) <= 0;
};

/**
 * Validate version string format
 * @param {string} version
 * @returns {boolean}
 */
export const isValidVersion = version => {
  if (!version || typeof version !== 'string') {
    return false;
  }

  const regex = /^\d+\.\d+\.\d+$/;
  return regex.test(version);
};

/**
 * Compare build numbers
 * @param {string|number} build1
 * @param {string|number} build2
 * @returns {number} - -1 if b1 < b2, 0 if equal, 1 if b1 > b2
 */
export const compareBuildNumbers = (build1, build2) => {
  const b1 = parseInt(build1, 10) || 0;
  const b2 = parseInt(build2, 10) || 0;

  if (b1 < b2) return -1;
  if (b1 > b2) return 1;
  return 0;
};

/**
 * Format version for display
 * @param {string} version
 * @param {string|number} buildNumber - Optional build number
 * @returns {string}
 */
export const formatVersion = (version, buildNumber = null) => {
  if (!version) return 'Unknown';

  if (buildNumber) {
    return `${version} (${buildNumber})`;
  }

  return version;
};

/**
 * Get version info object
 * @param {string} version
 * @param {string|number} buildNumber
 * @returns {object}
 */
export const getVersionInfo = (version, buildNumber) => {
  return {
    version,
    buildNumber: buildNumber ? parseInt(buildNumber, 10) : null,
    displayVersion: formatVersion(version, buildNumber),
    isValid: isValidVersion(version),
    ...parseVersion(version),
  };
};

/**
 * Check if update is required based on min version
 * @param {string} currentVersion
 * @param {string} minRequiredVersion
 * @returns {boolean}
 */
export const isUpdateRequired = (currentVersion, minRequiredVersion) => {
  if (!minRequiredVersion) return false;
  return isVersionLessThan(currentVersion, minRequiredVersion);
};

/**
 * Check if new version is available
 * @param {string} currentVersion
 * @param {string} latestVersion
 * @returns {boolean}
 */
export const isNewVersionAvailable = (currentVersion, latestVersion) => {
  if (!latestVersion) return false;
  return isVersionLessThan(currentVersion, latestVersion);
};

export default {
  parseVersion,
  compareVersions,
  isVersionLessThan,
  isVersionGreaterThan,
  isVersionEqual,
  isVersionGreaterThanOrEqual,
  isVersionLessThanOrEqual,
  isValidVersion,
  compareBuildNumbers,
  formatVersion,
  getVersionInfo,
  isUpdateRequired,
  isNewVersionAvailable,
};
