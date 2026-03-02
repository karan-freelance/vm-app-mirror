import React, {useEffect, useState} from 'react';
import {StyleSheet, Platform, UIManager, ActivityIndicator} from 'react-native';
import Colors from '@configs/Colors';
import Routes from '@configs/Routes';
import {useNavigation} from '@react-navigation/native';
import CardList from '@components/CardList';
import api from '@configs/api';
import ModalDeleteConfirm from '@components/ModalDeleteConfirm';
import {AlertError, AlertSuccess} from '@configs/alert';
import {useLoading} from '@context/LoadingContext';
import useCustomBack from '@hooks/useCustomBack';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export default function ConsultationDepartment({navigation}) {
  const {navigate} = useNavigation();

  const [departments, setDepartments] = useState([]);
  const {setLoading, loading} = useLoading();
  const [deleteItem, setDeleteItem] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  useCustomBack(Routes.setting.main);
  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const response = await api.consultationDepartmentList();
      if (response.status === 200) {
        setDepartments(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching departments:', error);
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
      setLoading(true);
      await api.deleteConsultationDepartment(deleteItem.id);
      AlertSuccess('Deleted', 'Department removed successfully');
      fetchDepartments();
    } catch (error) {
      console.error('Error deleting department:', error);
      AlertError('Error', 'Failed to delete department');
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
    fetchDepartments();
  }, []);

  // Configuration for the list
  const listConfig = {
    title: 'Departments',
    // tabs: ['All', 'Active', 'Inactive'],
    filterLogic: (item, tab) => {
      if (tab === 'All') return true;
      return item.status === tab;
    },
    cardConfig: {
      titleField: 'name',
      subtitleFields: [
        {
          key: 'children_count',
          label: 'Sub-Departments',
          icon: 'business',
        },
        {
          key: 'total_doctors',
          label: 'Doctors',
          icon: 'user-md',
          iconType: 'FontAwesome',
        },
      ],
      expandedFields: [
        {
          title: 'Department Details',
          icon: 'info',
          fields: [
            {key: 'id', label: 'Department ID'},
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
      text: '+ Add',
      route: Routes.setting.AddEditconsultationDepartment,
    },
    emptyStateConfig: {
      icon: 'business',
      title: 'No departments found',
      subtitle: 'Try adjusting your filters or add a new department',
    },
  };

  const handleActionPress = (action, item) => {
    console.log(`Action: ${action}`, item);
    // Handle different actions
    switch (action) {
      case 'edit':
        navigate(Routes.setting.AddEditconsultationDepartment, {
          deptId: item.id,
          deptName: item.name,
          mode: 'edit',
        });
        break;
      case 'duplicate':
        // Duplicate logic
        break;
      case 'delete':
        confirmDelete(item);
        break;
    }
  };

  const handleMenuActionPress = (action, item) => {
    // console.log(`Menu Action: ${action}`, item);
    handleActionPress(action, item);
  };

  return (
    <>
      <CardList
        data={departments}
        listConfig={listConfig}
        onActionPress={handleActionPress}
        onMenuActionPress={handleMenuActionPress}
        navigation={navigation}
      />
      <ModalDeleteConfirm
        visible={showDeleteModal}
        onCancel={cancelDelete}
        onConfirm={handleDelete}
        message="Are you sure you want to delete this department?"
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
