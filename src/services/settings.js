import api from '@configs/api';

export const getUniqueIdSettings = async () => {
  try {
    const response = await api.get('setting/unique-number');
    return response;
  } catch (error) {
    console.error('Error fetching unique ID settings:', error);
    throw error;
  }
};

export const getUniqueIdSettingsByType = async types => {
  try {
    const response = await api.post('setting/unique-number/detail', {
      type: types,
    });
    return response;
  } catch (error) {
    console.error('Error fetching unique ID settings:', error);
    throw error;
  }
};

export const updateUniqueIdSettings = async settings => {
  try {
    const response = await api.post('setting/unique-number', settings);
    return response;
  } catch (error) {
    console.error('Error updating unique ID settings:', error);
    throw error;
  }
};
