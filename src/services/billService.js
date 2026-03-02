// Service file for bill API calls
import api from '@configs/api';

export const getBills = async (params = {}) => {
  try {
    const response = await api.get('/invoice', {params});
    return response;
  } catch (error) {
    throw error;
  }
};

export const getBillPageSetting = async (params = {}) => {
  try {
    const response = await api.get(`invoice/page-setting`, params);
    return response;
  } catch (error) {
    console.error('Error fetching invoice/page-setting:', error);
    throw error;
  }
};

export const createBill = async billData => {
  try {
    const response = await api.post('/invoice', billData);
    return response;
  } catch (error) {
    throw error;
  }
};

export const createRefund = async refundData => {
  try {
    const response = await api.post('/invoice/refund', refundData);
    return response;
  } catch (error) {
    throw error;
  }
};

export const updateBill = async (id, billData) => {
  try {
    const response = await api.put(`/invoice/${id}`, billData);
    return response;
  } catch (error) {
    throw error;
  }
};

export const CancelBill = async id => {
  try {
    const response = await api.post(`/invoice/cancel/${id}`);
    return response;
  } catch (error) {
    throw error;
  }
};

export const deleteBill = async id => {
  try {
    const response = await api.delete(`/invoice/${id}`);
    return response;
  } catch (error) {
    throw error;
  }
};

export const getBillById = async id => {
  try {
    const response = await api.get(`/invoice/${id}`);
    return response;
  } catch (error) {
    throw error;
  }
};
