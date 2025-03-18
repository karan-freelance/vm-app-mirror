import AsyncStorage from '@react-native-async-storage/async-storage';
import {label} from '@configs/label';

const saveToken = async token => {
  try {
    await AsyncStorage.setItem(label.authToken, token);
    // console.log('Token saved successfully!');
  } catch (error) {
    console.error('Error saving token:', error);
  }
};

const saveStorageData = async (name, data) => {
  try {
    // Check if the data is an array or object
    const valueToStore =
      Array.isArray(data) || typeof data === 'object'
        ? JSON.stringify(data)
        : String(data);

    await AsyncStorage.setItem(name, valueToStore);
  } catch (error) {
    console.error('Error saving data:', error);
  }
};
const getStorageData = async name => {
  try {
    const storedData = await AsyncStorage.getItem(name);
    if (storedData) {
      try {
        // Attempt to parse JSON
        return JSON.parse(storedData);
      } catch {
        // Return raw data if parsing fails (not JSON)
        return storedData;
      }
    }
  } catch (error) {
    console.error('Error retrieving data:', error);
  }
};
const getToken = async () => {
  try {
    const token = await getStorageData(label.authToken);
    if (token !== null) {
      return token;
    }
  } catch (error) {
    console.error('Error retrieving token:', error);
  }
};

const removeToken = async () => {
  try {
    await AsyncStorage.removeItem(label.authToken);
    // console.log('Token removed successfully!');
  } catch (error) {
    console.error('Error removing token:', error);
  }
};
const removeStorageData = async name => {
  try {
    await AsyncStorage.removeItem(name);
  } catch (error) {
    console.error('Error removing data:', error);
  }
};
const AllSignupremoveStorage = async name => {
  try {
    await AsyncStorage.removeItem('authid');
    await AsyncStorage.removeItem('signup_mobile_no');
    await AsyncStorage.removeItem('signUpStep');
    await AsyncStorage.removeItem('software_type_id');
    await AsyncStorage.removeItem('software_type');
    await AsyncStorage.removeItem('step1_data');
    await AsyncStorage.removeItem('step2_data');
    await AsyncStorage.removeItem('plan_id');
    await AsyncStorage.removeItem('isYearly');
    await AsyncStorage.removeItem('cartItems');
  } catch (error) {
    console.error('Error removing data:', error);
  }
};

export {
  saveToken,
  getToken,
  removeToken,
  saveStorageData,
  getStorageData,
  removeStorageData,
  AllSignupremoveStorage,
};
