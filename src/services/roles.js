import api from '@configs/api';

export const GetRoles = async () => {
  try {
    const response = await api.get(`setting/role`);
    return response;
  } catch (error) {
    console.error('Error creating role:', error);
    throw error;
  }
};
export const GetAllRoles = async () => {
  try {
    const response = await api.get(`setting/role/all`);
    return response;
  } catch (error) {
    console.error('Error creating role:', error);
    throw error;
  }
};
export const createRole = async data => {
  try {
    const response = await api.post(`setting/role`, data);
    return response;
  } catch (error) {
    console.error('Error creating role:', error);
    throw error;
  }
};

export const updateRole = async (id, data) => {
  try {
    const response = await api.post(`setting/role/${id}`, data);
    return response;
  } catch (error) {
    console.error('Error updating role:', error);
    throw error;
  }
};
export const deleteRole = async id => {
  try {
    const response = await api.delete(`setting/role/${id}`);
    return response;
  } catch (error) {
    console.error('Error deleting role:', error);
    throw error;
  }
};
