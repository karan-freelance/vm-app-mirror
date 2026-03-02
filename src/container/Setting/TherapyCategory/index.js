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
import {deleteTherapycat, getTherapyCategory} from '@services/mastertherapy';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export default function TherapyCategory({navigation}) {
  const {navigate} = useNavigation();
  useCustomBack(Routes.setting.main);
  const [therapycat, setTherapycat] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteItem, setDeleteItem] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const fetchTherapycat = async () => {
    try {
      const response = await getTherapyCategory();
      if (response.status === 200) {
        setTherapycat(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching Therapycat:', error);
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
      const res = await deleteTherapycat(deleteItem.id);
      if (res.status === 200) {
        AlertSuccess(
          'Deleted',
          res.data.message || 'Category deleted successfully',
        );
        fetchTherapycat();
      } else {
        AlertError('Error', 'Failed to delete Therapycat');
      }
    } catch (error) {
      console.error('Error deleting Therapycat:', error);
      AlertError('Error', 'Failed to delete Therapycat');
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
    fetchTherapycat();
  }, []);

  // Configuration for the list
  const listConfig = {
    title: 'Therapy Category',
    tabs: ['All', 'Active', 'Inactive'],
    filterLogic: (item, tab) => {
      if (tab === 'All') return true;
      return item.status === tab;
    },
    cardConfig: {
      titleField: 'name',
      expandedFields: [
        {
          title: 'Details',
          icon: 'clipboard-list',
          iconType: 'FontAwesome5',
          fields: [
            {key: 'id', label: 'ID'},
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
      route: Routes.setting.AddEditTherapyCategory,
    },
    emptyStateConfig: {
      icon: 'clipboard-list',
      title: 'No Records found',
      subtitle: 'Try adjusting your filters or add a new Therapy category.',
    },
  };

  const handleActionPress = (action, item) => {
    console.log(`Action: ${action}`, item);
    // Handle different actions
    switch (action) {
      case 'edit':
        navigate(Routes.setting.AddEditTherapyCategory, {
          Id: item.id,
          Name: item.name,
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
        navigate(Routes.setting.AddEditTherapyCategory, {
          Id: item.id,
          Name: item.name,
          mode: 'edit',
        });
        break;
      case 'view':
        // navigate(Routes.Therapycat.ViewTherapycat, {TherapycatId: item.id});
        break;
      case 'reset-password':
        // Handle password reset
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
        data={therapycat}
        listConfig={listConfig}
        onActionPress={handleActionPress}
        onMenuActionPress={handleMenuActionPress}
        navigation={navigation}
      />
      <ModalDeleteConfirm
        visible={showDeleteModal}
        onCancel={cancelDelete}
        onConfirm={handleDelete}
        message="Are you sure you want to delete this Category?"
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
