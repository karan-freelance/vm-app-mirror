'use client';

import {memo, useLayoutEffect, useCallback, useState} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ScrollView,
} from 'react-native';
import Text from '@components/Text';
import {useNavigation} from '@react-navigation/native';
import {Colors} from '@configs';
import Theme from '@style/Theme';
import ButtonIconHeader from '@components/ButtonIconHeader';
import NotificationItem from '@components/Notification/NotificationItem';
import Layout from '@components/Layout/Layout';
import {useTheme} from '@configs/Theme';
import scale from '@utils/scale';
import NoDataFound from '@components/NoDataFound';

const notificationFakeData12 = [
  {
    id: 0,
    type: 'Medicine',
    content: 'You have appointment with Sarah Connor at 08:00 PM today.',
    createdTime: '25/01/2024 08:00:00',
    notRead: true,
  },
  {
    id: 1,
    type: 'Wallet',
    content:
      'Completed your profile to be better health consults. Complete profile',
    createdTime: '25/01/2024 07:59:00',
    notRead: true,
  },
  {
    id: 2,
    type: 'System',
    content: 'Add bank account to withdraw your income. Add Now',
    createdTime: '25/01/2024 07:55:00',
    notRead: true,
  },
  {
    id: 3,
    type: 'Patient',
    content: 'You have voice call request from Marry Jan at 08:20 AM today.',
    createdTime: '25/01/2024 07:00:00',
    notRead: false,
  },
  {
    id: 4,
    type: 'Others',
    content: 'You have private message from Sandra Clair. Check it now',
    createdTime: '25/01/2024 04:00:00',
    notRead: false,
  },
];

const notificationFakeData = [];

const categories = ['All', 'Medicine', 'Wallet', 'System', 'Patient', 'Others'];

const Notification = memo(() => {
  const {setOptions} = useNavigation();
  const {theme} = useTheme();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredData = notificationFakeData.filter(item =>
    selectedCategory === 'All' ? true : item.type === selectedCategory,
  );

  const onEye = useCallback(() => {}, []);
  const onSetting = useCallback(() => {}, []);

  useLayoutEffect(() => {
    setOptions({
      title: null,
      headerStyle: {
        shadowColor: 'transparent',
        backgroundColor: theme.backgroundHeader,
      },
      headerLeft: () => (
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Alert</Text>
          {/* <Text style={styles.headerDate}>
            {new Date().toLocaleDateString()}
          </Text> */}
        </View>
      ),
      headerRight: () => (
        <View style={Theme.flexRow}>
          <ButtonIconHeader
            icon={require('images/ic_eye_on.png')}
            tintColor={Colors.LogoColor}
            borderColor={Colors.LogoColor}
            marginRight={scale(12)}
            onPress={onEye}
          />
          <ButtonIconHeader
            icon={require('images/ic_setting.png')}
            tintColor={Colors.LogoColor}
            marginRight={scale(24)}
            borderColor={Colors.LogoColor}
            onPress={onSetting}
          />
        </View>
      ),
    });
  }, [setOptions, theme]);

  const renderItem = useCallback(
    ({item}) => <NotificationItem {...item} />,
    [],
  );

  const renderCategoryItem = useCallback(
    category => (
      <TouchableOpacity
        key={category}
        style={[
          styles.categoryBtn,
          selectedCategory === category && styles.activeCategoryBtn,
        ]}
        onPress={() => setSelectedCategory(category)}>
        <Text
          style={[
            styles.categoryText,
            selectedCategory === category && styles.activeCategoryText,
          ]}>
          {category}
        </Text>
      </TouchableOpacity>
    ),
    [selectedCategory],
  );

  return (
    <Layout style={styles.container}>
      {/* Categories - Horizontal Scroll */}
      <View style={styles.categoriesContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesScrollContent}
          style={styles.categoriesScroll}>
          {categories.map(renderCategoryItem)}
        </ScrollView>
      </View>

      {/* Notifications Title */}
      <Text
        size={20}
        lineHeight={scale(24)}
        bold
        marginLeft={scale(24)}
        marginBottom={scale(16)}
        marginTop={scale(8)}>
        Notifications
      </Text>

      {/* Notifications List */}
      {filteredData.length > 0 ? (
        <FlatList
          data={filteredData}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <NoDataFound
          title="No Notifications Found"
          message="There are no notifications at the moment. Click on refresh or check back later."
          icon="bell-off"
          onRefresh={() => setSelectedCategory('All')}
          refreshButtonText="Refresh List"
        />
      )}
    </Layout>
  );
});

export default Notification;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: scale(24),
  },
  headerTitle: {
    fontSize: scale.font(18),
    fontWeight: '600',
    color: '#1A1A1A',
    marginRight: scale(16),
  },
  headerDate: {
    fontSize: scale.font(14),
    color: '#666666',
  },
  categoriesContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: scale(1),
    borderBottomColor: '#E5E5E5',
    paddingVertical: scale(12),
  },
  categoriesScroll: {
    flexGrow: 0,
  },
  categoriesScrollContent: {
    paddingHorizontal: scale(16),
    alignItems: 'center',
  },
  categoryBtn: {
    paddingVertical: scale(8),
    paddingHorizontal: scale(16),
    borderWidth: scale(1),
    borderColor: '#E5E5E5',
    borderRadius: scale(20),
    marginRight: scale(12),
    backgroundColor: '#FFFFFF',
    minWidth: scale(70),
    alignItems: 'center',
  },
  activeCategoryBtn: {
    backgroundColor: Colors.LogoColor,
    borderColor: Colors.LogoColor,
  },
  categoryText: {
    fontSize: scale.font(14),
    fontWeight: '500',
    color: '#666666',
  },
  activeCategoryText: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: scale(16),
    paddingBottom: scale(16),
    paddingTop: scale(8),
  },
  noRecordsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(24),
  },
  noRecordsText: {
    color: '#999999',
    textAlign: 'center',
  },
});
