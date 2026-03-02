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

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export default function MasterTherapyPackage({navigation}) {
  const {navigate} = useNavigation();
  useCustomBack(Routes.setting.main);
  const [Therapy, setTherapy] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteItem, setDeleteItem] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const fetchTherapy = async () => {
    try {
      const response = await getTherapyPackage();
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
      const res = await deleteTherapyPackage(deleteItem.id);
      if (res.status === 200) {
        AlertSuccess('Deleted', res.data.message || ' deleted successfully');
        fetchTherapy();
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
    fetchTherapy();
  }, []);

  // Configuration for the list
  const listConfig = {
    title: 'Therapy Packages',
    tabs: ['All'], // Add 'Active', 'Inactive' tabs if needed later
    filterLogic: (item, tab) => true,

    cardConfig: {
      titleField: 'name',
      subtitleFields: [
        {
          key: 'amount',
          label: 'Amount',
          icon: 'dollar-sign',
          iconType: 'Feather',
          render: value => `₹ ${value}`,
        },
        {
          key: 'validity_days',
          label: 'Validity',
          icon: 'calendar',
          iconType: 'Feather',
          render: value => `${value} days`,
        },
      ],
      expandedFields: [
        {
          title: 'Package Details',
          icon: 'box',
          iconType: 'Feather',
          fields: [
            {
              key: 'share_with_others',
              label: 'Shareable',
              render: value => (value ? 'Yes' : 'No'),
            },
            {
              key: 'terms_and_condition',
              label: 'Terms & Conditions',
              render: html => {
                if (!html) return <Text style={{color: '#888'}}>N/A</Text>;

                return (
                  <View style={{marginTop: scale(8)}}>
                    <Text style={{fontWeight: '600', marginBottom: scale(4)}}>
                      Terms & Conditions:
                    </Text>
                    <RenderHTML
                      contentWidth={Dimensions.get('window').width - 40}
                      source={{html}}
                    />
                  </View>
                );
              },
            },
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
      text: '+ Add',
      route: Routes.setting.addtherapyPackage,
    },

    emptyStateConfig: {
      icon: 'package',
      title: 'No therapy packages found',
      subtitle: 'Add a new therapy package to get started',
    },
  };

  const handleActionPress = (action, item) => {
    console.log(`Action: ${action}`, item);
    // Handle different actions
    switch (action) {
      case 'edit':
        navigate(Routes.setting.addtherapyPackage, {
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
        navigate(Routes.setting.addtherapyPackage, {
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
