// utils/handleLaravelValidationError.js

import {AlertError} from '@configs/alert';

export const formValidationhandler = (
  error,
  setFieldError,
  showAlert = true,
) => {
  if (error?.response?.status === 422 && error.response.data?.errors) {
    const errors = error.response.data.errors;
    // console.log(errors);
    Object.keys(errors).forEach(key => {
      if (setFieldError) {
        setFieldError(key, errors[key][0]);
      } else if (showAlert) {
        // fallback alert if no Formik handler
        AlertError(`${key}: ${errors[key][0]}`);
      }
    });

    return true;
  }

  return false;
};
