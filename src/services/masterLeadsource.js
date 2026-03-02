import api from '@configs/api';

export const getMasterLeadSource = async (params = {}) => {
  try {
    const response = await api.get(`setting/lead-source`, params);
    return response;
  } catch (error) {
    console.error('Error fetching LeadSource:', error);
    throw error;
  }
};

export const deleteLeadSource = async id => {
  try {
    const response = await api.delete(`setting/lead-source/${id}`);
    return response;
  } catch (error) {
    console.error('Error deleting LeadSource:', error);
    throw error;
  }
};

export const createLeadSource = async data => {
  try {
    const response = await api.post(`setting/lead-source`, data);
    return response;
  } catch (error) {
    console.error('Error creating LeadSource:', error);
    throw error;
  }
};

export const updateLeadSource = async (id, data) => {
  try {
    const response = await api.post(`setting/lead-source/${id}`, data);
    return response;
  } catch (error) {
    console.error('Error updating LeadSource:', error);
    throw error;
  }
};
