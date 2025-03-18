import axios from 'axios';
import {BaseURL, Routes} from '@configs';
import {getToken, removeStorageData, removeToken} from '@configs/authToken';
import {navigate} from '@configs/NavigationService';
import {label} from '@configs/label';
import {AlertError} from './alert';

const apiClient = axios.create({
  baseURL: `${BaseURL}api/`,
});

apiClient.interceptors.request.use(
  async config => {
    const token = await getToken();
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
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
      console.log(data);
      if (status === 401) {
        // console.warn('Unauthorized! Redirecting to login...');
        await removeToken();
        await removeStorageData(label.loginUser);
        navigate(Routes.Login, {}, true);
      } else {
        AlertError(`Error `, data.message || error.message);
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
  post: (url, data) => apiClient.post(url, data),
  addonByPlans: id => apiClient.post('addon/plans', {id: id}),
  country: () => apiClient.get('country'),
  state: id => apiClient.post('state', {country_id: id}),
  city: id => apiClient.post('city', {state_id: id}),
  fetchLocationByCity: id => apiClient.get(`city/detail/${id}`),
  put: (url, data) => apiClient.put(url, data),
  patch: (url, data) => apiClient.patch(url, data),
  delete: (url, data) => apiClient.delete(url, {data}),
};

export default api;
