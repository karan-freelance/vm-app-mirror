'use client';

import {useEffect, useState} from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import {useRoute, useNavigation} from '@react-navigation/native';
import Container from '@components/Layout/Container';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import Icon from '@components/Icon';
import useCustomBack from '@hooks/useCustomBack';
import Routes from '@configs/Routes';
import * as purchaseOrderService from '@services/purchaseOrderService';
import {AlertError} from '@configs/alert';

const getStatusName = status => {
  if (status === 1) return 'APPROVED';
  if (status === 3) return 'CANCELLED';
  return 'DRAFT';
};

const getStatusColor = status => {
  if (status === 1) return '#4CAF50';
  if (status === 3) return '#F44336';
  return '#9E9E9E';
};

export default function PurchaseOrderView() {
  const {params} = useRoute();
  const {navigate} = useNavigation();
  const {poId} = params || {};

  useCustomBack(Routes.PurchaseOrderList);

  const [po, setPo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (poId) {
      loadPurchaseOrder();
    }
  }, [poId]);

  const loadPurchaseOrder = async () => {
    try {
      setLoading(true);
      const response = await purchaseOrderService.getPurchaseOrderById(poId);
      if (response?.data?.success && response.data.data) {
        setPo(response.data.data);
      } else {
        setPo(null);
      }
    } catch (error) {
      AlertError('Error', error.message || 'Failed to load purchase order');
      setPo(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </Container>
    );
  }

  if (!po) {
    return (
      <Container style={styles.container}>
        <Text style={styles.errorText}>No purchase order data available</Text>
      </Container>
    );
  }

  const handleEdit = () => {
    navigate(Routes.AddEditPurchaseOrder, {poId: po.id, mode: 'edit'});
  };

  const handleAddBill = () => {
    navigate(Routes.AddEditPurchaseBill, {fromPOId: po.id, mode: 'add'});
  };

  const handleViewBill = () => {
    if (po.linked_purchase_bill_id) {
      navigate(Routes.PurchaseBillView, {billId: po.linked_purchase_bill_id});
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Container style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.headerLabel}>PO Number</Text>
                <Text style={styles.headerInvoiceNo}>{po.po_no || 'N/A'}</Text>
              </View>
              <View style={styles.headerBadges}>
                <View
                  style={[
                    styles.statusBadge,
                    {backgroundColor: getStatusColor(po.status) + '20'},
                  ]}>
                  <Text
                    style={[
                      styles.statusText,
                      {color: getStatusColor(po.status)},
                    ]}>
                    {getStatusName(po.status)}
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
                <Text style={styles.headerDate}>{po.po_date || 'N/A'}</Text>
              </View>
            </View>
          </View>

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
                <Text style={styles.infoValue}>
                  {po.supplier_name || po.supplier?.name || 'N/A'}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Icon
                iconType="Feather"
                name="file-text"
                size={18}
                color={Colors.LogoColor}
              />
              <Text style={styles.cardTitle}>Order Details</Text>
            </View>
            <View style={styles.cardContent}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Expected Ship Date</Text>
                <Text style={styles.infoValue}>
                  {po.expected_ship_date || '-'}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Ship to Branch</Text>
                <Text style={styles.infoValue}>{po.branch?.name || '-'}</Text>
              </View>
            </View>
          </View>

          <View style={styles.card}>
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
              {(po.items || []).map((item, index) => (
                <View key={index} style={styles.itemRow}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemName}>
                      {item.medicine?.name || item.description || 'Item'}
                    </Text>
                    <Text style={styles.itemAmount}>
                      ₹{parseFloat(item.amount || 0).toFixed(2)}
                    </Text>
                  </View>
                  <Text style={styles.itemDetail}>
                    {item.qty} x ₹{item.unit_cost}
                  </Text>
                  <View style={styles.dividerLight} />
                </View>
              ))}
            </View>
          </View>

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
                <Text style={styles.summaryValue}>₹{po.sub_total}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Tax</Text>
                <Text style={styles.summaryValue}>₹{po.tax_amount}</Text>
              </View>
              <View style={[styles.divider, {marginVertical: 10}]} />
              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>₹{po.total_amount}</Text>
              </View>
            </View>
          </View>

          {po.remark ? (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Icon
                  iconType="Feather"
                  name="message-square"
                  size={18}
                  color={Colors.LogoColor}
                />
                <Text style={styles.cardTitle}>Remark</Text>
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.remarkText}>{po.remark}</Text>
              </View>
            </View>
          ) : null}

          <View style={{padding: scale(16)}}>
            {po.status === 0 && (
              <TouchableOpacity onPress={handleEdit} style={styles.editButton}>
                <Text style={styles.editButtonText}>Edit PO</Text>
              </TouchableOpacity>
            )}
            {!po.linked_purchase_bill_id && (
              <TouchableOpacity
                onPress={handleAddBill}
                style={[styles.editButton, styles.addBillButton]}>
                <Text style={styles.editButtonText}>+ Add Bill from PO</Text>
              </TouchableOpacity>
            )}
            {po.linked_purchase_bill_id && (
              <TouchableOpacity
                onPress={handleViewBill}
                style={[styles.editButton, styles.viewBillButton]}>
                <Text style={styles.editButtonText}>
                  View Bill created from this PO
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={() => navigate(Routes.PurchaseOrderList)}
              style={styles.backButton}>
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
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
  loadingText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
  errorText: {textAlign: 'center', marginTop: 20, fontSize: 16, color: '#666'},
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
  headerBadges: {flexDirection: 'row', alignItems: 'center', gap: scale(8)},
  statusBadge: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
    borderRadius: scale(20),
  },
  statusText: {fontSize: scale.font(11), fontWeight: '700', letterSpacing: 0.5},
  headerBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerDateRow: {flexDirection: 'row', alignItems: 'center', gap: scale(6)},
  headerDate: {fontSize: scale.font(13), color: '#666'},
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
  cardTitle: {fontSize: scale.font(15), fontWeight: '600', color: '#1a1a1a'},
  cardContent: {padding: scale(16)},
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: scale(10),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {fontSize: scale.font(13), color: '#666', flex: 1},
  infoValue: {
    fontSize: scale.font(13),
    color: '#1a1a1a',
    fontWeight: '500',
    flex: 1.5,
    textAlign: 'right',
  },
  itemRow: {marginBottom: 10},
  itemHeader: {flexDirection: 'row', justifyContent: 'space-between'},
  itemName: {fontWeight: '600', fontSize: 14, color: '#333'},
  itemAmount: {fontWeight: 'bold', color: Colors.LogoColor},
  itemDetail: {color: '#666', fontSize: 12, marginTop: 2},
  dividerLight: {height: 1, backgroundColor: '#f0f0f0', marginTop: 8},
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: scale(5),
  },
  summaryLabel: {fontSize: scale.font(13), color: '#666'},
  summaryValue: {fontSize: scale.font(13), color: '#1a1a1a', fontWeight: '500'},
  divider: {height: 1, backgroundColor: '#eee'},
  totalLabel: {fontSize: 16, fontWeight: 'bold'},
  totalValue: {fontSize: 16, fontWeight: 'bold', color: Colors.LogoColor},
  remarkText: {fontSize: scale.font(13), color: '#666'},
  editButton: {
    backgroundColor: Colors.LogoColor,
    padding: scale(15),
    borderRadius: scale(10),
    alignItems: 'center',
    marginBottom: scale(10),
  },
  addBillButton: {backgroundColor: '#4CAF50'},
  viewBillButton: {backgroundColor: Colors.primary},
  editButtonText: {color: '#fff', fontWeight: 'bold', fontSize: 16},
  backButton: {padding: scale(12), alignItems: 'center'},
  backButtonText: {color: '#666', fontSize: 14},
});
