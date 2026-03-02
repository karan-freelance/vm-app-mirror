import api from '@configs/api';

const BASE_URL = 'purchases';
const SUPPLIER_URL = 'suppliers';

/**
 * Purchase API Service
 * Integrates with backend Purchase management endpoints
 */

// ============= PURCHASE ENDPOINTS =============

/**
 * Get all purchase bills with optional filters
 * @param {Object} filters - Optional filters {search, supplier_id, status, from_date, to_date}
 */
export const getPurchases = async (filters = {}) => {
  try {
    console.log('Fetching purchases with filters:', filters);
    const response = await api.get(`${BASE_URL}`, {params: filters});
    return response;
  } catch (error) {
    console.error('Error fetching purchases:', error);
    throw error;
  }
};

/**
 * Get specific purchase bill by ID
 * @param {number} id - Purchase bill ID
 */
export const getPurchaseById = async id => {
  try {
    const response = await api.get(`${BASE_URL}/${id}`);
    return response;
  } catch (error) {
    console.error('Error fetching purchase:', error);
    throw error;
  }
};

/**
 * Create new purchase bill
 * @param {Object} data - Purchase data with items array
 */
export const createPurchase = async data => {
  try {
    const response = await api.post(`${BASE_URL}`, data);
    return response;
  } catch (error) {
    console.error('Error creating purchase:', error);
    throw error;
  }
};

/**
 * Update existing purchase bill
 * @param {number} id - Purchase bill ID
 * @param {Object} data - Updated purchase data with items array
 */
export const updatePurchase = async (id, data) => {
  try {
    const response = await api.post(`${BASE_URL}/${id}`, data);
    return response;
  } catch (error) {
    console.error('Error updating purchase:', error);
    throw error;
  }
};

/**
 * Delete purchase bill (soft delete)
 * @param {number} id - Purchase bill ID
 */
export const deletePurchase = async id => {
  try {
    const response = await api.delete(`${BASE_URL}/${id}`);
    return response;
  } catch (error) {
    console.error('Error deleting purchase:', error);
    throw error;
  }
};

// ============= SUPPLIER ENDPOINTS =============

/**
 * Search suppliers by name
 * Used for autocomplete in purchase form
 * @param {string} query - Search query string
 */
export const searchSuppliers = async query => {
  try {
    const response = await api.get(`${SUPPLIER_URL}/search`, {
      params: {query},
    });
    return response;
  } catch (error) {
    console.error('Error searching suppliers:', error);
    throw error;
  }
};

/**
 * Get all suppliers
 */
export const getSuppliers = async () => {
  try {
    const response = await api.get(`${SUPPLIER_URL}`);
    return response;
  } catch (error) {
    console.error('Error fetching suppliers:', error);
    throw error;
  }
};

/**
 * Get specific supplier by ID
 * @param {number} id - Supplier ID
 */
export const getSupplierById = async id => {
  try {
    const response = await api.get(`${SUPPLIER_URL}/${id}`);
    return response;
  } catch (error) {
    console.error('Error fetching supplier:', error);
    throw error;
  }
};

/**
 * Example payload structure for reference
 *
 * CREATE PURCHASE:
 * {
 *   "client_id": 1,
 *   "branch_id": 1,
 *   "supplier_name": "ABC Pharma",  // OR supplier_id if exists
 *   "bill_number": "PB001",
 *   "bill_date": "2025-12-18",
 *   "invoice_number": "INV001",
 *   "invoice_date": "2025-12-18",
 *   "receiver_user_id": 1,
 *   "is_gst_bill": 1,
 *   "gst_type": 1,
 *   "gst_apply_on": 1,
 *   "discount_text": "5%",
 *   "discount_amount": 500,
 *   "taxable_amount": 10000,
 *   "gst_amount": 1800,
 *   "total_before_round": 11800,
 *   "final_total": 11800,
 *   "paid_amount": 11800,
 *   "remarks": "First purchase",
 *   "status": 0,
 *   "items": [
 *     {
 *       "medicine_company_id": 1,
 *       "medicine_id": 10,
 *       "company_id": 5,
 *       "receive_pack_type": "Box",
 *       "receive_pack_size": 10,
 *       "receive_pack_unit": "Nos",
 *       "sell_pack_type": "Tablet",
 *       "sell_pack_size": 1,
 *       "sell_pack_unit": "Nos",
 *       "batch_no": "BATCH001",
 *       "mfg_date": "2024-01-15",
 *       "exp_date": "2026-01-15",
 *       "barcode_no": "123456789",
 *       "qty": 100,
 *       "free_qty": 10,
 *       "no_of_unit": 110,
 *       "rate": 50,
 *       "gst_percent": 18,
 *       "sgst_percent": 9,
 *       "cgst_percent": 9,
 *       "sgst_amount": 450,
 *       "cgst_amount": 450,
 *       "mrp": 75,
 *       "sale_rate": 65,
 *       "amount_without_tax": 5000,
 *       "tax_amount": 900,
 *       "line_total": 5900,
 *       "hsn_code": "3004",
 *       "dose_strength": "500mg"
 *     }
 *   ]
 * }
 *
 * RESPONSE:
 * {
 *   "success": true,
 *   "status": 201,
 *   "message": "Purchase bill created successfully",
 *   "data": {
 *     "id": 1,
 *     "bill_number": "PB001",
 *     "bill_date": "2025-12-18",
 *     "final_total": 11800,
 *     "supplier": {
 *       "id": 1,
 *       "name": "ABC Pharma"
 *     },
 *     "items": [...]
 *   }
 * }
 */
