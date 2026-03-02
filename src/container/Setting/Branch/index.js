import React, {useContext, useEffect, useMemo, useState} from 'react';
import {
  StyleSheet,
  Platform,
  UIManager,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Colors from '@configs/Colors';
import Routes from '@configs/Routes';
import {useNavigation} from '@react-navigation/native';
import CardList from '@components/CardList';
import api from '@configs/api';
import ModalDeleteConfirm from '@components/ModalDeleteConfirm';
import {AlertError, AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import {AuthContext} from '@context/AuthContext';
import getProfileLabels from '@utils/getProfileLabels';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export default function Branch({navigation}) {
  const {navigate} = useNavigation();
  useCustomBack(Routes.AccountStack);
  const {user} = useContext(AuthContext);
  const [branches, setBranch] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteItem, setDeleteItem] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const SoftwareType = user?.software_type;
  const labels = useMemo(() => getProfileLabels(SoftwareType), [SoftwareType]);

  const branchAddon = useMemo(() => {
    const details = user?.active_subscription?.details || [];
    return details.find(detail => detail?.status === 10);
  }, [user]);

  const maxBranches = useMemo(() => {
    const qty = Number(branchAddon?.qty) || 0;
    // Base allowance is 1 branch, plus any addon quantity
    return qty + 1;
  }, [branchAddon]);
  const fetchBranch = async () => {
    try {
      const response = await api.branchList();
      if (response.status === 200) {
        setBranch(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching branch:', error);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = item => {
    setDeleteItem(item);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!deleteItem) {
      return;
    }
    try {
      await api.deleteBranch(deleteItem.id);
      AlertSuccess('Deleted', 'Branch removed successfully');
      fetchBranch();
    } catch (error) {
      console.error('Error deleting Branch:', error);
      AlertError('Error', 'Failed to delete Branch');
    } finally {
      setShowDeleteModal(false);
      setDeleteItem(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteItem(null);
  };

  useEffect(() => {
    fetchBranch();
  }, []);

  const handleAddBranch = () => {
    if (branches.length >= maxBranches) {
      Alert.alert(
        'Upgrade plan required',
        'You have reached your branch limit. Upgrade your plan to add more branches.',
        [
          {text: 'Cancel', style: 'cancel'},
          {
            text: 'Upgrade Plan',
            onPress: () => navigate(Routes.setting.MySubscriptionPlan),
          },
        ],
      );
      return;
    }

    navigate(Routes.setting.BranchAddOrUpdate);
  };

  // Configuration for the list
  const listConfig = {
    title: 'Branch List',
    tabs: ['All', 'Active', 'Inactive'],
    filterLogic: (item, tab) => {
      if (tab === 'All') return true;
      return item.status === tab;
    },
    cardConfig: {
      titleField: 'name',
      subtitleFields: [
        {
          key: 'email',
          label: 'Email',
          icon: 'mail',
        },
        {
          key: 'trade_name',
          label: labels.tradeNameLabel || 'Trade Name',
          iconType: 'Feather',
          icon: 'tag',
        },
        {
          key: 'legal_name',
          label: 'Legal Name',
          iconType: 'FontAwesome5',
          icon: 'id-card',
        },
      ],
      expandedFields: [
        {
          title: 'Branch Details',
          icon: 'domain',
          iconType: 'MaterialCommunityIcons',
          fields: [
            {key: 'id', label: 'ID'},
            {key: 'register_no', label: 'Registration Number'},
            {key: 'email', label: 'Email'},
            {key: 'mobile_no', label: 'Mobile Number'},
            {key: 'created_at', label: 'Created Date'},
            {
              key: 'updated_at',
              label: 'Last Modified',
              defaultValue: 'Never',
            },
          ],
        },
      ],
      actionButtons: [
        {
          type: 'small',
          action: 'edit',
          text: 'Edit',
          icon: 'edit',
          iconColor: Colors.LogoColor,
          textColor: Colors.LogoColor,
          style: {borderColor: Colors.LogoColor},
        },
        // {
        //   type: 'small',
        //   action: 'delete',
        //   text: 'Delete',
        //   icon: 'trash-2',
        //   iconColor: Colors.Red,
        //   textColor: Colors.Red,
        //   style: {borderColor: Colors.Red},
        // },
      ],
    },
    menuActions: [
      {
        key: 'edit',
        text: 'Edit',
        icon: 'edit',
        color: '#333',
        divider: true,
      },
      // {
      //   key: 'delete',
      //   text: 'Delete',
      //   icon: 'delete',
      //   color: '#e53935',
      // },
    ],
    addButtonConfig: {
      text: '+ Add New',
      route: Routes.setting.BranchAddOrUpdate,
      onPress: handleAddBranch,
    },
    emptyStateConfig: {
      icon: 'users',
      title: 'No Branch found',
      subtitle: 'Try adjusting your filters or add a new Branch',
    },
  };

  const handleActionPress = (action, item) => {
    // console.log(`Action: ${action}`, item);
    // Handle different actions
    switch (action) {
      case 'edit':
        navigate(Routes.setting.BranchAddOrUpdate, {
          Id: item.id,
          mode: 'edit',
          branch: item,
        });
        break;
      case 'delete':
        confirmDelete(item);
        break;
    }
  };

  const handleMenuActionPress = (action, item) => {
    // console.log(`Menu Action: ${action}`, item);
    // Handle menu actions
    switch (action) {
      case 'edit':
        navigate(Routes.setting.BranchAddOrUpdate, {
          Id: item.id,
          mode: 'edit',
          branch: item,
        });
        break;
      case 'delete':
        confirmDelete(item);
        break;
    }
  };

  if (loading) {
    return (
      <ActivityIndicator
        style={{flex: 1, justifyContent: 'center'}}
        size="large"
        color={Colors.LogoColor}
      />
    );
  }

  return (
    <>
      <CardList
        data={branches}
        listConfig={listConfig}
        onActionPress={handleActionPress}
        onMenuActionPress={handleMenuActionPress}
        navigation={navigation}
      />
      <ModalDeleteConfirm
        visible={showDeleteModal}
        onCancel={cancelDelete}
        onConfirm={handleDelete}
        message="Are you sure you want to delete this branch?"
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.GrayWhite || '#f5f5f5',
  },
});
