import moment from 'moment';

/**
 * Auto-updates a date field in Formik based on a day count field.
 * @param {object} values - Formik values object
 * @param {function} setFieldValue - Formik setFieldValue function
 * @param {string} fromField - field name for day input (default: 'no_of_days')
 * @param {string} toField - field name for date (default: 'followupDate')
 * @param {string} format - date format (default: 'YYYY-MM-DD')
 */
export const updateDateByDays = (
  values,
  setFieldValue,
  fromDate = 'date', // field name in values (e.g., 'date')
  fromField = 'no_of_days', // field name for number of days
  toField = 'followupDate', // target field to set
  format = 'YYYY-MM-DD', // output date format
  manualDayValue = null,
) => {
  const days = parseInt(manualDayValue ?? values[fromField], 10);
  const fromDateVal = values[fromDate];

  if (!isNaN(days) && days > 0) {
    const baseDate =
      fromDateVal && moment(fromDateVal).isValid()
        ? moment(fromDateVal)
        : moment(); // fallback to current date if fromDate is invalid

    const calculatedDate = baseDate.add(days, 'days').format(format);
    setFieldValue(toField, calculatedDate);
  } else {
    setFieldValue(toField, '');
  }
};
export const ReturnDateByDays = (
  day,
  fromDate,
  format = 'YYYY-MM-DD', // output date format
) => {
  const days = parseInt(day, 10);
  const fromDateVal = fromDate;

  if (!isNaN(days) && days > 0) {
    const baseDate =
      fromDateVal && moment(fromDateVal).isValid()
        ? moment(fromDateVal)
        : moment(); // fallback to current date if fromDate is invalid

    const calculatedDate = baseDate.add(days, 'days').format(format);
    return calculatedDate;
  } else {
    return '';
  }
};
