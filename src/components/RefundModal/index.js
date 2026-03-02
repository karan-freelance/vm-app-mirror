import React, {useEffect, useState} from 'react';
import {
  Modal,
  View,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Keyboard,
  useWindowDimensions,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';
import Colors from '@configs/Colors';
import Text from '@components/Text';
import scale from '@utils/scale';
import Icon from '@components/Icon';
import {createRefund} from '@services/billService';
import {AlertError, AlertSuccess} from '@configs/alert';
import FloatingInputApp from '@components/FloatingInputApp';
import FloatingDatePickerApp from '@components/FloatingDatePickerApp';
import paymentModes from '@configs/paymentModes';
import FloatingDropdownApp from '@components/FloatingDropdownApp';

// Base schema (max for amount injected dynamically)
const baseRefundSchema = {
  amount: Yup.number().required('Amount required').min(0.01, 'Must be > 0'),
  payment_mode: Yup.string().required('Mode required'),
  transaction_no: Yup.string().nullable(),
  remark: Yup.string().nullable(),
};

export default function RefundModal({visible, bill, onClose, onSuccess}) {
  if (!bill) return null;

  // Track keyboard height to provide extra bottom padding so last field & buttons stay visible
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const {height: windowHeight} = useWindowDimensions();
  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', e => {
      setKeyboardHeight(e.endCoordinates?.height || 0);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const isKeyboardVisible = keyboardHeight > 0;
  // Container height leaves space for overlay padding and keyboard
  const computedMaxHeight = Math.min(
    windowHeight - (isKeyboardVisible ? keyboardHeight : 0) - scale(40),
    windowHeight * 0.9,
  );

  const refundableLimit = parseFloat(bill?.paid_amount || 0);
  const validationSchema = Yup.object().shape({
    ...baseRefundSchema,
    amount: baseRefundSchema.amount.max(
      refundableLimit,
      `Cannot exceed paid amount (₹ ${refundableLimit.toFixed(2)})`,
    ),
  });

  const handleSubmitRefund = async (values, {setSubmitting, resetForm}) => {
    try {
      const payload = {
        invoice_id: bill.id,
        amount: values.amount,
        date: values.date,
        payment_mode: values.payment_mode, // backend expects id or name; currently sending selected id
        transaction_no: values.transaction_no,
        remark: values.remark,
      };
      const res = await createRefund(payload);
      if (res.status === 200) {
        AlertSuccess('Success', res.data.message || 'Refund processed');
        resetForm();
        onSuccess && onSuccess();
      } else {
        AlertError('Error', res.data?.message || 'Refund failed');
      }
    } catch (e) {
      AlertError('Error', 'Refund failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <View
        style={[styles.overlay, isKeyboardVisible && styles.overlayKeyboard]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.kbWrapper}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
          <View style={[styles.container, {maxHeight: computedMaxHeight}]}>
            <View style={styles.header}>
              <Text semiBold size={16}>
                Refund Invoice
              </Text>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Icon iconType="Feather" name="x" size={20} color="#555" />
              </TouchableOpacity>
            </View>
            <Text style={styles.subtitle}>
              Invoice: {bill.invoice_number || bill.id}
            </Text>
            <View style={styles.summaryBox}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Paid Amount</Text>
                <Text style={styles.summaryValue}>
                  ₹ {refundableLimit.toFixed(2)}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Balance Amount</Text>
                <Text style={styles.summaryValue}>
                  ₹ {bill?.balance_amount || '0.00'}
                </Text>
              </View>
            </View>
            <Formik
              initialValues={{
                amount: '',
                date: new Date().toISOString().slice(0, 10),
                payment_mode: paymentModes[0]?.id || '',
                transaction_no: '',
                remark: '',
              }}
              validationSchema={validationSchema}
              onSubmit={handleSubmitRefund}>
              {({
                handleChange,
                handleBlur,
                handleSubmit,
                setFieldValue,
                values,
                errors,
                touched,
                isSubmitting,
              }) => (
                <ScrollView
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  nestedScrollEnabled
                  contentContainerStyle={{
                    paddingBottom: scale(28),
                    flexGrow: 1,
                  }}>
                  <View style={styles.field}>
                    <FloatingInputApp
                      placeholder={`Refund Amount`}
                      value={values.amount}
                      onChangeText={handleChange('amount')}
                      onBlur={handleBlur('amount')}
                      keyboardType="decimal-pad"
                      errorMessage={touched.amount && errors.amount}
                      marginTop={scale(8)}
                    />
                  </View>
                  <View style={styles.field}>
                    <FloatingDatePickerApp
                      value={values.date}
                      onChangeDate={newDate => setFieldValue('date', newDate)}
                      placeholder="Refund Date"
                      errorMessage={touched.date && errors.date}
                    />
                  </View>
                  <View style={styles.field}>
                    <FloatingDropdownApp
                      placeholder="Select Mode"
                      data={paymentModes}
                      selectedValue={values.payment_mode}
                      onValueChange={val => setFieldValue('payment_mode', val)}
                    />
                    {touched.payment_mode && errors.payment_mode && (
                      <Text style={styles.error}>{errors.payment_mode}</Text>
                    )}
                  </View>
                  {values.payment_mode !== '1' && (
                    <View style={styles.field}>
                      <FloatingInputApp
                        placeholder="Transaction No"
                        value={values.transaction_no}
                        onChangeText={handleChange('transaction_no')}
                        onBlur={handleBlur('transaction_no')}
                      />
                    </View>
                  )}
                  <View style={styles.field}>
                    <FloatingInputApp
                      placeholder="Remark"
                      value={values.remark}
                      onChangeText={handleChange('remark')}
                      onBlur={handleBlur('remark')}
                      multiline
                      numberOfLines={6}
                    />
                  </View>
                  <View style={styles.buttonRow}>
                    <TouchableOpacity
                      style={[styles.btn, styles.cancelBtn]}
                      onPress={onClose}
                      disabled={isSubmitting}>
                      <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.btn, styles.submitBtn]}
                      onPress={handleSubmit}
                      disabled={isSubmitting}>
                      <Text style={styles.submitText}>
                        {isSubmitting ? 'Processing...' : 'Submit Refund'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              )}
            </Formik>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: scale(20),
  },
  overlayKeyboard: {justifyContent: 'flex-start'},
  kbWrapper: {flex: 1, justifyContent: 'center'},
  container: {
    backgroundColor: '#fff',
    borderRadius: scale(12),
    padding: scale(16),
    maxHeight: '90%',
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(8),
  },
  closeBtn: {padding: scale(4)},
  subtitle: {marginBottom: scale(12), color: '#555'},
  summaryBox: {
    backgroundColor: '#F7F9FC',
    borderRadius: scale(8),
    padding: scale(12),
    marginBottom: scale(12),
    borderWidth: 1,
    borderColor: Colors.GrayWhite || '#e5e5e5',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: scale(4),
  },
  summaryLabel: {fontSize: scale.font(12), color: Colors.Gray || '#666'},
  summaryValue: {
    fontSize: scale.font(13),
    fontWeight: '600',
    color: Colors.Black || '#222',
  },
  field: {marginBottom: scale(14)},
  label: {fontSize: scale.font(13), fontWeight: '500', marginBottom: scale(6)},
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: scale(8),
    paddingHorizontal: scale(12),
    paddingVertical: scale(10),
    fontSize: scale.font(13),
    backgroundColor: '#fafafa',
  },
  textArea: {height: scale(90), textAlignVertical: 'top'},
  error: {color: Colors.Red, fontSize: scale.font(11), marginTop: scale(4)},
  datePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: scale(8),
    paddingHorizontal: scale(12),
    paddingVertical: scale(10),
    backgroundColor: '#fafafa',
  },
  dateText: {marginLeft: scale(8), fontSize: scale.font(13), color: '#333'},
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: scale(10),
    marginTop: scale(8),
  },
  btn: {
    paddingVertical: scale(10),
    paddingHorizontal: scale(16),
    borderRadius: scale(8),
  },
  cancelBtn: {borderWidth: 1, borderColor: '#999'},
  submitBtn: {backgroundColor: Colors.LogoColor},
  cancelText: {color: '#555', fontSize: scale.font(13)},
  submitText: {color: '#fff', fontSize: scale.font(13), fontWeight: '600'},
});
