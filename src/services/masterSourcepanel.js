import api from '@configs/api';

export const getSourcepanel = async (params = {}) => {
  try {
    const response = await api.get(`setting/source-panel`, params);
    return response;
  } catch (error) {
    console.error('Error fetching Sourcepanel:', error);
    throw error;
  }
};

export const getMasterSourcepanelPageSetting = async (params = {}) => {
  try {
    const response = await api.get(`setting/source-panel/page-setting`, params);
    return response;
  } catch (error) {
    console.error('Error fetching Sourcepanel:', error);
    throw error;
  }
};

export const deleteSourcepanel = async id => {
  try {
    const response = await api.delete(`setting/source-panel/${id}`);
    return response;
  } catch (error) {
    console.error('Error deleting Sourcepanel:', error);
    throw error;
  }
};

export const createSourcepanel = async data => {
  try {
    const response = await api.post(`setting/source-panel`, data);
    return response;
  } catch (error) {
    console.error('Error creating Sourcepanel:', error);
    throw error;
  }
};

export const updateSourcepanel = async (id, data) => {
  try {
    const response = await api.post(`setting/source-panel/${id}`, data);
    return response;
  } catch (error) {
    console.error('Error updating Sourcepanel:', error);
    throw error;
  }
};
