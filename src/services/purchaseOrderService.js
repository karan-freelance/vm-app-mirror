import api from '@configs/api';

const BASE_URL = 'purchase-order';

/**
 * Purchase Order API Service
 */

export const getPurchaseOrders = async (filters = {}) => {
  try {
    const response = await api.get(`${BASE_URL}`, {params: filters});
    return response;
  } catch (error) {
    console.error('Error fetching purchase orders:', error);
    throw error;
  }
};

export const getPurchaseOrderById = async id => {
  try {
    const response = await api.get(`${BASE_URL}/${id}`);
    return response;
  } catch (error) {
    console.error('Error fetching purchase order:', error);
    throw error;
  }
};

export const createPurchaseOrder = async data => {
  try {
    const response = await api.post(`${BASE_URL}`, data);
    return response;
  } catch (error) {
    console.error('Error creating purchase order:', error);
    throw error;
  }
};

export const updatePurchaseOrder = async (id, data) => {
  try {
    const response = await api.post(`${BASE_URL}/${id}`, data);
    return response;
  } catch (error) {
    console.error('Error updating purchase order:', error);
    throw error;
  }
};

export const deletePurchaseOrder = async id => {
  try {
    const response = await api.delete(`${BASE_URL}/${id}`);
    return response;
  } catch (error) {
    console.error('Error deleting purchase order:', error);
    throw error;
  }
};

export const getPrefillForBill = async id => {
  try {
    const response = await api.get(`${BASE_URL}/${id}/prefill`);
    return response;
  } catch (error) {
    console.error('Error fetching PO prefill:', error);
    throw error;
  }
};

export const createBillFromPO = async id => {
  try {
    const response = await api.post(`${BASE_URL}/${id}/create-bill`);
    return response;
  } catch (error) {
    console.error('Error creating bill from PO:', error);
    throw error;
  }
};

export const getBillByPO = async id => {
  try {
    const response = await api.get(`${BASE_URL}/${id}/bill`);
    return response;
  } catch (error) {
    console.error('Error fetching bill by PO:', error);
    throw error;
  }
};
