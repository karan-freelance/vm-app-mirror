import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  Platform,
  UIManager,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import RenderHTML from 'react-native-render-html';
import Colors from '@configs/Colors';
import Routes from '@configs/Routes';
import {useNavigation} from '@react-navigation/native';
import CardList from '@components/CardList';
import api from '@configs/api';
import ModalDeleteConfirm from '@components/ModalDeleteConfirm';
import {AlertError, AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import {
  deleteTherapyPackage,
  getTherapyPackage,
} from '@services/masterTherapyPackage';
import Text from '@components/Text';
import {View} from 'react-native-animatable';
import scale from '@utils/scale';
import {deleteRole, GetRoles} from '@services/roles';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export default function Role({navigation}) {
  const {navigate} = useNavigation();
  useCustomBack(Routes.setting.main);
  const [Therapy, setTherapy] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteItem, setDeleteItem] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const fetchRoles = async () => {
    try {
      const response = await GetRoles();
      if (response.status === 200) {
        setTherapy(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching Package:', error);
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
      const res = await deleteRole(deleteItem.id);
      if (res.status === 200) {
        AlertSuccess('Deleted', res.data.message || ' deleted successfully');
        fetchRoles();
      } else {
        AlertError('Error', 'Failed to delete Package');
      }
    } catch (error) {
      console.error('Error deleting Package:', error);
      AlertError('Error', 'Failed to delete Package');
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
    fetchRoles();
  }, []);

  // Configuration for the list
  const listConfig = {
    title: 'Roles',
    tabs: ['All'], // Add Active/Inactive if needed later
    filterLogic: (item, tab) => true,

    cardConfig: {
      titleField: 'name',

      subtitleFields: [],

      expandedFields: [
        {
          title: 'Role Details',
          icon: 'user-shield',
          iconType: 'FontAwesome5',
          fields: [
            {
              key: 'created_at',
              label: 'Created On',
            },
            {
              key: 'updated_at',
              label: 'Last Updated',
              defaultValue: 'Not updated',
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
      text: '+ Add Role',
      route: Routes.setting.AddEditRole,
    },

    emptyStateConfig: {
      icon: 'shield',
      title: 'No roles found',
      subtitle: 'Add a new role to get started',
    },
  };

  const handleActionPress = (action, item) => {
    // console.log(`Action: ${action}`, item);
    // Handle different actions
    switch (action) {
      case 'edit':
        navigate(Routes.setting.AddEditRole, {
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
    // console.log(`Menu Action: ${action}`, item);
    // Handle menu actions
    switch (action) {
      case 'edit':
        navigate(Routes.setting.AddEditRole, {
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
