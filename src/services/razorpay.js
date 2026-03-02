import {getStorageData} from '@configs/authToken';
import api from '@configs/api';
import Colors from '@configs/Colors';
import {name as AppName} from '../../app.json';
let RAZORPAY_KEY_ID = '';
let RAZORPAY_KEY_SECRET = '';
if (__DEV__) {
  RAZORPAY_KEY_ID = 'rzp_test_msSkYx7aHZfVPq';
  RAZORPAY_KEY_SECRET = 'n8KPyvfmOnmNtYqENlxVuVe6';
} else {
  RAZORPAY_KEY_ID = 'rzp_live_dNcodO2jBO4sUN';
  RAZORPAY_KEY_SECRET = '2ATKpQlo9xWVZuk9HSgqW2vv';
}

export const createRazorpayOrder = async (amount, currency = 'INR') => {
  try {
    const response = await api.post('payment/create-order', {
      amount,
      currency,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error('Failed to create order');
    }
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    throw error;
  }
};

export const getRazorpayOptions = async params => {
  const {
    amount,
    orderId,
    currency = 'INR',
    name,
    email,
    contact,
    description = `${AppName} Subscription`,
  } = params;

  return {
    description,
    image: 'https://app.vaidyamanager.com/upload/logo/88291711448760.jpeg',
    currency,
    key: RAZORPAY_KEY_ID,
    amount: amount.toString(),
    name: AppName,
    order_id: orderId,
    prefill: {
      email,
      contact,
      name,
    },
    theme: {color: Colors.LogoColor},
  };
};

export const calculateTotalPaymentAmount = async () => {
  try {
    const cartItems = (await getStorageData('cartItems')) || [];
    const finalPrice = (await getStorageData('finalPrice')) || 0;
    const isYearly = (await getStorageData('isYearly')) || false;

    const addonTotal = cartItems.reduce(
      (acc, item) =>
        acc +
        (Number(
          isYearly ? item.addons.yearly_price : item.addons.monthly_price,
        ) || 0) *
          (item.qty || 0),
      0,
    );

    const totalAmount = Number(addonTotal) + Number(finalPrice);
    return totalAmount;
  } catch (error) {
    console.error('Error calculating payment amount:', error);
    return 0;
  }
};

export const verifyPaymentSignature = async paymentData => {
  try {
    const response = await api.post('payment/verify', paymentData);
    return response.status === 200 && response.data.success;
  } catch (error) {
    console.error('Error verifying payment:', error);
    return false;
  }
};
