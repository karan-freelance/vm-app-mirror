import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  Platform,
  UIManager,
  ActivityIndicator,
} from 'react-native';
import Colors from '@configs/Colors';
import Routes from '@configs/Routes';
import {useNavigation} from '@react-navigation/native';
import CardList from '@components/CardList';
import ModalDeleteConfirm from '@components/ModalDeleteConfirm';
import {AlertError, AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import {
  deleteHistoryFormGroup,
  getHistoryFormGroups,
} from '@services/historyFormMaster';

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export default function HistoryFormGroupList({navigation}) {
  const {navigate} = useNavigation();
  useCustomBack(Routes.setting.main);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteItem, setDeleteItem] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const fetchGroups = async () => {
    try {
      const response = await getHistoryFormGroups();
      if (response?.status === 200) {
        setGroups(response.data?.data || []);
      }
    } catch (error) {
      console.error('Error fetching history form groups:', error);
      AlertError('Error', 'Failed to load groups');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = item => {
    setDeleteItem(item);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    try {
      const res = await deleteHistoryFormGroup(deleteItem.id);
      if (res?.status === 200) {
        AlertSuccess('Deleted', res.data?.message || 'Group deleted successfully');
        fetchGroups();
      } else {
        AlertError('Error', 'Failed to delete group');
      }
    } catch (error) {
      console.error('Error deleting group:', error);
      AlertError('Error', 'Failed to delete group');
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
    fetchGroups();
  }, []);

  const listConfig = {
    title: 'History Form Master',
    tabs: ['All', 'Active', 'Inactive'],
    filterLogic: (item, tab) => {
      if (tab === 'All') return true;
      return tab === 'Active' ? item.status === 1 : item.status === 0;
    },
    cardConfig: {
      titleField: 'title',
      subtitleFields: [
        {
          key: 'questions_count',
          label: 'Questions',
          icon: 'help-circle',
          iconType: 'Feather',
          render: value => `${value ?? 0} question(s)`,
        },
      ],
      expandedFields: [
        {
          title: 'Details',
          icon: 'clipboard-text',
          iconType: 'MaterialCommunityIcons',
          fields: [
            {
              key: 'status',
              label: 'Status',
              render: value => (value === 1 ? 'Active' : 'Inactive'),
            },
            {
              key: 'sort_order',
              label: 'Order',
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
      {key: 'edit', text: 'Edit', icon: 'edit', color: '#333', divider: true},
      {key: 'delete', text: 'Delete', icon: 'delete', color: '#e53935'},
    ],
    addButtonConfig: {
      text: '+ Add New',
      route: Routes.setting.AddEditHistoryFormGroup,
    },
    emptyStateConfig: {
      icon: 'clipboard-list',
      title: 'No History Form Groups',
      subtitle: 'Add a group to build your history form.',
    },
  };

  const handleActionPress = (action, item) => {
    if (action === 'edit') {
      navigate(Routes.setting.AddEditHistoryFormGroup, {
        Id: item.id,
        editItems: item,
        mode: 'edit',
      });
    } else if (action === 'delete') {
      confirmDelete(item);
    }
  };

  const handleMenuActionPress = (action, item) => {
    if (action === 'edit') {
      navigate(Routes.setting.AddEditHistoryFormGroup, {
        Id: item.id,
        editItems: item,
        mode: 'edit',
      });
    } else if (action === 'delete') {
      confirmDelete(item);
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

  const dataWithCount = groups.map(g => ({
    ...g,
    questions_count: Array.isArray(g.questions) ? g.questions.length : 0,
  }));

  return (
    <>
      <CardList
        data={dataWithCount}
        listConfig={listConfig}
        onActionPress={handleActionPress}
        onMenuActionPress={handleMenuActionPress}
        navigation={navigation}
        onPullToRefresh={fetchGroups}
      />
      <ModalDeleteConfirm
        visible={showDeleteModal}
        onCancel={cancelDelete}
        onConfirm={handleDelete}
        message="Are you sure you want to delete this group? All questions and options will be removed."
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
