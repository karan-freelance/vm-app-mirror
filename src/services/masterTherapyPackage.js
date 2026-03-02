import api from '@configs/api';

export const getTherapyPackage = async (params = {}) => {
  try {
    const response = await api.get(`setting/therapy-package`, params);
    return response;
  } catch (error) {
    console.error('Error fetching therapy-package:', error);
    throw error;
  }
};
export const deleteTherapyPackage = async id => {
  try {
    const response = await api.delete(`setting/therapy-package/${id}`);
    return response;
  } catch (error) {
    console.error('Error deleting therapy-package:', error);
    throw error;
  }
};
export const createTherapyPackage = async data => {
  try {
    const response = await api.post(`setting/therapy-package`, data);
    return response;
  } catch (error) {
    console.error('Error creating therapy-package:', error);
    throw error;
  }
};
export const updateTherapyPackage = async (id, data) => {
  try {
    const response = await api.post(`setting/therapy-package/${id}`, data);
    return response;
  } catch (error) {
    console.error('Error updating therapy-package:', error);
    throw error;
  }
};
