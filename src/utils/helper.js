import {AlertError} from '@configs/alert';
import api from '@configs/api';
import Routes from '@configs/Routes';
import {Alert, Linking} from 'react-native';

export const limitText = (text = '', limit = 20, fallback = '') => {
  if (!text) return fallback;
  return text.length > limit ? text.substring(0, limit - 3) + '...' : text;
};
export const currentDate = () => {
  const date = new Date();
  return date.toISOString().split('T')[0]; // Returns date in YYYY-MM-DD format
};

export const currentTime = format => {
  const date = new Date();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  if (format === 'HH:mm') {
    return `${hours}:${minutes}`;
  }
  return `${hours}:${minutes}`;
};

export const convertTo24Hour = time => {
  if (!time) return '';

  // If already in 24-hour format (HH:MM), return as is
  if (/^\d{2}:\d{2}$/.test(time)) {
    return time;
  }

  // If in 12-hour format with AM/PM
  const timeStr = time.toString().trim();
  const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);

  if (match) {
    let hours = Number.parseInt(match[1], 10);
    const minutes = match[2];
    const period = match[3].toUpperCase();

    if (period === 'PM' && hours !== 12) {
      hours += 12;
    } else if (period === 'AM' && hours === 12) {
      hours = 0;
    }

    return `${hours.toString().padStart(2, '0')}:${minutes}`;
  }

  return time;
};

export const addMinutes = (time, minsToAdd) => {
  if (!time) return '';
  const [h, m] = time.split(':').map(n => parseInt(n, 10));
  if (isNaN(h) || isNaN(m)) return '';

  const base = new Date();
  base.setHours(h, m, 0, 0);
  base.setMinutes(base.getMinutes() + Number(minsToAdd || 0));

  let hours = base.getHours();
  const minutes = base.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12; // convert 0 → 12, 13 → 1, etc.
  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  return `${hh}:${mm} ${ampm}`;
};

export const convertDateFormat = dateString => {
  if (!dateString) return '';

  try {
    // Parse the date from DD/MM/YYYY format
    const [day, month, year] = dateString.split('/');

    // Validate the parts
    if (!day || !month || !year) return '';

    // Create a proper date string in YYYY-MM-DD format
    const formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(
      2,
      '0',
    )}`;

    // Validate the date is actually valid
    const testDate = new Date(formattedDate);
    if (isNaN(testDate.getTime())) return '';

    return formattedDate;
  } catch (error) {
    console.error('Error converting date format:', error);
    return '';
  }
};

export const formatDate = d => {
  if (!d) return '';
  try {
    // Parse the date from DD/MM/YYYY format
    const [year, month, day] = d.split('-');

    // Validate the parts
    if (!year || !month || !day) return '';

    // Create a proper date string in YYYY-MM-DD format
    return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
  } catch (error) {
    console.error('Error converting date format:', error);
    return '';
  }
};

export const calculateDiscountAmount = (subtotal, discount) => {
  const _subtotal = parseFloat(subtotal) || 0;
  const _discount = discount ?? 0;

  if (typeof _discount === 'string' && _discount.includes('%')) {
    const percent = parseFloat(_discount.replace('%', '')) || 0;
    return Number(((_subtotal * percent) / 100).toFixed(2));
  }

  return Number(parseFloat(_discount).toFixed(2));
};

export const calculateAge = dob => {
  if (!dob) return '';
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age.toString();
};
export const toStr = v => (v === null || v === undefined ? '' : String(v));

export const prepareDropdownData = (data = []) => {
  return data.map(item => ({
    ...item,
    id: String(item.id),
  }));
};

export const handlePrint = async (type, id, navigate) => {
  try {
    if (navigate) {
      navigate(Routes.PrintScreen, {
        type,
        id,
      });
      return;
    }
    const res = await api.get(`generate-print/${type}`, {id: id});
    const url = res?.data?.url;
    if (!url) throw new Error('Failed to get preview URL');
    Linking.openURL(url);
  } catch (e) {
    AlertError('Error', e?.message || 'Failed to open preview');
  }
};

export const getInitials = name => {
  if (!name) return '';
  const words = name.split(' ');
  if (words.length === 1) {
    return name.substring(0, 2).toUpperCase();
  } else {
    return (words[0][0] + (words[1] ? words[1][0] : '')).toUpperCase();
  }
};

export const isBlank = v => !String(v ?? '').trim();

export const confirmAsync = ({
  title,
  message,
  confirmText = 'Yes',
  cancelText = 'Cancel',
}) =>
  new Promise(resolve => {
    Alert.alert(
      title,
      message,
      [
        {text: cancelText, style: 'cancel', onPress: () => resolve(false)},
        {text: confirmText, style: 'destructive', onPress: () => resolve(true)},
      ],
      {cancelable: true},
    );
  });

export const runConfirmations = async (values, rules = []) => {
  for (const rule of rules) {
    const shouldAsk = rule.when(values);
    if (!shouldAsk) continue;

    const ok = await confirmAsync(rule.alert);
    if (!ok) return false; // stop submit
  }
  return true;
};

export const generateId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;
