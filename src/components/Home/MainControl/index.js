import React, {memo, useMemo} from 'react';
import {View, StyleSheet} from 'react-native';
import Theme from '../../../style/Theme';
import {Routes} from '../../../configs';
import FeatureItem from '../../FeatureItem';
import {useTheme} from '../../../configs/Theme';
import FeatureItemIcon from '@components/FeatureItem/FeatureItemIcon';
import scale from '@utils/scale';
import {FEATURES} from '@configs/featureFlags';
import {usePermission} from '@hooks/usePermission';

const mainFeature = [
  {
    icon: 'account-clock',
    iconType: 'MaterialCommunityIcons',
    title: 'Followup Patient',
    route: Routes.followupPatient,
    enabled: FEATURES.FOLLOWUP_PATIENT,
    permission: 'dashboard.followup', // Backend permission
  },
  {
    icon: 'timer',
    iconType: 'MaterialIcons',
    title: 'Waiting List',
    route: Routes.waitingList,
    enabled: FEATURES.WAITING_LIST,
    permission: 'dashboard.waiting_patient',
  },
  {
    icon: 'history',
    iconType: 'MaterialIcons',
    title: 'Recent Patient',
    route: Routes.recentpatient,
    enabled: FEATURES.RECENT_PATIENT,
    permission: 'dashboard.recent_patient',
  },
  {
    icon: 'account-plus',
    iconType: 'MaterialCommunityIcons',
    title: 'New Patient',
    route: Routes.PatientCreate,
    enabled: FEATURES.NEW_PATIENT,
    permission: 'patient.basic_details',
  },
  {
    icon: 'calendar-today',
    iconType: 'MaterialIcons',
    title: "Today's Appointment",
    route: Routes.CalendarView,
    enabled: FEATURES.TODAY_APPOINTMENT,
    permission: 'appointment.consultation',
  },
  {
    icon: 'medical-bag',
    iconType: 'MaterialCommunityIcons',
    title: 'Adviced Therapy',
    route: Routes.advisedTherapyList,
    enabled: FEATURES.ADVISED_THERAPY,
    permission: 'therapy.app',
  },
  {
    icon: 'settings',
    iconType: 'MaterialIcons',
    title: 'Settings',
    route: Routes.setting.main,
    enabled: FEATURES.SETTINGS,
    permission: 'settings.roles',
  },
  {
    icon: 'spa',
    iconType: 'MaterialCommunityIcons',
    title: 'Therapy List',
    route: Routes.TherapyList,
    enabled: FEATURES.THERAPY_LIST,
    permission: 'therapy.app',
  },
  {
    icon: 'pill',
    iconType: 'MaterialCommunityIcons',
    title: 'Medicine List',
    route: Routes.MedicineStock,
    enabled: FEATURES.INVENTORY_MEDICINE_STOCK,
    permission: 'inventory.medicine_stock',
  },
  {
    icon: 'account-remove',
    iconType: 'MaterialCommunityIcons',
    title: 'Dropout Patient',
    route: Routes.dropoutPatient,
    enabled: FEATURES.DROPOUT_PATIENT,
    permission: 'patient.all_view',
  },
  {
    icon: 'analytics',
    iconType: 'MaterialIcons',
    title: 'Analytics',
    route: Routes.analytics.main,
    enabled: FEATURES.ANALYTICS,
    permission: 'dashboard',
  },
  {
    icon: 'qrcode',
    title: 'Send Link / QR Code',
    route: Routes.sendLinkQrCode,
    enabled: FEATURES.SEND_LINK_QR,
    permission: 'dashboard.sms',
  },
  {
    icon: 'wallet',
    iconType: 'MaterialCommunityIcons',
    title: 'Wallet',
    route: Routes.wallet,
    enabled: FEATURES.WALLET,
    permission: 'patient.payment',
  },
  {
    icon: 'message-text',
    iconType: 'MaterialCommunityIcons',
    title: 'Communication',
    route: Routes.AccountStack,
    enabled: FEATURES.COMMUNICATION,
    permission: 'dashboard.sms',
  },
  {
    icon: 'receipt',
    iconType: 'MaterialCommunityIcons',
    title: 'Billing',
    route: Routes.BillList,
    enabled: FEATURES.BILLING,
    permission: 'patient.bill_history',
  },
];

const MainControl = memo(() => {
  const {theme} = useTheme();
  const {can, canAny, getAllPermissions, canAccessModule} = usePermission();

  const visibleFeatures = useMemo(() => {
    const userPermissions = getAllPermissions();

    return mainFeature.filter(item => {
      if (item.enabled === false) {
        return false;
      }

      if (item.permission) {
        if (Array.isArray(item.permission)) {
          return item.permission.some(permissionPattern => {
            return userPermissions.some(userPerm =>
              userPerm.startsWith(permissionPattern),
            );
          });
        }

        return userPermissions.some(
          userPerm =>
            userPerm.startsWith(item.permission) ||
            userPerm === item.permission,
        );
      }

      return true;
    });
  }, [getAllPermissions]);

  const TotalCols = visibleFeatures.length;

  return (
    <View style={styles.container}>
      {visibleFeatures.map(item => (
        <FeatureItemIcon
          {...item}
          key={item.title}
          style={{backgroundColor: theme.backgroundItem}}
          cols={TotalCols}
        />
      ))}
    </View>
  );
});

export default MainControl;

const styles = StyleSheet.create({
  container: {
    ...Theme.flexDirection,
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    marginTop: scale(40),
  },
});
