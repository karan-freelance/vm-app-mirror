import numeral from 'numeral';

export const formatNumber = (amount) => {
  return numeral(amount).format('0,0');
};
