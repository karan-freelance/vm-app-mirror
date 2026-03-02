import api from '@configs/api';
const BASE_URL = 'patient/visit';
export const createVisit = async data => {
  try {
    const response = await api.post(`${BASE_URL}`, data);
    return response;
  } catch (error) {
    console.error('Error create Patient Visit:', error);
    throw error;
  }
};

export const getVisitList = async id => {
  try {
    const response = await api.get(`${BASE_URL}/list/${id}`);
    return response;
  } catch (error) {
    console.error('Error fetching Patient Visit List:', error);
    throw error;
  }
};

export const getVisitById = async (id, params = {}) => {
  try {
    const response = await api.get(`${BASE_URL}/${id}`, params);
    return response;
  } catch (error) {
    console.error('Error fetching visit by ID:', error);
    throw error;
  }
};

export const getVisitDetail = async (id, params = {}) => {
  try {
    const response = await api.get(`${BASE_URL}/detail/${id}`, params);
    return response;
  } catch (error) {
    console.error('Error fetching visit by ID:', error);
    throw error;
  }
};

export const updateVisit = async (id, data) => {
  try {
    const response = await api.post(`${BASE_URL}/${id}`, data);
    return response;
  } catch (error) {
    console.error('Error updating visit:', error);
    throw error;
  }
};

export const deleteVisit = async id => {
  try {
    const response = await api.delete(`${BASE_URL}/${id}`);
    return response;
  } catch (error) {
    console.error('Error deleting visit:', error);
    throw error;
  }
};
