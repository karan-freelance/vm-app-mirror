import React, {memo} from 'react';
import {View, StyleSheet, ScrollView, Alert} from 'react-native';
import Theme from '@style/Theme';
import Routes from '@configs/Routes';
import {useTheme} from '@configs/Theme';
import FeatureItemIcon from '@components/FeatureItem/FeatureItemIcon';
import scale from '@utils/scale';
import Container from '@components/Layout/Container';
import {useNavigation} from '@react-navigation/native';
import {FEATURES} from '@configs/featureFlags';

const inventoryModules = [
  {
    icon: 'receipt',
    iconType: 'MaterialIcons',
    title: 'Purchase Bills',
    route: Routes.PurchaseBillList,
    enabled: FEATURES.INVENTORY_PURCHASE_BILLS,
  },
  {
    icon: 'cart-plus',
    iconType: 'MaterialCommunityIcons',
    title: 'Purchase Orders',
    route: Routes.PurchaseOrderList,
    enabled: FEATURES.INVENTORY_PURCHASE_ORDERS,
  },
  {
    icon: 'cart-remove',
    iconType: 'MaterialCommunityIcons',
    title: 'Purchase Returns',
    route: Routes.PurchaseReturnList,
    enabled: FEATURES.INVENTORY_PURCHASE_RETURNS,
  },
  {
    icon: 'pill',
    iconType: 'MaterialCommunityIcons',
    title: 'Medicine List',
    route: Routes.MedicineStock,
    enabled: FEATURES.INVENTORY_MEDICINE_STOCK,
  },
  {
    icon: 'currency-usd',
    iconType: 'MaterialCommunityIcons',
    title: 'Stock Values',
    route: Routes.StockValues,
    enabled: FEATURES.INVENTORY_MEDICINE_STOCK,
  },
  {
    icon: 'history',
    iconType: 'MaterialIcons',
    title: 'Stock History',
    route: Routes.StockHistory,
    enabled: FEATURES.INVENTORY_MEDICINE_STOCK,
  },
  {
    icon: 'description',
    iconType: 'MaterialIcons',
    title: 'Stock Statement',
    route: Routes.StockStatement,
    enabled: FEATURES.INVENTORY_MEDICINE_STOCK,
  },

  {
    icon: 'file-chart',
    iconType: 'MaterialCommunityIcons',
    title: 'Reports',
    // route: Routes.StockReports,
    enabled: FEATURES.INVENTORY_REPORTS, // dev-only
  },
  {
    icon: 'database-import',
    iconType: 'MaterialCommunityIcons',
    title: 'Import Stock',
    // route: Routes.ImportStock,
    enabled: FEATURES.INVENTORY_IMPORT_STOCK, // dev-only
  },
  {
    icon: 'flask',
    iconType: 'MaterialCommunityIcons',
    title: 'Composition',
    // route: Routes.Composition,
    enabled: FEATURES.INVENTORY_COMPOSITION, // dev-only
  },
  {
    icon: 'store',
    iconType: 'MaterialIcons',
    title: 'Store Requests',
    // route: Routes.StoreRequests,
    enabled: FEATURES.INVENTORY_STORE_REQUESTS, // dev-only
  },
];

const visibleInventoryModules = inventoryModules.filter(
  x => x.enabled !== false,
);
const TotalCols = visibleInventoryModules.length;

const InventoryHome = memo(() => {
  const {theme} = useTheme();
  const {navigate} = useNavigation();

  const handlePress = item => {
    if (item.route && !item.route.startsWith('Placeholder_')) {
      navigate(item.route);
    } else {
      Alert.alert('Coming Soon', 'This module is under development.');
    }
  };

  return (
    <Container style={{flex: 1}}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.container}>
          {visibleInventoryModules.map(item => (
            <FeatureItemIcon
              {...item}
              key={item.title}
              style={{backgroundColor: theme.backgroundItem}}
              onPress={() => handlePress(item)}
              cols={TotalCols}
            />
          ))}
        </View>
      </ScrollView>
    </Container>
  );
});

export default InventoryHome;

const styles = StyleSheet.create({
  scrollContainer: {
    paddingBottom: scale(20),
  },
  container: {
    ...Theme.flexDirection,
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    marginTop: scale(20), // Adjusted margin
    paddingHorizontal: scale(24), // Basic padding matched with Home container
  },
});
