import React, {useEffect, useState} from 'react';
import {StyleSheet, Platform, UIManager, ActivityIndicator} from 'react-native';
import Colors from '@configs/Colors';
import Routes from '@configs/Routes';
import {useNavigation} from '@react-navigation/native';
import CardList from '@components/CardList';
import ModalDeleteConfirm from '@components/ModalDeleteConfirm';
import {AlertError, AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import {deleteSourcepanel, getSourcepanel} from '@services/masterSourcepanel';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export default function MasterSourcePanel({navigation}) {
  const {navigate} = useNavigation();
  useCustomBack(Routes.setting.main);
  const [SourcePanel, setSourcePanel] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteItem, setDeleteItem] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const fetchSource = async () => {
    try {
      setLoading(true);
      const response = await getSourcepanel();
      if (response.status === 200) {
        setSourcePanel(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching Source Panel:', error);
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
      const res = await deleteSourcepanel(deleteItem.id);
      if (res.status === 200) {
        AlertSuccess('Deleted', res.data.message || ' deleted successfully');
        fetchSource();
      } else {
        AlertError('Error', 'Failed to delete Source Panel');
      }
    } catch (error) {
      // console.error('Error deleting Source Panel:', error);
      AlertError('Error', 'Failed to delete Source Panel');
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
    fetchSource();
  }, []);

  // Configuration for the list
  const listConfig = {
    title: 'Source Panel',
    tabs: [],
    filterLogic: (item, tab) => {
      if (tab === 'All') return true;
      return item.status === tab;
    },
    cardConfig: {
      titleField: 'name',
      subtitleFields: [],
      expandedFields: [
        {
          title: 'Source Panel Details',
          icon: 'clipboard-text',
          iconType: 'MaterialCommunityIcons',
          fields: [
            {key: 'consulting_charge', label: 'Consulting Charge'},
            {key: 'followup_charge', label: 'Followup Charge'},
            {key: 'discount', label: 'Discount'},
            {key: 'commission', label: 'Commission'},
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
        {
          type: 'small',
          action: 'delete',
          text: 'Delete',
          icon: 'trash-2',
          iconColor: Colors.Red,
          textColor: Colors.Red,
          style: {borderColor: Colors.Red},
        },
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
      {
        key: 'delete',
        text: 'Delete',
        icon: 'delete',
        color: '#e53935',
      },
    ],
    addButtonConfig: {
      text: '+ Add New',
      route: Routes.setting.AddEditSourcePanel,
    },
    emptyStateConfig: {
      icon: 'clipboard-list',
      title: 'No Source Panel Records Found',
      subtitle: 'Try adjusting your filters or add a new Source Panel.',
    },
  };

  const handleActionPress = (action, item) => {
    console.log(`Action: ${action}`, item);
    // Handle different actions
    switch (action) {
      case 'edit':
        navigate(Routes.setting.AddEditSourcePanel, {
          Id: item.id,
          editItems: item,
          mode: 'edit',
        });
        break;
      case 'delete':
        confirmDelete(item);
        break;
    }
  };

  const handleMenuActionPress = (action, item) => {
    console.log(`Menu Action: ${action}`, item);
    // Handle menu actions
    switch (action) {
      case 'edit':
        navigate(Routes.setting.AddEditSourcePanel, {
          Id: item.id,
          editItems: item,
          mode: 'edit',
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
        data={SourcePanel}
        listConfig={listConfig}
        onActionPress={handleActionPress}
        onMenuActionPress={handleMenuActionPress}
        navigation={navigation}
        onPullToRefresh={fetchSource}
      />
      <ModalDeleteConfirm
        visible={showDeleteModal}
        onCancel={cancelDelete}
        onConfirm={handleDelete}
        message="Are you sure you want to delete this ?"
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
