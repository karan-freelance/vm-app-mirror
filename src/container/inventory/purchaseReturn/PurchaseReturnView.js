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
import * as purchaseReturnService from '@services/purchaseReturnService';
import {AlertError} from '@configs/alert';

export default function PurchaseReturnView() {
  const {params} = useRoute();
  const {navigate} = useNavigation();
  const {returnId} = params || {};

  useCustomBack(Routes.PurchaseReturnList);

  const [returnData, setReturnData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (returnId) loadReturn();
  }, [returnId]);

  const loadReturn = async () => {
    try {
      setLoading(true);
      const response = await purchaseReturnService.getPurchaseReturnById(
        returnId,
      );
      if (response?.data?.success && response.data.data) {
        setReturnData(response.data.data);
      } else {
        setReturnData(null);
      }
    } catch (error) {
      AlertError('Error', error.message || 'Failed to load purchase return');
      setReturnData(null);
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

  if (!returnData) {
    return (
      <Container style={styles.container}>
        <Text style={styles.errorText}>No purchase return data available</Text>
      </Container>
    );
  }

  const r = returnData;
  const billNo = r.purchase_bill?.bill_number || r.bill_number || 'N/A';
  const supplierName = r.supplier?.name || r.supplier_name || 'N/A';
  const createdByName = r.creator?.name || 'N/A';

  return (
    <SafeAreaView style={styles.safeArea}>
      <Container style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <View>
              <Text style={styles.headerLabel}>Return No</Text>
              <Text style={styles.headerTitle}>{r.return_no || 'N/A'}</Text>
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
              <Text style={styles.cardTitle}>Return Details</Text>
            </View>
            <View style={styles.cardContent}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Return Date</Text>
                <Text style={styles.infoValue}>{r.return_date || 'N/A'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Medicine Bill No</Text>
                <Text style={styles.infoValue}>{billNo}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Supplier</Text>
                <Text style={styles.infoValue}>{supplierName}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Remark</Text>
                <Text style={styles.infoValue}>{r.remark || '-'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Created By</Text>
                <Text style={styles.infoValue}>{createdByName}</Text>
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
              <Text style={styles.cardTitle}>Returned Items</Text>
            </View>
            <View style={styles.cardContent}>
              {(r.items || []).map((item, index) => (
                <View key={index} style={styles.itemRow}>
                  <Text style={styles.itemName}>
                    {item.medicine?.name || 'Item'}
                  </Text>
                  <View style={styles.itemDetailRow}>
                    <Text style={styles.itemDetail}>
                      Batch: {item.batch_no || '-'} | Exp:{' '}
                      {item.exp_date || '-'}
                    </Text>
                  </View>
                  <View style={styles.itemDetailRow}>
                    <Text style={styles.itemDetail}>
                      Old Qty: {item.old_qty} | New Qty: {item.new_qty} | Return
                      Qty: {item.return_qty}
                    </Text>
                  </View>
                  <View style={styles.itemDetailRow}>
                    <Text style={styles.itemDetail}>
                      Rate: ₹{item.rate} | Old Amount: ₹{item.old_amount} | New
                      Amount: ₹{item.new_amount}
                    </Text>
                  </View>
                  <View style={styles.itemDetailRow}>
                    <Text style={styles.reasonBadge}>
                      {item.reason === 'supplier_return'
                        ? 'Return stock to Supplier'
                        : 'Manual Edit / Invalid Item Stock'}
                    </Text>
                  </View>
                  <View style={styles.dividerLight} />
                </View>
              ))}
            </View>
          </View>

          <View style={{padding: scale(16)}}>
            <TouchableOpacity
              onPress={() => navigate(Routes.PurchaseReturnList)}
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
  headerLabel: {
    fontSize: scale.font(12),
    color: '#666',
    marginBottom: scale(4),
  },
  headerTitle: {fontSize: scale.font(20), fontWeight: 'bold', color: '#1a1a1a'},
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
  itemName: {fontWeight: '600', fontSize: 14, color: '#333'},
  itemDetailRow: {marginTop: 2},
  itemDetail: {color: '#666', fontSize: 12},
  reasonBadge: {
    fontSize: 11,
    color: Colors.LogoColor,
    fontWeight: '600',
    marginTop: 4,
  },
  dividerLight: {height: 1, backgroundColor: '#f0f0f0', marginTop: 8},
  backButton: {
    padding: scale(15),
    backgroundColor: Colors.LogoColor,
    borderRadius: scale(10),
    alignItems: 'center',
  },
  backButtonText: {color: '#fff', fontWeight: '600', fontSize: 14},
});
