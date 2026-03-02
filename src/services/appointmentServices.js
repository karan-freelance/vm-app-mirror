// Service file for bill API calls
import api from '@configs/api';

export const getAppointments = async () => {
  try {
    const response = await api.get('/appointments');
    return response;
  } catch (error) {
    throw error;
  }
};

export const createAppointments = async Data => {
  try {
    const response = await api.post('/appointments', Data);
    return response;
  } catch (error) {
    throw error;
  }
};

export const updateAppointments = async (id, Data) => {
  try {
    const response = await api.post(`/appointments/${id}`, Data);
    return response;
  } catch (error) {
    throw error;
  }
};

export const deleteAppointments = async id => {
  try {
    const response = await api.delete(`/appointments/${id}`);
    return response;
  } catch (error) {
    throw error;
  }
};

export const CalendarConfigSetting = async type => {
  try {
    const response = await api.get('/calendar/settings', {type: type});
    return response;
  } catch (error) {
    throw error;
  }
};

export const getTodayConsultationStats = async () => {
  try {
    const response = await api.get('/appointments/today-stats');
    return response;
  } catch (error) {
    throw error;
  }
};

export const getTodayDashboardStats = async () => {
  try {
    const response = await api.get('/patient/dashboard/today-stats');
    return response;
  } catch (error) {
    throw error;
  }
};

// Fetch today's therapy stats (API should return { data: { total: number } })
export const getTodayTherapyStats = async () => {
  try {
    // Endpoint naming aligned with schedule-therapies prefix; adjust if backend differs
    const response = await api.get('/patient/schedule-therapies/today-stats');
    return response;
  } catch (error) {
    throw error;
  }
};
