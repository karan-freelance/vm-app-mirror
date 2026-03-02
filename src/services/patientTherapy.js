import api from '@configs/api';

export const createPatientTherapy = async data => {
  try {
    const response = await api.post('patient/therapy', data);
    return response;
  } catch (error) {
    console.error('Error create Patient therapy:', error);
    throw error;
  }
};

export const updatePatientTherapy = async (id, data) => {
  try {
    const response = await api.post(`patient/therapy/${id}`, data);
    return response;
  } catch (error) {
    console.error('Error updating Patient:', error);
    throw error;
  }
};

export const getPatientTherapyById = async id => {
  try {
    const response = await api.get(`patient/therapy/${id}`);
    return response;
  } catch (error) {
    console.error('Error fetching Patient therapy by ID:', error);
    throw error;
  }
};
