import api from '@configs/api';

const BASE = 'setting/history-form-master';

export const getHistoryFormGroups = async (params = {}) => {
  try {
    // Use URL + query string so enabled_only always reaches the server (avoids param stripping)
    const url =
      params.enabled_only === 1 || params.enabled_only === '1'
        ? `${BASE}?enabled_only=1`
        : BASE;
    const response = await api.get(url, {});
    return response;
  } catch (error) {
    console.error('Error fetching history form groups:', error);
    throw error;
  }
};

/** Save enable/disable for each group. payload: { groups: [ { id, status: 0|1 }, ... ] } */
export const saveHistoryFormGroupVisibility = async payload => {
  try {
    const response = await api.post(`${BASE}/visibility`, payload);
    return response;
  } catch (error) {
    console.error('Error saving history form group visibility:', error);
    throw error;
  }
};

export const getHistoryFormGroupById = async id => {
  try {
    const response = await api.get(`${BASE}/${id}`);
    return response;
  } catch (error) {
    console.error('Error fetching history form group:', error);
    throw error;
  }
};

function toFormData(payload) {
  const form = new FormData();
  form.append('title', payload.title ?? '');
  form.append('status', String(payload.status ?? 1));
  form.append('sort_order', String(payload.sort_order ?? 0));
  form.append('add_notes', String(payload.add_notes ?? 0));
  form.append('questions', JSON.stringify(payload.questions ?? []));
  return form;
}

export const createHistoryFormGroup = async payload => {
  try {
    const response = await api.post(BASE, toFormData(payload));
    return response;
  } catch (error) {
    console.error('Error creating history form group:', error);
    throw error;
  }
};

export const updateHistoryFormGroup = async (id, payload) => {
  try {
    const response = await api.post(`${BASE}/${id}`, toFormData(payload));
    return response;
  } catch (error) {
    console.error('Error updating history form group:', error);
    throw error;
  }
};

export const deleteHistoryFormGroup = async id => {
  try {
    const response = await api.delete(`${BASE}/${id}`);
    return response;
  } catch (error) {
    console.error('Error deleting history form group:', error);
    throw error;
  }
};
