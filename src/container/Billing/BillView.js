'use client';

import {useEffect, useState} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import {useRoute, useNavigation} from '@react-navigation/native';
import Container from '@components/Layout/Container';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import Icon from '@components/Icon';
import {handlePrint} from '@utils/helper';
import useCustomBack from '@hooks/useCustomBack';
import Routes from '@configs/Routes';

export default function BillView() {
  const {params} = useRoute();
  const {navigate} = useNavigation();
  const {bill} = params || {};

  if (!bill) {
    return (
      <Container style={styles.container}>
        <Text style={styles.errorText}>No bill data available</Text>
      </Container>
    );
  }

  const handlePrintBill = () => {
    handlePrint('invoice', bill.id, navigate);
  };

  // Calculate therapy items from group or slots
  const BillItems = bill.items || [];

  const getStatusColor = () => {
    if (bill.status === 1) return '#4CAF50';
    if (bill.status === 2) return '#FF9800';
    if (bill.status === 3) return '#F44336';
    return '#9E9E9E';
  };

  const getStatusBg = () => {
    if (bill.status === 1) return '#E8F5E9';
    if (bill.status === 2) return '#FFF3E0';
    if (bill.status === 3) return '#FFEBEE';
    return '#F5F5F5';
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Container style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          {/* Header with Invoice Number and Status */}
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.headerLabel}>Invoice Number</Text>
                <Text style={styles.headerInvoiceNo}>
                  {bill.invoice_number || bill.bill_number || 'N/A'}
                </Text>
              </View>
              <View style={styles.headerBadges}>
                {bill.bill_category && (
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryText}>
                      {bill.bill_category.charAt(0).toUpperCase() +
                        bill.bill_category.slice(1)}
                    </Text>
                  </View>
                )}
                <View
                  style={[
                    styles.statusBadge,
                    {backgroundColor: getStatusBg()},
                  ]}>
                  <Text style={[styles.statusText, {color: getStatusColor()}]}>
                    {bill.status_name?.toUpperCase() || 'PENDING'}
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
                <Text style={styles.headerDate}>
                  {bill.invoice_date || bill.bill_date || bill.date || 'N/A'}
                </Text>
              </View>
              <TouchableOpacity
                onPress={handlePrintBill}
                style={styles.printButton}>
                <Icon
                  iconType="Feather"
                  name="printer"
                  size={16}
                  color="#fff"
                />
                <Text style={styles.printButtonText}>Print</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Patient Info Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Icon
                iconType="Feather"
                name="user"
                size={18}
                color={Colors.LogoColor}
              />
              <Text style={styles.cardTitle}>Patient Information</Text>
            </View>
            <View style={styles.cardContent}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Name</Text>
                <Text style={styles.infoValue}>
                  {bill.patient?.full_name || bill.patient_name || 'N/A'}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Age / Gender</Text>
                <Text style={styles.infoValue}>
                  {bill.patient?.age || '-'} /{' '}
                  {bill.patient?.gender || bill.patient?.sex || '-'}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Mobile</Text>
                <Text style={styles.infoValue}>
                  {bill.patient?.mobile_no || bill.patient_mobile || 'N/A'}
                </Text>
              </View>
              {bill.patient?.uhid_no && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>UHID</Text>
                  <Text style={styles.infoValue}>{bill.patient.uhid_no}</Text>
                </View>
              )}
              {bill.patient?.address && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Address</Text>
                  <Text style={[styles.infoValue, styles.addressText]}>
                    {typeof bill.patient.address === 'object'
                      ? `${bill.patient.address.addressline1 || ''}${
                          bill.patient.address.addressline2
                            ? ', ' + bill.patient.address.addressline2
                            : ''
                        }${
                          bill.patient.address.city_name
                            ? ', ' + bill.patient.address.city_name
                            : ''
                        }${
                          bill.patient.address.pincode
                            ? ' - ' + bill.patient.address.pincode
                            : ''
                        }`.trim()
                      : bill.patient.address}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Doctor Info Card */}
          {bill.doctor_name && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Icon
                  iconType="Feather"
                  name="activity"
                  size={18}
                  color={Colors.LogoColor}
                />
                <Text style={styles.cardTitle}>Consultation</Text>
              </View>
              <View style={styles.cardContent}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Doctor</Text>
                  <Text style={styles.infoValue}>
                    {bill.doctor_name || bill.consultant_name || 'N/A'}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Therapy Items Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Icon
                iconType="Feather"
                name="list"
                size={18}
                color={Colors.LogoColor}
              />
              <Text style={styles.cardTitle}>Bill Details </Text>
            </View>
            <View style={styles.cardContent}>
              {BillItems.map((item, index) => {
                const title = item.title || 'Item';
                const description = item.description;
                const quantity = item.quantity || '1';
                const rate = item.unit_price || '0';
                const amount = item.net_amount || item.amount || '0';
                const discount = item.discount;

                return (
                  <View key={index} style={styles.therapyItem}>
                    <View style={styles.therapyHeader}>
                      <View style={styles.therapyLeft}>
                        <Text style={styles.therapyName}>{title}</Text>
                        {description && (
                          <Text style={styles.therapyCode}>{description}</Text>
                        )}
                        {discount && (
                          <Text style={styles.therapyDiscount}>
                            Discount: {discount}
                          </Text>
                        )}
                      </View>
                      <Text style={styles.therapyAmount}>
                        ₹{parseFloat(amount).toFixed(2)}
                      </Text>
                    </View>
                    <View style={styles.therapyFooter}>
                      <Text style={styles.therapyDetail}>
                        {quantity} × ₹{parseFloat(rate).toFixed(2)}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Bill Summary Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Icon
                iconType="Feather"
                name="file-text"
                size={18}
                color={Colors.LogoColor}
              />
              <Text style={styles.cardTitle}>Bill Summary</Text>
            </View>
            <View style={styles.cardContent}>
              {bill.sub_total && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Subtotal</Text>
                  <Text style={styles.summaryValue}>
                    ₹{parseFloat(bill.sub_total).toFixed(2)}
                  </Text>
                </View>
              )}
              {bill.item_discount_amount &&
                parseFloat(bill.item_discount_amount) > 0 && (
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Item Discount</Text>
                    <Text style={[styles.summaryValue, styles.discountText]}>
                      - ₹{parseFloat(bill.item_discount_amount).toFixed(2)}
                    </Text>
                  </View>
                )}
              {bill.invoice_discount_amount &&
                parseFloat(bill.invoice_discount_amount) > 0 && (
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Invoice Discount</Text>
                    <Text style={[styles.summaryValue, styles.discountText]}>
                      - ₹{parseFloat(bill.invoice_discount_amount).toFixed(2)}
                    </Text>
                  </View>
                )}
              {bill.tax_amount && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>GST</Text>
                  <Text style={styles.summaryValue}>
                    ₹{parseFloat(bill.tax_amount).toFixed(2)}
                  </Text>
                </View>
              )}
              {bill.roundoff_amount &&
                parseFloat(bill.roundoff_amount) !== 0 && (
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Round Off</Text>
                    <Text style={styles.summaryValue}>
                      ₹{parseFloat(bill.roundoff_amount).toFixed(2)}
                    </Text>
                  </View>
                )}
              <View style={styles.divider} />
              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total Amount</Text>
                <Text style={styles.totalValue}>
                  ₹
                  {parseFloat(
                    bill.net_amount || bill.total_amount || 0,
                  ).toFixed(2)}
                </Text>
              </View>
              {bill.paid_amount && parseFloat(bill.paid_amount) > 0 && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Paid</Text>
                  <Text style={[styles.summaryValue, styles.paidText]}>
                    ₹{parseFloat(bill.paid_amount).toFixed(2)}
                  </Text>
                </View>
              )}
              {bill.balance_amount && parseFloat(bill.balance_amount) !== 0 && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Balance Due</Text>
                  <Text style={[styles.summaryValue, styles.balanceText]}>
                    ₹{parseFloat(bill.balance_amount).toFixed(2)}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Payment Details Card */}
          {bill.payments && bill.payments.length > 0 && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Icon
                  iconType="Feather"
                  name="credit-card"
                  size={18}
                  color={Colors.LogoColor}
                />
                <Text style={styles.cardTitle}>Payment History</Text>
              </View>
              <View style={styles.cardContent}>
                {bill.payments.map((payment, idx) => {
                  const getPaymentMode = () => {
                    if (
                      payment.mode_of_payment === 1 ||
                      payment.mode_of_payment === '1'
                    )
                      return 'Cash';
                    if (
                      payment.mode_of_payment === 2 ||
                      payment.mode_of_payment === '2'
                    )
                      return 'Cheque';
                    if (
                      payment.mode_of_payment === 3 ||
                      payment.mode_of_payment === '3'
                    )
                      return 'Card';
                    if (
                      payment.mode_of_payment === 4 ||
                      payment.mode_of_payment === '4'
                    )
                      return 'UPI';
                    return 'Other';
                  };

                  const getPaymentIcon = () => {
                    if (
                      payment.mode_of_payment === 1 ||
                      payment.mode_of_payment === '1'
                    )
                      return 'dollar-sign';
                    if (
                      payment.mode_of_payment === 4 ||
                      payment.mode_of_payment === '4'
                    )
                      return 'smartphone';
                    return 'credit-card';
                  };

                  const getPaymentType = () => {
                    if (
                      payment.receipt_type === 6 ||
                      payment.receipt_type === '6'
                    ) {
                      return 'Refund';
                    }
                    return 'Received';
                  };

                  const getPaymentTypeColor = () => {
                    if (
                      payment.receipt_type === 6 ||
                      payment.receipt_type === '6'
                    ) {
                      return '#F44336';
                    }
                    return '#4CAF50';
                  };

                  return (
                    <View key={idx} style={styles.paymentItem}>
                      <View style={styles.paymentTopRow}>
                        <View style={styles.paymentTypeContainer}>
                          <View
                            style={[
                              styles.paymentTypeBadge,
                              {backgroundColor: getPaymentTypeColor() + '20'},
                            ]}>
                            <Text
                              style={[
                                styles.paymentTypeText,
                                {color: getPaymentTypeColor()},
                              ]}>
                              {getPaymentType()}
                            </Text>
                          </View>
                          {payment.date && (
                            <Text style={styles.paymentDate}>
                              {payment.date}
                            </Text>
                          )}
                        </View>
                        <Text
                          style={[
                            styles.paymentAmount,
                            {color: getPaymentTypeColor()},
                          ]}>
                          {payment.receipt_type === 6 ||
                          payment.receipt_type === '6'
                            ? '-'
                            : ''}
                          ₹{parseFloat(payment.amount || 0).toFixed(2)}
                        </Text>
                      </View>
                      <View style={styles.paymentHeader}>
                        <View style={styles.paymentMode}>
                          <Icon
                            iconType="Feather"
                            name={getPaymentIcon()}
                            size={14}
                            color={Colors.LogoColor}
                          />
                          <Text style={styles.paymentModeText}>
                            {getPaymentMode()}
                          </Text>
                        </View>
                        {payment.receipt_no && (
                          <Text style={styles.paymentReceiptNo}>
                            {payment.receipt_no}
                          </Text>
                        )}
                      </View>
                      {payment.transaction_no && (
                        <Text style={styles.paymentRef}>
                          Ref: {payment.transaction_no}
                        </Text>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* Notes Card */}
          {bill.notes && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Icon
                  iconType="Feather"
                  name="message-square"
                  size={18}
                  color={Colors.LogoColor}
                />
                <Text style={styles.cardTitle}>Notes</Text>
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.notesText}>{bill.notes}</Text>
              </View>
            </View>
          )}

          {/* Footer Info */}
          <View style={styles.footer}>
            <View style={styles.footerRow}>
              <Icon
                iconType="Feather"
                name="user-check"
                size={12}
                color="#999"
              />
              <Text style={styles.footerText}>
                Created by: {bill.created_by_name || 'N/A'}
              </Text>
            </View>
          </View>
        </ScrollView>
      </Container>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: '#f8f9fa'},
  container: {flex: 1, backgroundColor: '#f8f9fa'},
  scrollContent: {paddingBottom: scale(30)},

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
  categoryBadge: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
    borderRadius: scale(20),
    backgroundColor: '#E3F2FD',
  },
  categoryText: {
    fontSize: scale.font(11),
    fontWeight: '700',
    letterSpacing: 0.5,
    color: '#1976D2',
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
  addressText: {
    textAlign: 'right',
    lineHeight: scale.font(18),
  },

  // Therapy Items
  therapyItem: {
    backgroundColor: '#f8f9fa',
    borderRadius: scale(12),
    padding: scale(14),
    marginBottom: scale(10),
    borderLeftWidth: 3,
    borderLeftColor: Colors.LogoColor,
  },
  therapyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: scale(8),
  },
  therapyLeft: {
    flex: 1,
    marginRight: scale(12),
  },
  therapyName: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: scale(4),
  },
  therapyCode: {
    fontSize: scale.font(11),
    color: '#999',
    marginTop: scale(2),
  },
  therapyDiscount: {
    fontSize: scale.font(11),
    color: '#FF9800',
    fontWeight: '500',
    marginTop: scale(2),
  },
  therapyAmount: {
    fontSize: scale.font(16),
    fontWeight: 'bold',
    color: Colors.LogoColor,
  },
  therapyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  therapyDetail: {
    fontSize: scale.font(12),
    color: '#666',
  },

  // Summary
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: scale(8),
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
    backgroundColor: '#e9ecef',
    marginVertical: scale(8),
  },
  totalLabel: {
    fontSize: scale.font(16),
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  totalValue: {
    fontSize: scale.font(18),
    fontWeight: 'bold',
    color: Colors.LogoColor,
  },
  paidText: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  balanceText: {
    color: '#F44336',
    fontWeight: '600',
  },
  discountText: {
    color: '#FF9800',
    fontWeight: '600',
  },

  // Payment Items
  paymentItem: {
    backgroundColor: '#f8f9fa',
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: scale(10),
  },
  paymentTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: scale(8),
  },
  paymentTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  paymentTypeBadge: {
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    borderRadius: scale(12),
  },
  paymentTypeText: {
    fontSize: scale.font(11),
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(6),
  },
  paymentMode: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  paymentModeText: {
    fontSize: scale.font(12),
    fontWeight: '500',
    color: '#1a1a1a',
  },
  paymentAmount: {
    fontSize: scale.font(16),
    fontWeight: 'bold',
  },
  paymentReceiptNo: {
    fontSize: scale.font(11),
    color: '#666',
    fontWeight: '500',
  },
  paymentDate: {
    fontSize: scale.font(11),
    color: '#666',
  },
  paymentRef: {
    fontSize: scale.font(11),
    color: '#999',
    marginTop: scale(4),
  },

  // Notes
  notesText: {
    fontSize: scale.font(13),
    color: '#555',
    lineHeight: scale.font(20),
  },

  // Footer
  footer: {
    paddingHorizontal: scale(16),
    paddingVertical: scale(12),
    marginTop: scale(8),
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
  },
  footerText: {
    fontSize: scale.font(12),
    color: '#999',
  },
  errorText: {
    textAlign: 'center',
    marginTop: scale(40),
    fontSize: scale.font(14),
    color: '#999',
  },
});
