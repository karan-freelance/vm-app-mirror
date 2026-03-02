import api from '@configs/api';

const BASE_URL = 'inventory';

/**
 * Inventory API Service
 * Integrates with backend Inventory management endpoints
 */

// ============= MEDICINE STOCK ENDPOINTS =============

/**
 * Get all medicines with stock information
 * @param {Object} filters - Optional filters {search, low_stock, branch_id, sort_by}
 */
export const getMedicineStock = async (filters = {}) => {
  try {
    console.log('Fetching medicine stock with filters:', filters);
    const response = await api.get(`${BASE_URL}/medicine-stock`, {
      params: filters,
    });
    return response;
  } catch (error) {
    console.error('Error fetching medicine stock:', error);
    throw error;
  }
};

/**
 * Get detailed information about a specific medicine including batches
 * @param {number} medicineId - Medicine Pack ID
 */
export const getMedicineDetails = async medicineId => {
  try {
    console.log(`Fetching details for medicine: ${medicineId}`);
    const response = await api.get(
      `${BASE_URL}/medicine-stock/${medicineId}/details`,
    );
    return response;
  } catch (error) {
    console.error('Error fetching medicine details:', error);
    throw error;
  }
};

export const getMedicineDetailsByCompany = async (
  medicineCompanyId,
  medicine_id,
) => {
  try {
    // console.log(`Fetching details for medicine: ${medicineCompanyId}`);
    const response = await api.get(
      `${BASE_URL}/medicine/company/${medicineCompanyId}/${medicine_id}/details`,
    );
    return response;
  } catch (error) {
    console.error('Error fetching medicine details:', error);
    throw error;
  }
};

/**
 * Search medicines by name or code
 * @param {string} query - Search query
 * @param {Object} filters - Optional filters {branch_id}
 */
export const searchMedicines = async (query, filters = {}) => {
  try {
    console.log(`Searching medicines with query: ${query}`);
    const response = await api.get(`${BASE_URL}/medicine-stock/search`, {
      params: {
        q: query,
        ...filters,
      },
    });
    return response;
  } catch (error) {
    console.error('Error searching medicines:', error);
    throw error;
  }
};

/**
 * Get all medicines with low stock
 * @param {Object} filters - Optional filters {branch_id}
 */
export const getLowStockMedicines = async (filters = {}) => {
  try {
    console.log('Fetching low stock medicines');
    const response = await api.get(`${BASE_URL}/low-stock`, {
      params: filters,
    });
    return response;
  } catch (error) {
    console.error('Error fetching low stock medicines:', error);
    throw error;
  }
};

/**
 * Get batch-wise stock for a medicine (medicine_pack_id)
 * @param {number} medicinePackId - Medicine Pack ID
 */
export const getMedicineBatchStock = async medicinePackId => {
  try {
    const response = await api.get(
      `${BASE_URL}/medicine/${medicinePackId}/batches-stock`,
    );
    return response;
  } catch (error) {
    console.error('Error fetching medicine batch stock:', error);
    throw error;
  }
};

/**
 * Adjust stock for a batch
 * @param {Object} payload - {medicine_pack_id, batch_id, change, reason?, remark?}
 */
export const adjustMedicineBatchStock = async payload => {
  try {
    const response = await api.post(
      `${BASE_URL}/medicine-stock/adjust`,
      payload,
    );
    return response;
  } catch (error) {
    console.error('Error adjusting medicine batch stock:', error);
    throw error;
  }
};

/**
 * Get stock values batch-wise with filters
 * @param {Object} filters - Optional filters {medicine_id, medicine_type_id, company_id, page, per_page}
 */
export const getStockValues = async (filters = {}) => {
  try {
    const response = await api.get(`${BASE_URL}/stock-values`, {
      params: filters,
    });
    return response;
  } catch (error) {
    console.error('Error fetching stock values:', error);
    throw error;
  }
};

/**
 * Get batches for a specific medicine
 * @param {number} medicineId - Medicine ID
 * @param {Object} filters - Optional filters {branch_id}
 */
export const getMedicineBatches = async (medicineId, filters = {}) => {
  try {
    const response = await api.get(`${BASE_URL}/medicine/${medicineId}/batches`, {
      params: filters,
    });
    return response;
  } catch (error) {
    console.error('Error fetching medicine batches:', error);
    throw error;
  }
};

/**
 * Get stock history statement (batch-wise)
 * @param {Object} filters - Required: {start_date, end_date, medicine_id}, Optional: {batch_id, transaction_type, page, per_page}
 */
export const getStockHistory = async (filters = {}) => {
  try {
    const response = await api.get(`${BASE_URL}/stock-history`, {
      params: filters,
    });
    return response;
  } catch (error) {
    console.error('Error fetching stock history:', error);
    throw error;
  }
};

/**
 * Get monthly stock statement summary (per medicine)
 * @param {Object} filters - Required: {year, month}, Optional: {company_id, page, per_page}
 */
export const getStockStatement = async (filters = {}) => {
  try {
    const response = await api.get(`${BASE_URL}/stock-statement`, {
      params: filters,
    });
    return response;
  } catch (error) {
    console.error('Error fetching stock statement:', error);
    throw error;
  }
};

/**
 * Get batch-wise drill-down for a specific medicine in a month
 * @param {number} medicineId - Medicine ID
 * @param {Object} filters - Required: {year, month}, Optional: {company_id}
 */
export const getStockStatementBatches = async (medicineId, filters = {}) => {
  try {
    const response = await api.get(`${BASE_URL}/stock-statement/${medicineId}/batches`, {
      params: filters,
    });
    return response;
  } catch (error) {
    console.error('Error fetching stock statement batches:', error);
    throw error;
  }
};

/**
 * Get stock ledger entries for a medicine
 * @param {Object} filters - Required: {medicine_id}, Optional: {start_date, end_date, batch_id, transaction_type, page, per_page}
 */
export const getStockLedger = async (filters = {}) => {
  try {
    const response = await api.get(`${BASE_URL}/stock-ledger`, {
      params: filters,
    });
    return response;
  } catch (error) {
    console.error('Error fetching stock ledger:', error);
    throw error;
  }
};

export default {
  getMedicineStock,
  getMedicineDetails,
  searchMedicines,
  getLowStockMedicines,
  getMedicineBatchStock,
  adjustMedicineBatchStock,
  getStockValues,
  getMedicineBatches,
  getStockHistory,
  getStockStatement,
  getStockStatementBatches,
  getStockLedger,
};
