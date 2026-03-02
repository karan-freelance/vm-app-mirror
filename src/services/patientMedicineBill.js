import api from '@configs/api';

export const createPatientMedicineBill = async data => {
  try {
    const response = await api.post('patient/medicine-bill', data);
    return response;
  } catch (error) {
    console.error('Error create Medicine Bill:', error);
    throw error;
  }
};

export const updatePatientMedicineBill = async (id, data) => {
  try {
    const response = await api.post(`patient/medicine-bill/${id}`, data);
    return response;
  } catch (error) {
    console.error('Error updating Medicine Bill:', error);
    throw error;
  }
};

export const getPatientMedicineBillById = async id => {
  try {
    const response = await api.get(`patient/medicine-bill/${id}`);
    return response;
  } catch (error) {
    console.error('Error fetching Medicine Bill by ID:', error);
    throw error;
  }
};
