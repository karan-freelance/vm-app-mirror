// utils/patientActions.js
import {AlertSuccess, AlertError} from '@configs/alert';
import {addPatientToWaitingList} from '@services/patient';

export const addToWaitingList = async ({
  patient_id,
  case_id,
  date = new Date().toISOString(),
  setLoading = () => {},
}) => {
  setLoading(true);
  try {
    const response = await addPatientToWaitingList({
      patient_id,
      case_id,
      date,
    });

    if (response.status === 200) {
      AlertSuccess('Patient added to waiting list successfully');
      return {success: true, data: response.data};
    } else {
      AlertError(
        response?.data?.message || 'Failed to add patient to waiting list',
      );
      return {success: false};
    }
  } catch (error) {
    console.error('Error adding patient to waiting list:', error);
    if (error.response) {
      AlertError(error.response.data.message || 'Network error');
    }
    return {success: false, error};
  } finally {
    setLoading(false);
  }
};
