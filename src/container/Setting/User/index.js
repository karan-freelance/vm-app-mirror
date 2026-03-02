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

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export default function User({navigation}) {
  const {navigate} = useNavigation();
  useCustomBack(Routes.setting.main);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteItem, setDeleteItem] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const fetchUsers = async () => {
    try {
      const response = await api.userList({branch_id: 'all'});
      if (response.status === 200) {
        setUsers(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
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
      await api.deleteUser(deleteItem.id);
      AlertSuccess('Deleted', 'User removed successfully');
      fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      AlertError('Error', 'Failed to delete user');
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
    fetchUsers();
  }, []);

  // Configuration for the list
  const listConfig = {
    title: 'Users',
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
          key: 'department_name',
          label: 'Department',
          iconType: 'MaterialCommunityIcons',
          icon: 'domain',
        },
      ],
      expandedFields: [
        {
          title: 'User Details',
          icon: 'user',
          iconType: 'FontAwesome',
          fields: [
            {key: 'id', label: 'User ID'},
            {key: 'mobile_no', label: 'Mobile Number'},
            {key: 'gender', label: 'Gender'},
            {key: 'signature_name', label: 'Signature Name'},
            {
              key: 'sub_department_name',
              label: 'Sub Departments',
              // render: value =>
              //   Array.isArray(value) ? value.join(', ') : 'None',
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
      // {
      //   key: 'view',
      //   text: 'View Profile',
      //   icon: 'eye',
      //   iconType: 'FontAwesome',
      //   color: '#333',
      //   divider: true,
      // },
      // {
      //   key: 'reset-password',
      //   text: 'Reset Password',
      //   icon: 'key',
      //   color: '#ff9800',
      //   divider: true,
      // },
      {
        key: 'delete',
        text: 'Delete',
        icon: 'delete',
        color: '#e53935',
      },
    ],
    addButtonConfig: {
      text: '+ Add New',
      route: Routes.setting.AddEditUser,
    },
    emptyStateConfig: {
      icon: 'users',
      title: 'No users found',
      subtitle: 'Try adjusting your filters or add a new user',
    },
  };

  const handleActionPress = (action, item) => {
    console.log(`Action: ${action}`, item);
    // Handle different actions
    switch (action) {
      case 'edit':
        navigate(Routes.setting.AddEditUser, {
          userId: item.id,
          mode: 'edit',
          userData: item,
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
        navigate(Routes.setting.AddEditUser, {
          userId: item.id,
          mode: 'edit',
          userData: item,
        });
        break;
      case 'view':
        // navigate(Routes.user.ViewUser, {userId: item.id});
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
        data={users}
        listConfig={listConfig}
        onActionPress={handleActionPress}
        onMenuActionPress={handleMenuActionPress}
        navigation={navigation}
      />
      <ModalDeleteConfirm
        visible={showDeleteModal}
        onCancel={cancelDelete}
        onConfirm={handleDelete}
        message="Are you sure you want to delete this user?"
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
