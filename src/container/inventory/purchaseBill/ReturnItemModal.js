'use client';

import {useEffect, useState} from 'react';
import {
  View,
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {getBottomSpace} from 'react-native-iphone-x-helper';
import Text from '@components/Text';
import FloatingInputApp from '@components/FloatingInputApp';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import {RadioButtonGroup} from '@components/RadioButtonGroup';
import {AlertError, AlertSuccess} from '@configs/alert';
import * as purchaseReturnService from '@services/purchaseReturnService';
import Theme from '@style/Theme';

const REASON_OPTIONS = [
  {
    id: 'supplier_return',
    name: 'Return stock to Supplier',
    value: 'supplier_return',
  },
  {
    id: 'manual_edit_invalid',
    name: 'Manual Edit / Invalid Item Stock',
    value: 'manual_edit_invalid',
  },
];

export default function ReturnItemModal({
  visible,
  onClose,
  billId,
  item,
  onSuccess,
}) {
  const [loading, setLoading] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [details, setDetails] = useState(null);
  const [newQty, setNewQty] = useState('');
  const [reason, setReason] = useState('');
  const [remark, setRemark] = useState('');

  useEffect(() => {
    if (visible && billId && item) {
      loadItemDetails();
    }
  }, [visible, billId, item]);

  const billIdNum = billId != null ? Number(billId) : null;
  const itemId =
    item?.id != null
      ? Number(item.id)
      : item?.purchase_bill_item_id != null
      ? Number(item.purchase_bill_item_id)
      : null;

  const loadItemDetails = async () => {
    if (!billIdNum || !itemId) {
      AlertError('Error', 'Bill or item information is missing');
      onClose();
      return;
    }
    try {
      setLoadingDetails(true);
      const response = await purchaseReturnService.getItemDetails(
        billIdNum,
        itemId,
      );
      if (response?.data?.success && response.data.data) {
        const d = response.data.data;
        setDetails(d);
        setNewQty(String(d.qty));
        setReason('');
        setRemark('');
      }
    } catch (error) {
      AlertError(
        'Error',
        error.response?.data?.message || 'Failed to load item details',
      );
      onClose();
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleSave = async () => {
    const nq = parseFloat(newQty) || 0;
    const oldQty = details?.qty || 0;

    if (nq < 0 || nq > oldQty) {
      AlertError('Validation', `New Qty must be between 0 and ${oldQty}`);
      return;
    }
    if (nq >= oldQty) {
      AlertError(
        'Validation',
        'No quantity to return. New qty must be less than original qty.',
      );
      return;
    }
    if (!reason) {
      AlertError('Validation', 'Please select a reason');
      return;
    }

    try {
      setLoading(true);
      const response = await purchaseReturnService.processItemReturn({
        purchase_bill_id: details?.purchase_bill_id ?? billIdNum,
        purchase_bill_item_id: details?.purchase_bill_item_id ?? itemId,
        new_qty: nq,
        reason,
        remark: remark || undefined,
      });

      if (response?.data?.success) {
        AlertSuccess('Success', 'Return created successfully');
        onSuccess && onSuccess();
        onClose();
      } else {
        AlertError(
          'Error',
          response?.data?.message || 'Failed to create return',
        );
      }
    } catch (error) {
      AlertError(
        'Error',
        error.response?.data?.message ||
          error.message ||
          'Failed to create return',
      );
    } finally {
      setLoading(false);
    }
  };

  const newAmount =
    details && newQty
      ? (
          parseFloat(details.amount) *
          (parseFloat(newQty) / parseFloat(details.qty))
        ).toFixed(2)
      : '0';

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.backdrop} onStartShouldSetResponder={() => true} />
        <View style={styles.modalBox}>
          <View style={styles.header}>
            <Text style={styles.title}>
              Add Return / Edit Purchase Bill Item
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeBtn}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled">
            {loadingDetails ? (
              <ActivityIndicator
                size="large"
                color={Colors.LogoColor}
                style={{margin: 40}}
              />
            ) : details ? (
              <>
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Medicine Details</Text>
                  <View style={styles.readOnlyRow}>
                    <Text style={styles.label}>Company Name:</Text>
                    <Text style={styles.value}>{details.company_name}</Text>
                  </View>
                  <View style={styles.readOnlyRow}>
                    <Text style={styles.label}>Type:</Text>
                    <Text style={styles.value}>{details.type}</Text>
                  </View>
                  <View style={styles.readOnlyRow}>
                    <Text style={styles.label}>Medicine Name:</Text>
                    <Text style={styles.value}>{details.medicine_name}</Text>
                  </View>
                  <View style={styles.readOnlyRow}>
                    <Text style={styles.label}>Package Size:</Text>
                    <Text style={styles.value}>{details.package_size}</Text>
                  </View>
                  <View style={styles.readOnlyRow}>
                    <Text style={styles.label}>Exp. Date:</Text>
                    <Text style={styles.value}>{details.exp_date || '-'}</Text>
                  </View>
                  <View style={styles.readOnlyRow}>
                    <Text style={styles.label}>Barcode No:</Text>
                    <Text style={styles.value}>
                      {details.barcode_no || '-'}
                    </Text>
                  </View>
                  <View style={styles.readOnlyRow}>
                    <Text style={styles.label}>Batch No:</Text>
                    <Text style={styles.value}>{details.batch_no || '-'}</Text>
                  </View>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Stock Details</Text>
                  <View style={styles.row}>
                    <View style={styles.flex}>
                      <FloatingInputApp
                        placeholder="Qty"
                        value={String(details.qty)}
                        editable={false}
                        marginTop={10}
                      />
                    </View>
                    <View style={styles.flex}>
                      <FloatingInputApp
                        placeholder="New Qty"
                        value={newQty}
                        onChangeText={setNewQty}
                        keyboardType="numeric"
                        marginTop={10}
                      />
                    </View>
                  </View>
                  <View style={styles.row}>
                    <View style={styles.flex}>
                      <FloatingInputApp
                        placeholder="Rate"
                        value={String(details.rate)}
                        editable={false}
                        marginTop={10}
                      />
                    </View>
                    <View style={styles.flex}>
                      <FloatingInputApp
                        placeholder="Discount"
                        value={String(details.item_discount)}
                        editable={false}
                        marginTop={10}
                      />
                    </View>
                  </View>
                  <View style={styles.row}>
                    <View style={styles.flex}>
                      <FloatingInputApp
                        placeholder="Current Stock"
                        value={String(details.current_stock)}
                        editable={false}
                        marginTop={10}
                      />
                    </View>
                    <View style={styles.flex}>
                      <FloatingInputApp
                        placeholder="GST"
                        value={String(details.gst_percent) + '%'}
                        editable={false}
                        marginTop={10}
                      />
                    </View>
                  </View>
                  <View style={styles.row}>
                    <View style={styles.flex}>
                      <FloatingInputApp
                        placeholder="MRP"
                        value={String(details.mrp)}
                        editable={false}
                        marginTop={10}
                      />
                    </View>
                    <View style={styles.flex}>
                      <FloatingInputApp
                        placeholder="Amount"
                        value={String(details.amount)}
                        editable={false}
                        marginTop={10}
                      />
                    </View>
                  </View>
                  <FloatingInputApp
                    placeholder="New Amount"
                    value={newAmount}
                    editable={false}
                    marginTop={10}
                  />
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Reason</Text>
                  <RadioButtonGroup
                    items={REASON_OPTIONS}
                    selectedValue={reason}
                    onSelectionChange={setReason}
                    showRadioIcon={false}
                  />
                </View>

                <View style={styles.section}>
                  <FloatingInputApp
                    placeholder="Remark (optional)"
                    value={remark}
                    onChangeText={setRemark}
                    multiline
                    numberOfLines={3}
                    marginTop={10}
                  />
                </View>

                <View style={styles.buttons}>
                  <TouchableOpacity
                    style={[styles.button, styles.cancelButton]}
                    onPress={onClose}>
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.button,
                      styles.saveButton,
                      loading && styles.buttonDisabled,
                    ]}
                    onPress={handleSave}
                    disabled={loading}>
                    {loading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={styles.saveButtonText}>Save</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </>
            ) : null}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {flex: 1, justifyContent: 'flex-end'},
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalBox: {
    backgroundColor: '#fff',
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: scale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {fontSize: scale.font(18), fontWeight: 'bold', color: '#1a1a1a'},
  closeBtn: {fontSize: 24, color: '#666', padding: 4},
  scroll: {maxHeight: 500},
  scrollContent: {
    padding: scale(16),
    paddingBottom: Math.max(getBottomSpace(), 48) + scale(24),
  },
  section: {...Theme.defaultcard, padding: scale(16), marginBottom: scale(12)},
  sectionTitle: {
    fontSize: scale.font(16),
    fontWeight: 'bold',
    color: Colors.LogoColor,
    marginBottom: scale(12),
  },
  readOnlyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  label: {fontSize: 13, color: '#666', flex: 1},
  value: {fontSize: 13, color: '#333', flex: 1, textAlign: 'right'},
  row: {flexDirection: 'row', gap: scale(10)},
  flex: {flex: 1},
  buttons: {
    flexDirection: 'row',
    gap: scale(12),
    marginTop: scale(20),
  },
  button: {
    flex: 1,
    paddingVertical: scale(14),
    borderRadius: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {backgroundColor: '#f5f5f5'},
  cancelButtonText: {color: '#666', fontWeight: '600'},
  saveButton: {backgroundColor: Colors.LogoColor},
  saveButtonText: {color: '#fff', fontWeight: '600'},
  buttonDisabled: {opacity: 0.7},
});
