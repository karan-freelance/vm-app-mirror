import Toast from 'react-native-toast-message';

/**
 * Display a toast notification.
 *
 * @param {'success' | 'error' | 'warning'} type - The type of the toast.
 * @param {string} title - The title of the toast message.
 * @param {string} message - The message body of the toast.
 */

export const showToast = (type, title, message) => {
  Toast.show({
    type,
    text1: title,
    text2: message,
    position: 'top', // You can change this to 'bottom' or 'center'
    visibilityTime: 3000, // Toast duration in milliseconds
    autoHide: true, // Automatically hide the toast
  });
};

// Specific functions for each type of toast
export const AlertSuccess = (title, message) => {
  showToast('success', title, message);
};

export const AlertError = (title, message) => {
  showToast('error', title, message);
};

export const AlertWarning = (title, message) => {
  showToast('warning', title, message);
};
