import { Platform } from 'react-native';
import OtpVerify from 'react-native-otp-verify';

/**
 * Returns the app hash required for SMS Retriever API OTP SMS format.
 * Use this value in backend/SMS sender: SMS must end with this 11-character hash.
 * Format: "<#> Your OTP is 123456\n<APP_HASH>"
 * Android only; on iOS returns null.
 * @returns {Promise<string|null>} First app hash string, or null on iOS / on error
 */
export default function getAppHashForOtp() {
  if (Platform.OS !== 'android') {
    return Promise.resolve(null);
  }
  return OtpVerify.getHash()
    .then(hashList => (hashList && hashList.length > 0 ? hashList[0] : null))
    .catch(() => null);
}
