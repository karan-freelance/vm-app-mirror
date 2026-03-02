import api from '@configs/api';

export const getTherapyCategory = async (params = {}) => {
  try {
    const response = await api.get(`setting/therapy-category`, params);
    return response;
  } catch (error) {
    console.error('Error fetching therapy category:', error);
    throw error;
  }
};

export const deleteTherapycat = async id => {
  try {
    const response = await api.delete(`setting/therapy-category/${id}`);
    return response;
  } catch (error) {
    console.error('Error deleting therapy category:', error);
    throw error;
  }
};

export const createTherapycat = async data => {
  try {
    const response = await api.post(`setting/therapy-category`, data);
    return response;
  } catch (error) {
    console.error('Error creating therapy category:', error);
    throw error;
  }
};

export const updateTherapycat = async (id, data) => {
  try {
    const response = await api.post(`setting/therapy-category/${id}`, data);
    return response;
  } catch (error) {
    console.error('Error updating therapy category:', error);
    throw error;
  }
};

export const getTherapyRoom = async (params = {}) => {
  try {
    const response = await api.get(`setting/therapy-room`, params);
    return response;
  } catch (error) {
    console.error('Error fetching therapy room:', error);
    throw error;
  }
};

export const deleteTherapyRoom = async id => {
  try {
    const response = await api.delete(`setting/therapy-room/${id}`);
    return response;
  } catch (error) {
    console.error('Error deleting therapy room:', error);
    throw error;
  }
};

export const createTherapyRoom = async data => {
  try {
    const response = await api.post(`setting/therapy-room`, data);
    return response;
  } catch (error) {
    console.error('Error creating therapy room:', error);
    throw error;
  }
};

export const updateTherapyRoom = async (id, data) => {
  try {
    const response = await api.post(`setting/therapy-room/${id}`, data);
    return response;
  } catch (error) {
    console.error('Error updating therapy room:', error);
    throw error;
  }
};

export const getTherapy = async (params = {}) => {
  try {
    const response = await api.get(`setting/therapy`, params);
    return response;
  } catch (error) {
    console.error('Error fetching therapy:', error);
    throw error;
  }
};
export const getMasterTherapyPageSetting = async (params = {}) => {
  try {
    const response = await api.get(`setting/therapy/page-setting`, params);
    return response;
  } catch (error) {
    console.error('Error fetching therapy:', error);
    throw error;
  }
};
export const deleteTherapy = async id => {
  try {
    const response = await api.delete(`setting/therapy/${id}`);
    return response;
  } catch (error) {
    console.error('Error deleting therapy:', error);
    throw error;
  }
};
export const createTherapy = async data => {
  try {
    const response = await api.post(`setting/therapy`, data);
    return response;
  } catch (error) {
    console.error('Error creating therapy:', error);
    throw error;
  }
};
export const updateTherapy = async (id, data) => {
  try {
    const response = await api.post(`setting/therapy/${id}`, data);
    return response;
  } catch (error) {
    console.error('Error updating therapy:', error);
    throw error;
  }
};
