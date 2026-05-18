import axios from 'axios';
import {BaseURL, Routes} from '@configs';
import {
  getStorageData,
  getToken,
  removeStorageData,
  removeToken,
} from '@configs/authToken';
import {navigate} from '@configs/NavigationService';
import {label} from '@configs/label';
import {AlertError} from './alert';

console.log('BaseURL: ', BaseURL);
const apiClient = axios.create({
  baseURL: `${BaseURL}api/`,
});

apiClient.interceptors.request.use(
  async config => {
    const token = await getToken();
    const cachedUser = await getStorageData(label.loginUser);
    // console.log('cachedUser api.js', token);
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
      if (cachedUser?.current_branch_id) {
        config.headers['X-Branch-ID'] = String(cachedUser.current_branch_id);
      }
    }
    config.headers['X-Client-Type'] = 'mobile';
    config.headers['Content-Type'] = 'multipart/form-data';
    return config;
  },
  error => {
    return Promise.reject(error);
  },
);

apiClient.interceptors.response.use(
  response => response,
  async error => {
    if (error.response) {
      // Server-side error
      const {status, data} = error.response;

      if (status === 401) {
        // console.warn('Unauthorized! Redirecting to login...');
        await removeToken();
        await removeStorageData(label.loginUser);
        navigate(Routes.Login, {}, true);
      } else if (status === 402) {
        const message =
          data?.message ||
          (data?.errors && typeof data.errors === 'object'
            ? Object.values(data.errors).flat()[0]
            : null) ||
          error.message;
        AlertError(
          'Limit Exceeded',
          message || 'Please upgrade your plan or add-on.',
        );
      } else {
        // console.log(data);
        console.error('API Error:', data);
        // AlertError(`Error `,   data.message || error.message);
      }
    } else if (error.request) {
      // Network error
      console.log('Request config:', error.request);
      console.error('Network error:', error.message);
    } else {
      // Other errors
      console.error('Error:', error.message);
    }
    return Promise.reject(error);
  },
);

export const api = {
  get: (url, params = {}) => apiClient.get(url, {params}),
  fetchsoftwaretype: () => apiClient.get('software-type'),
  priceplans: () => apiClient.get('pricing-plans'),
  post: (url, data) => {
    return data !== undefined ? apiClient.post(url, data) : apiClient.post(url);
  },
  addonByPlans: id => apiClient.post('addon/plans', {id: id}),
  branchList: (params = {}) => apiClient.get('branch', {params}),
  createBranch: data => apiClient.post('branch', data),
  deleteBranch: id => apiClient.delete(`branch/${id}`),
  BranchById: id => apiClient.get(`branch/${id}`),
  mySubscription: () => apiClient.get(`my-subscription`),
  planDetails: id => apiClient.get(`pricing-plans/${id}`),
  doctorProfile: id => apiClient.get(`doctor/profile/${id}`),
  updateDoctorProfile: (id, data) =>
    apiClient.post(`doctor/save-profile/${id}`, data),
  updateBranch: (id, data) => apiClient.post(`branch/${id}`, data),
  country: () => apiClient.get('country'),
  state: id => apiClient.post('state', {country_id: id}),
  city: id => apiClient.post('city', {state_id: id}),
  fetchLocationByCity: id => apiClient.get(`city/detail/${id}`),
  getWhatsappMsgSettings: () => api.get('setting/message/whatsapp'),
  saveWhatsappMsgSettings: payload =>
    api.post('setting/message/whatsapp', payload),
  getSmsMsgSettings: () => api.get('setting/message/sms'),
  saveSmsMsgSettings: payload => api.post('setting/message/sms', payload),
  consultationDepartmentList: () =>
    apiClient.get('setting/consultation-department'),
  consultationSubDepartmentList: () =>
    apiClient.get('setting/consultation-department/sub-departments'),
  createConsultationDepartment: data =>
    apiClient.post('setting/consultation-department', data),
  updateConsultationDepartment: (id, data) =>
    apiClient.post(`setting/consultation-department/${id}`, data),
  deleteConsultationDepartment: id =>
    apiClient.delete(`setting/consultation-department/${id}`),

  departmentList: () => apiClient.get('department'),

  userList: (params = {}) => apiClient.get('setting/user', {params}),
  doctorList: (params = {}) =>
    apiClient.get('setting/user', {
      params: {
        ...params,
        department_id: 2,
      },
    }),
  createUser: data => apiClient.post('setting/user', data),
  updateUser: (id, data) => apiClient.post(`setting/user/${id}`, data),
  deleteUser: id => apiClient.delete(`setting/user/${id}`),
  userDetail: id => apiClient.get(`setting/user/${id}`),
  getPatientFormSettings: (params = {}) =>
    apiClient.get('setting/patient/registration-form', {params}),
  SavePatientFormSettings: data =>
    apiClient.post('setting/patient/registration-form', data),

  put: (url, data) => apiClient.put(url, data),
  patch: (url, data) => apiClient.patch(url, data),
  delete: (url, data) => apiClient.delete(url, {data}),
};

export default api;
