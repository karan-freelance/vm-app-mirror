import React, {useEffect, useState} from 'react';
import {StyleSheet, Platform, UIManager, ActivityIndicator} from 'react-native';
import Colors from '@configs/Colors';
import Routes from '@configs/Routes';
import {useNavigation} from '@react-navigation/native';
import CardList from '@components/CardList';
import api from '@configs/api';
import ModalDeleteConfirm from '@components/ModalDeleteConfirm';
import {AlertError, AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import {deleteTherapy, getTherapy} from '@services/mastertherapy';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export default function TherapyMaster({navigation}) {
  const {navigate} = useNavigation();
  useCustomBack(Routes.setting.main);
  const [Therapy, setTherapy] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteItem, setDeleteItem] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const fetchTherapy = async () => {
    try {
      const response = await getTherapy();
      if (response.status === 200) {
        setTherapy(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching Therapy:', error);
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
      const res = await deleteTherapy(deleteItem.id);
      if (res.status === 200) {
        AlertSuccess('Deleted', res.data.message || ' deleted successfully');
        fetchTherapy();
      } else {
        AlertError('Error', 'Failed to delete Therapy');
      }
    } catch (error) {
      console.error('Error deleting Therapy:', error);
      AlertError('Error', 'Failed to delete Therapy');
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
    fetchTherapy();
  }, []);

  // Configuration for the list
  const listConfig = {
    title: 'Therapy',
    tabs: ['All', 'Active', 'Inactive'],
    filterLogic: (item, tab) => {
      if (tab === 'All') return true;
      return item.status === tab;
    },
    cardConfig: {
      titleField: 'name',
      subtitleFields: [
        {
          key: 'code',
          label: 'Code',
          icon: 'tag',
        },
        {
          key: 'category_name',
          label: 'Category',
          iconType: 'MaterialCommunityIcons',
          icon: 'medical-bag',
        },
      ],
      expandedFields: [
        {
          title: 'Therapy Details',
          icon: 'clipboard-text',
          iconType: 'MaterialCommunityIcons',
          fields: [
            {key: 'duration', label: 'Duration (min)'},
            {key: 'rate', label: 'Rate'},
            {key: 'no_of_therapists', label: 'No Of Therapists'},
            // {key: 'points', label: 'Points'},
            {
              key: 'session',
              label: 'Sessions',
              render: value =>
                Array.isArray(value) ? value.join(', ') : value,
            },
            {
              key: 'tax_percentage',
              label: 'Tax %',
              render: value => (value ? `${value}%` : 'N/A'),
            },
            {
              key: 'is_including_tax',
              label: 'Including GST',
              render: value => (value ? 'Yes' : 'No'),
            },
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
      route: Routes.setting.AddEditMasterTherapy,
    },
    emptyStateConfig: {
      icon: 'clipboard-list',
      title: 'No Therapy Records Found',
      subtitle: 'Try adjusting your filters or add a new Therapy.',
    },
  };

  const handleActionPress = (action, item) => {
    console.log(`Action: ${action}`, item);
    // Handle different actions
    switch (action) {
      case 'edit':
        navigate(Routes.setting.AddEditMasterTherapy, {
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
        navigate(Routes.setting.AddEditMasterTherapy, {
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
        data={Therapy}
        listConfig={listConfig}
        onActionPress={handleActionPress}
        onMenuActionPress={handleMenuActionPress}
        navigation={navigation}
        onPullToRefresh={fetchTherapy}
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
