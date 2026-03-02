'use client';

import {useEffect, useState, useRef} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {useRoute, useNavigation} from '@react-navigation/native';
import Container from '@components/Layout/Container';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import Icon from '@components/Icon';
import {handlePrint, convertDateFormat} from '@utils/helper';
import useCustomBack from '@hooks/useCustomBack';
import Routes from '@configs/Routes';
import {AlertError, AlertSuccess} from '@configs/alert';
import * as purchaseService from '@services/purchaseService';
import ReturnItemModal from './ReturnItemModal';

export default function PurchaseBillView() {
  const {params} = useRoute();
  const {navigate} = useNavigation();
  const {billId} = params || {};

  useCustomBack(Routes.PurchaseBillList);

  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [returnModalVisible, setReturnModalVisible] = useState(false);
  const [returnModalItem, setReturnModalItem] = useState(null);
  const scrollRef = useRef(null);
  const itemsSectionY = useRef(0);

  useEffect(() => {
    if (billId) {
      loadBill();
    }
  }, [billId]);

  const loadBill = async () => {
    try {
      setLoading(true);
      const response = await purchaseService.getPurchaseById(billId);
      if (response?.data?.success && response.data.data) {
        setBill(response.data.data);
      } else {
        setBill(null);
      }
    } catch (error) {
      AlertError('Error', error.message || 'Failed to load purchase bill');
      setBill(null);
    } finally {
      setLoading(false);
    }
  };

  const openReturnModal = item => {
    setReturnModalItem(item);
    setReturnModalVisible(true);
  };

  const closeReturnModal = () => {
    setReturnModalVisible(false);
    setReturnModalItem(null);
  };

  if (loading) {
    return (
      <Container style={styles.container}>
        <ActivityIndicator
          size="large"
          color={Colors.LogoColor}
          style={{marginTop: 40}}
        />
      </Container>
    );
  }

  if (!bill) {
    return (
      <Container style={styles.container}>
        <Text style={styles.errorText}>No purchase bill data available</Text>
      </Container>
    );
  }

  const formatDate = dt =>
    dt ? (typeof dt === 'string' ? dt : convertDateFormat(dt)) : 'N/A';
  const billNo = bill.bill_number || bill.bill_no || 'N/A';
  const supplierName = bill.supplier?.name || bill.supplier_name || 'N/A';
  const billDate = formatDate(bill.bill_date);
  const invoiceNo = bill.invoice_number || bill.invoice_no || 'N/A';
  const invoiceDate = formatDate(bill.invoice_date);
  const subTotal = bill.taxable_amount ?? bill.sub_total ?? 0;
  const gstAmount = bill.gst_amount ?? 0;
  const totalBeforeRound =
    bill.total_before_round ?? bill.sub_total_with_gst ?? 0;
  const discountAfterGst = bill.discount_after_gst ?? 0;
  const roundOffAmount = bill.roundoff_amount ?? bill.round_off_amount ?? 0;
  const finalTotal = bill.final_total ?? 0;

  const handlePrintBill = () => {
    // Mock print
    AlertSuccess('Print', 'Print command sent');
  };

  const handleCreateReturn = () => {
    if (bill.status === 3) return; // Cancelled
    if (!(bill.items || []).length) {
      AlertError('No items', 'This bill has no items to return');
      return;
    }
    scrollRef.current?.scrollTo?.({
      y: Math.max(0, itemsSectionY.current - 60),
      animated: true,
    });
  };

  const handleEdit = () => {
    navigate(Routes.AddEditPurchaseBill, {billId: bill.id, mode: 'edit'});
  };

  const getStatusColor = () => {
    if (bill.status === 1) return '#4CAF50'; // Posted
    if (bill.status === 2) return '#FF9800'; // Partial
    if (bill.status === 3) return '#F44336'; // Cancelled
    return '#9E9E9E'; // Draft
  };

  const getStatusName = () => {
    if (bill.status === 1) return 'POSTED';
    if (bill.status === 3) return 'CANCELLED';
    return 'DRAFT';
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Container style={styles.container}>
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.headerLabel}>Bill Number</Text>
                <Text style={styles.headerInvoiceNo}>{billNo}</Text>
              </View>
              <View style={styles.headerBadges}>
                <View
                  style={[
                    styles.statusBadge,
                    {backgroundColor: getStatusColor() + '20'},
                  ]}>
                  <Text style={[styles.statusText, {color: getStatusColor()}]}>
                    {getStatusName()}
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.headerBottom}>
              <View style={styles.headerDateRow}>
                <Icon
                  iconType="Feather"
                  name="calendar"
                  size={14}
                  color="#666"
                />
                <Text style={styles.headerDate}>{billDate}</Text>
              </View>
              <View style={styles.headerActions}>
                {bill.status !== 3 && (bill.items || []).length > 0 && (
                  <TouchableOpacity
                    onPress={handleCreateReturn}
                    style={styles.createReturnButton}>
                    <Icon
                      iconType="Feather"
                      name="corner-down-left"
                      size={16}
                      color="#fff"
                    />
                    <Text style={styles.createReturnButtonText}>
                      Create Return
                    </Text>
                  </TouchableOpacity>
                )}
                {/* <TouchableOpacity
                  onPress={handlePrintBill}
                  style={styles.printButton}>
                  <Icon
                    iconType="Feather"
                    name="printer"
                    size={16}
                    color="#fff"
                  />
                  <Text style={styles.printButtonText}>Print</Text>
                </TouchableOpacity> */}
              </View>
            </View>
          </View>

          {/* Supplier Info */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Icon
                iconType="Feather"
                name="truck"
                size={18}
                color={Colors.LogoColor}
              />
              <Text style={styles.cardTitle}>Supplier Information</Text>
            </View>
            <View style={styles.cardContent}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Name</Text>
                <Text style={styles.infoValue}>{supplierName}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Contact</Text>
                <Text style={styles.infoValue}>{bill.contact_no || '-'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{bill.email || '-'}</Text>
              </View>
            </View>
          </View>

          {/* Bill Details */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Icon
                iconType="Feather"
                name="file-text"
                size={18}
                color={Colors.LogoColor}
              />
              <Text style={styles.cardTitle}>Bill Details</Text>
            </View>
            <View style={styles.cardContent}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Invoice No</Text>
                <Text style={styles.infoValue}>{invoiceNo}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Invoice Date</Text>
                <Text style={styles.infoValue}>{invoiceDate}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>PO No</Text>
                <Text style={styles.infoValue}>
                  {bill.purchase_order_no || '-'}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>GST Type</Text>
                <Text style={styles.infoValue}>{bill.gst_type || '-'}</Text>
              </View>
            </View>
          </View>

          {/* Items */}
          <View
            onLayout={e => {
              itemsSectionY.current = e.nativeEvent.layout.y;
            }}
            style={styles.card}>
            <View style={styles.cardHeader}>
              <Icon
                iconType="Feather"
                name="list"
                size={18}
                color={Colors.LogoColor}
              />
              <Text style={styles.cardTitle}>Items List</Text>
            </View>
            <View style={styles.cardContent}>
              {(bill.items || []).map((item, index) => {
                const qty = item.no_of_unit ?? item.qty ?? 0;
                const rate = parseFloat(item.rate) || 0;
                const packUnit =
                  item.receive_pack_unit || item.received_packing_unit || '';
                const expDate = item.exp_date || item.expiry_date || '-';
                return (
                  <View key={item.id || index} style={styles.itemRow}>
                    <View style={styles.itemHeader}>
                      <Text style={styles.itemName}>
                        {item.medicine?.name || item.medicine_name}
                      </Text>
                      <View style={styles.itemHeaderRight}>
                        <Text style={styles.itemAmount}>
                          ₹{parseFloat(rate * qty).toFixed(2)}
                        </Text>
                        {bill.status !== 3 && (
                          <TouchableOpacity
                            style={styles.returnButton}
                            onPress={() => openReturnModal(item)}>
                            <Icon
                              iconType="Feather"
                              name="corner-down-left"
                              size={14}
                              color={Colors.LogoColor}
                            />
                            <Text style={styles.returnButtonText}>
                              Return/Edit
                            </Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                    <Text style={styles.itemDetail}>
                      {qty} {packUnit} x ₹{rate} | Batch: {item.batch_no || '-'}{' '}
                      | Exp: {expDate}
                    </Text>
                    <View style={styles.dividerLight} />
                  </View>
                );
              })}
            </View>
          </View>

          {/* Summary */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Icon
                iconType="Feather"
                name="dollar-sign"
                size={18}
                color={Colors.LogoColor}
              />
              <Text style={styles.cardTitle}>Summary</Text>
            </View>
            <View style={styles.cardContent}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>₹{subTotal}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>GST Amount</Text>
                <Text style={styles.summaryValue}>₹{gstAmount}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal (Inc. GST)</Text>
                <Text style={styles.summaryValue}>₹{totalBeforeRound}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Discount</Text>
                <Text style={styles.summaryValue}>- ₹{discountAfterGst}</Text>
              </View>
              {parseFloat(roundOffAmount) !== 0 && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Round Off</Text>
                  <Text style={styles.summaryValue}>{roundOffAmount}</Text>
                </View>
              )}
              <View style={[styles.divider, {marginVertical: 10}]} />
              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Grand Total</Text>
                <Text style={styles.totalValue}>₹{finalTotal}</Text>
              </View>
            </View>
          </View>

          {/* Payment Info if paid */}
          {bill.want_to_pay === 1 && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Icon
                  iconType="Feather"
                  name="credit-card"
                  size={18}
                  color={Colors.LogoColor}
                />
                <Text style={styles.cardTitle}>Payment Details</Text>
              </View>
              <View style={styles.cardContent}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Mode</Text>
                  <Text style={styles.infoValue}>{bill.payment_mode}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Amount Paid</Text>
                  <Text style={styles.infoValue}>₹{bill.paid_amount}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Date</Text>
                  <Text style={styles.infoValue}>{bill.pay_date}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Ref No</Text>
                  <Text style={styles.infoValue}>
                    {bill.transaction_no || '-'}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Footer - Edit Button if Draft */}
          {bill.status === 0 && (
            <View style={{padding: scale(16)}}>
              <TouchableOpacity onPress={handleEdit} style={styles.editButton}>
                <Text style={styles.editButtonText}>Edit Bill</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={{padding: scale(16), alignItems: 'center'}}>
            <TouchableOpacity
              onPress={() =>
                AlertSuccess('Alert', 'Create Repeat Purchase Order capability')
              }>
              <Text style={{color: Colors.LogoColor}}>
                Create Repeat Purchase Order
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </Container>

      <ReturnItemModal
        visible={returnModalVisible}
        onClose={closeReturnModal}
        billId={bill?.id ?? billId}
        item={returnModalItem}
        onSuccess={loadBill}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: '#f8f9fa'},
  container: {flex: 1, backgroundColor: '#f8f9fa'},
  scrollContent: {paddingBottom: scale(30)},
  errorText: {textAlign: 'center', marginTop: 20, fontSize: 16, color: '#666'},

  // Header
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: scale(20),
    paddingTop: scale(20),
    paddingBottom: scale(16),
    borderBottomLeftRadius: scale(24),
    borderBottomRightRadius: scale(24),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: scale(2)},
    shadowOpacity: 0.08,
    shadowRadius: scale(8),
    elevation: 4,
    marginBottom: scale(16),
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: scale(16),
  },
  headerLabel: {
    fontSize: scale.font(12),
    color: '#666',
    marginBottom: scale(4),
  },
  headerInvoiceNo: {
    fontSize: scale.font(20),
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  headerBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  statusBadge: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
    borderRadius: scale(20),
  },
  statusText: {
    fontSize: scale.font(11),
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  headerBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  createReturnButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.LogoColor,
    paddingVertical: scale(8),
    paddingHorizontal: scale(14),
    borderRadius: scale(20),
    gap: scale(6),
  },
  createReturnButtonText: {
    color: '#fff',
    fontSize: scale.font(13),
    fontWeight: '600',
  },
  headerDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
  },
  headerDate: {
    fontSize: scale.font(13),
    color: '#666',
  },
  printButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.LogoColor,
    paddingVertical: scale(8),
    paddingHorizontal: scale(14),
    borderRadius: scale(20),
    gap: scale(6),
  },
  printButtonText: {
    color: '#fff',
    fontSize: scale.font(13),
    fontWeight: '600',
  },

  // Card
  card: {
    backgroundColor: '#fff',
    marginHorizontal: scale(16),
    marginBottom: scale(12),
    borderRadius: scale(16),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: scale(1)},
    shadowOpacity: 0.06,
    shadowRadius: scale(4),
    elevation: 2,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    paddingVertical: scale(14),
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    gap: scale(8),
  },
  cardTitle: {
    fontSize: scale.font(15),
    fontWeight: '600',
    color: '#1a1a1a',
  },
  cardContent: {
    padding: scale(16),
  },

  // Info Rows
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: scale(10),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: scale.font(13),
    color: '#666',
    flex: 1,
  },
  infoValue: {
    fontSize: scale.font(13),
    color: '#1a1a1a',
    fontWeight: '500',
    flex: 1.5,
    textAlign: 'right',
  },

  // Item List
  itemRow: {
    marginBottom: 10,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemHeaderRight: {alignItems: 'flex-end'},
  returnButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.LogoColor,
    gap: 4,
  },
  returnButtonText: {fontSize: 11, color: Colors.LogoColor, fontWeight: '600'},
  itemName: {
    fontWeight: '600',
    fontSize: 14,
    color: '#333',
  },
  itemAmount: {
    fontWeight: 'bold',
    color: Colors.LogoColor,
  },
  itemDetail: {
    color: '#666',
    fontSize: 12,
    marginTop: 2,
  },
  dividerLight: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginTop: 8,
  },

  // Summary
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: scale(5),
  },
  summaryLabel: {
    fontSize: scale.font(13),
    color: '#666',
  },
  summaryValue: {
    fontSize: scale.font(13),
    color: '#1a1a1a',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.LogoColor,
  },

  // Buttons
  editButton: {
    backgroundColor: Colors.LogoColor,
    padding: scale(15),
    borderRadius: scale(10),
    alignItems: 'center',
  },
  editButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
