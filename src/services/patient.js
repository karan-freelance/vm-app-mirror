import api from '@configs/api';

export const createPatient = async data => {
  try {
    const response = await api.post('patient', data);
    return response;
  } catch (error) {
    console.error('Error create Patient:', error);
    throw error;
  }
};

export const updatePatient = async (id, data) => {
  try {
    const response = await api.post(`patient/${id}`, data);
    return response;
  } catch (error) {
    console.error('Error updating Patient:', error);
    throw error;
  }
};

export const getPatientById = async id => {
  try {
    const response = await api.get(`patient/${id}`);
    return response;
  } catch (error) {
    console.error('Error fetching Patient by ID:', error);
    throw error;
  }
};

export const getAllPatientByBranch = async (params = {}) => {
  try {
    const response = await api.get(`patient`, {params});
    return response;
  } catch (error) {
    console.error('Error fetching patients by branch:', error);
    throw error;
  }
};

export const searchPatient = async (params = {}) => {
  try {
    // console.log('Searching patients with params:', params);
    const response = await api.get(`patient/search`, params);
    return response;
  } catch (error) {
    console.error('Error searching patients:', error);
    throw error;
  }
};

export const getWaitingList = async (params = {}) => {
  try {
    const response = await api.post(`patient/waiting/list`, params);
    return response;
  } catch (error) {
    console.error('Error fetching WaitingList:', error);
    throw error;
  }
};

export const getFollowupList = async (params = {}) => {
  try {
    const response = await api.get(`patient/visit/followup-list`, params);
    return response;
  } catch (error) {
    console.error('Error fetching followup:', error);
    throw error;
  }
};

export const getAdviceTherapyList = async (params = {}) => {
  try {
    const response = await api.get(`patient/therapy/adviced`, params);
    return response;
  } catch (error) {
    console.error('Error fetching advice therapies:', error);
    throw error;
  }
};

export const getTherapyList = async (params = {}) => {
  try {
    const response = await api.get(`patient/therapy/list`, params);
    return response;
  } catch (error) {
    console.error('Error fetching advice therapies:', error);
    throw error;
  }
};

export const addPatientToWaitingList = async data => {
  try {
    console.log('Adding patient to waiting list:', data);
    const response = await api.post(`patient/waiting/save`, data);
    return response;
  } catch (error) {
    // console.error('Error adding patient to WaitingList save:', error);
    throw error;
  }
};

export const saveFollowupRemark = async data => {
  try {
    const response = await api.post(`patient/follow-up-remarks/insert`, data);
    return response;
  } catch (error) {
    throw error;
  }
};

export const deletePatient = async id => {
  try {
    const response = await api.delete(`patient/${id}`);
    return response;
  } catch (error) {
    console.error('Error deleting patient:', error);
    throw error;
  }
};
export const deleteWaitingList = async id => {
  try {
    const response = await api.delete(`patient/waiting/delete/${id}`);
    return response;
  } catch (error) {
    console.error('Error deleting patient from WaitingList:', error);
    throw error;
  }
};
