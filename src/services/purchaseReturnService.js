import api from '@configs/api';

const BASE_URL = 'purchase-return';

export const getPurchaseReturns = async (filters = {}) => {
  try {
    const response = await api.get(`${BASE_URL}`, {params: filters});
    return response;
  } catch (error) {
    console.error('Error fetching purchase returns:', error);
    throw error;
  }
};

export const getPurchaseReturnById = async id => {
  try {
    const response = await api.get(`${BASE_URL}/${id}`);
    return response;
  } catch (error) {
    console.error('Error fetching purchase return:', error);
    throw error;
  }
};

export const getItemDetails = async (purchaseBillId, purchaseBillItemId) => {
  try {
    const billId = purchaseBillId != null ? Number(purchaseBillId) : null;
    const itemId = purchaseBillItemId != null ? Number(purchaseBillItemId) : null;
    if (!billId || !itemId) {
      throw new Error('purchase_bill_id and purchase_bill_item_id are required');
    }
    const response = await api.get(`${BASE_URL}/item-details`, {
      purchase_bill_id: billId,
      purchase_bill_item_id: itemId,
    });
    return response;
  } catch (error) {
    console.error('Error fetching item details:', error);
    throw error;
  }
};

export const processItemReturn = async data => {
  try {
    const payload = {
      purchase_bill_id: data.purchase_bill_id != null ? Number(data.purchase_bill_id) : null,
      purchase_bill_item_id: data.purchase_bill_item_id != null ? Number(data.purchase_bill_item_id) : null,
      new_qty: data.new_qty,
      reason: data.reason,
      remark: data.remark || null,
    };
    if (!payload.purchase_bill_id || !payload.purchase_bill_item_id) {
      throw new Error('purchase_bill_id and purchase_bill_item_id are required');
    }
    const response = await api.post(`${BASE_URL}/item-action`, payload);
    return response;
  } catch (error) {
    console.error('Error processing item return:', error);
    throw error;
  }
};

export const getReturnsByBill = async billId => {
  try {
    const response = await api.get(`${BASE_URL}/by-bill/${billId}`);
    return response;
  } catch (error) {
    console.error('Error fetching returns by bill:', error);
    throw error;
  }
};
