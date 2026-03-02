import React, {useState, useRef, useCallback} from 'react';
import {
  View,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  FlatList,
  Modal,
  SafeAreaView,
  LayoutAnimation,
  Platform,
  UIManager,
  RefreshControl,
  Dimensions,
  ScrollView,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import {useNavigation} from '@react-navigation/native';
import Card from '@components/Card';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const MENU_HEIGHT_ESTIMATE = 300; // Approximate max height of menu

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export default function CardList({
  data = [],
  listConfig,
  onActionPress,
  onMenuActionPress,
  navigation,
  onPullToRefresh,
  onLoadMore,
  loadingMore = false,
  hasMore = true,
  showFilterButton,
  onFilterPress,
  filterBadgeCount = 0,
}) {
  const {navigate} = useNavigation();
  const [activeTab, setActiveTab] = useState(listConfig.tabs?.[0] || 'All');
  const [expandedCards, setExpandedCards] = useState({});
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    right: 0,
    maxHeight: 400,
  });

  const menuButtonRefs = useRef({});

  const {
    title = 'Items',
    tabs = [],
    filterLogic,
    cardConfig,
    menuActions = [],
    addButtonConfig,
    emptyStateConfig = {},
    customStyles = {},
  } = listConfig;

  // Set header button if addButtonConfig is provided
  React.useLayoutEffect(() => {
    if (addButtonConfig && navigation) {
      navigation.setOptions({
        headerRight: () => (
          <TouchableOpacity
            style={[styles.headerButton, customStyles.headerButton]}
            onPress={
              addButtonConfig.onPress
                ? addButtonConfig.onPress
                : () => navigate(addButtonConfig.route)
            }>
            <Text size={14} white>
              {addButtonConfig.text || '+ Add New'}
            </Text>
          </TouchableOpacity>
        ),
      });
    }
  }, [navigation, addButtonConfig, addButtonConfig?.onPress]);

  // Filter data based on active tab
  const getFilteredData = () => {
    if (!filterLogic || activeTab === 'All') {
      return data;
    }
    return data.filter(item => filterLogic(item, activeTab));
  };

  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    if (!onPullToRefresh) return;
    try {
      setRefreshing(true);
      await onPullToRefresh();
    } finally {
      setRefreshing(false);
    }
  }, [onPullToRefresh]);

  const getIconComponent = type => {
    switch (type) {
      case 'MaterialIcons':
        return MaterialIcons;
      case 'MaterialCommunityIcons':
        return MaterialCommunityIcons;
      case 'FontAwesome':
        return FontAwesome;
      case 'FontAwesome5':
        return FontAwesome5;
      case 'Feather':
        return Feather;
      case 'Ionicons':
        return Ionicons;
      default:
        return MaterialIcons;
    }
  };

  const toggleCardExpansion = id => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedCards(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleMenuPress = (index, item) => {
    const buttonRef = menuButtonRefs.current[index];
    if (buttonRef) {
      buttonRef.measure((fx, fy, width, height, px, py) => {
        const MENU_WIDTH = scale(180);
        const MENU_PADDING = scale(20);

        // Calculate available space
        const spaceBelow = SCREEN_HEIGHT - (py + height) - MENU_PADDING;
        const spaceAbove = py - MENU_PADDING;

        // Determine position and maxHeight based on available space
        let menuTop;
        let maxHeight;

        if (spaceBelow >= MENU_HEIGHT_ESTIMATE) {
          // Enough space below - show below button
          menuTop = py + height;
          maxHeight = spaceBelow;
        } else if (spaceAbove >= MENU_HEIGHT_ESTIMATE) {
          // Not enough below but enough above - show above button
          menuTop = py - MENU_HEIGHT_ESTIMATE;
          maxHeight = MENU_HEIGHT_ESTIMATE;
        } else if (spaceBelow > spaceAbove) {
          // Use space below (larger)
          menuTop = py + height;
          maxHeight = spaceBelow;
        } else {
          // Use space above (larger) - calculate proper position
          const actualMenuHeight = Math.min(MENU_HEIGHT_ESTIMATE, spaceAbove);
          menuTop = py - actualMenuHeight;
          maxHeight = actualMenuHeight;
        }

        setMenuPosition({
          top: menuTop,
          right: MENU_PADDING,
          maxHeight: maxHeight,
        });
        setSelectedItem(item);
        setMenuVisible(true);
      });
    }
  };

  const handleMenuActionPress = action => {
    if (onMenuActionPress) {
      onMenuActionPress(action, selectedItem);
    }
    setMenuVisible(false);
  };

  const renderTabItem = ({item}) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => setActiveTab(item)}
      style={[
        styles.tab,
        activeTab === item && styles.activeTab,
        customStyles.tab,
        activeTab === item && customStyles.activeTab,
      ]}>
      <Text
        style={[
          styles.tabText,
          activeTab === item && styles.activeTabText,
          customStyles.tabText,
          activeTab === item && customStyles.activeTabText,
        ]}>
        {item}
      </Text>
    </TouchableOpacity>
  );

  const renderListItem = ({item, index}) => (
    <Card
      item={item}
      index={index}
      isExpanded={!!expandedCards[item.id]}
      onToggleExpand={() => toggleCardExpansion(item.id)}
      onPressMenu={() => handleMenuPress(index, item)}
      menuButtonRefs={menuButtonRefs}
      cardConfig={cardConfig}
      onActionPress={onActionPress}
      menuActions={menuActions}
    />
  );

  const renderMenuAction = (action, index) => {
    // Check if selectedItem exists before evaluating conditions
    if (!selectedItem) {
      return null;
    }

    // Check if action should be shown based on condition
    const shouldShow =
      action.show !== undefined
        ? typeof action.show === 'function'
          ? action.show(selectedItem)
          : action.show
        : action.condition !== undefined
        ? typeof action.condition === 'function'
          ? action.condition(selectedItem)
          : action.condition
        : true;

    if (!shouldShow) {
      return null;
    }

    const IconComponent = getIconComponent(action.iconType || 'MaterialIcons');

    return (
      <>
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.actionItem}
          onPress={() => handleMenuActionPress(action.key)}>
          {action.icon && (
            <IconComponent
              name={action.icon}
              size={scale.font(18)}
              color={action.color || '#333'}
            />
          )}
          <Text
            style={[styles.actionText, action.color && {color: action.color}]}>
            {action.text}
          </Text>
        </TouchableOpacity>
        {action.divider && <View style={styles.actionDivider} />}
      </>
    );
  };

  const filteredData = getFilteredData();

  return (
    <SafeAreaView style={[styles.container, customStyles.container]}>
      {/* Tabs */}
      {tabs.length > 1 && (
        <View style={[styles.tabContainer, customStyles.tabContainer]}>
          <FlatList
            data={tabs}
            horizontal
            showsHorizontalScrollIndicator={false}
            renderItem={renderTabItem}
            keyExtractor={item => item}
          />
        </View>
      )}

      {/* Results Count */}
      <View style={[styles.resultsContainer, customStyles.resultsContainer]}>
        <Text style={[styles.resultsText, customStyles.resultsText]}>
          {filteredData.length}{' '}
          {filteredData.length === 1
            ? title.toLowerCase().slice(0, -1)
            : title.toLowerCase()}{' '}
          found
        </Text>

        <View style={styles.resultsRight}>
          {/* FILTER BUTTON (optional) */}
          {showFilterButton && (
            <TouchableOpacity
              style={[styles.filterButton, customStyles.filterButton]}
              onPress={onFilterPress}>
              <Feather
                name="filter"
                size={scale.font(14)}
                color={Colors.LogoColor}
              />
              <Text
                style={[
                  styles.filterButtonText,
                  customStyles.filterButtonText,
                ]}>
                Filter
              </Text>
              {filterBadgeCount > 0 && (
                <View style={[styles.filterBadge, customStyles.filterBadge]}>
                  <Text
                    style={[
                      styles.filterBadgeText,
                      customStyles.filterBadgeText,
                    ]}>
                    {filterBadgeCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          )}

          {/* CLEAR TAB FILTER */}
          {activeTab !== 'All' && (
            <TouchableOpacity
              onPress={() => setActiveTab('All')}
              style={[
                styles.clearFiltersButton,
                customStyles.clearFiltersButton,
              ]}>
              <Text
                style={[
                  styles.clearFiltersText,
                  customStyles.clearFiltersText,
                ]}>
                Clear Filters
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* List */}
      <FlatList
        data={filteredData}
        renderItem={renderListItem}
        keyExtractor={item => item.id}
        contentContainerStyle={[
          styles.listContainer,
          customStyles.listContainer,
          {flexGrow: 1},
        ]}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        progressViewOffset={12}
        {...(onLoadMore && {
          onEndReached: onLoadMore,
          onEndReachedThreshold: 0.3,
        })}
        ListFooterComponent={
          loadingMore && hasMore ? (
            <View style={{paddingVertical: 16}}>
              <Text style={{textAlign: 'center', color: '#777'}}>
                Loading more...
              </Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={[styles.emptyContainer, customStyles.emptyContainer]}>
            <MaterialIcons
              name={emptyStateConfig.icon || 'inbox'}
              size={scale.font(48)}
              color="#ccc"
            />
            <Text style={[styles.emptyText, customStyles.emptyText]}>
              {emptyStateConfig.title || `No ${title.toLowerCase()} found`}
            </Text>
            <Text style={[styles.emptySubText, customStyles.emptySubText]}>
              {emptyStateConfig.subtitle ||
                `Try adjusting your filters or add a new ${title
                  .toLowerCase()
                  .slice(0, -1)}`}
            </Text>
          </View>
        }
      />

      {/* Action Menu Modal */}
      <Modal
        transparent={true}
        visible={menuVisible}
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}>
        <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.actionMenu,
                {
                  top: menuPosition.top,
                  right: menuPosition.right,
                  maxHeight: menuPosition.maxHeight,
                },
                customStyles.actionMenu,
              ]}>
              <ScrollView
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled={true}
                contentContainerStyle={styles.menuScrollContent}>
                {menuActions.map(renderMenuAction)}
              </ScrollView>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.GrayWhite || '#f5f5f5',
  },
  tabContainer: {
    paddingVertical: scale(12),
    backgroundColor: 'white',
    marginBottom: scale(4),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  headerButton: {
    marginRight: scale(10),
    paddingVertical: scale(8),
    paddingHorizontal: scale(12),
    backgroundColor: Colors.LogoColor,
    borderRadius: scale(8),
  },
  tab: {
    paddingHorizontal: scale(20),
    paddingVertical: scale(8),
    marginHorizontal: scale(6),
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  activeTab: {
    backgroundColor: '#0a7d3e',
  },
  tabText: {
    color: '#555',
    fontWeight: '500',
    fontSize: scale.font(14),
  },
  activeTabText: {
    color: 'white',
    fontWeight: '500',
  },
  resultsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    paddingVertical: scale(8),
    backgroundColor: 'white',
    marginBottom: scale(8),
  },
  resultsText: {
    fontSize: scale.font(14),
    color: '#666',
    fontWeight: '500',
  },
  clearFiltersButton: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(4),
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
  },
  clearFiltersText: {
    fontSize: scale.font(12),
    color: '#0a7d3e',
    fontWeight: '500',
  },
  listContainer: {
    paddingHorizontal: scale(16),
    paddingVertical: scale(8),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: scale(60),
  },
  emptyText: {
    fontSize: scale.font(18),
    fontWeight: '600',
    color: '#999',
    marginTop: scale(16),
    marginBottom: scale(8),
  },
  emptySubText: {
    fontSize: scale.font(14),
    color: '#bbb',
    textAlign: 'center',
    paddingHorizontal: scale(40),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  actionMenu: {
    position: 'absolute',
    width: scale(180),
    backgroundColor: 'white',
    borderRadius: scale(12),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  menuScrollContent: {
    padding: scale(8),
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    borderRadius: scale(8),
  },
  actionText: {
    marginLeft: scale(12),
    fontSize: scale.font(14),
    color: '#333',
  },
  actionDivider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: scale(4),
  },
  resultsRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scale(4),
    paddingHorizontal: scale(10),
    borderRadius: scale(16),
    borderWidth: 1,
    borderColor: Colors.LogoColor,
    backgroundColor: '#fff',
    marginRight: scale(8),
  },
  filterButtonText: {
    marginLeft: scale(4),
    fontSize: scale.font(12),
    color: Colors.LogoColor,
    fontWeight: '500',
  },
  filterBadge: {
    marginLeft: scale(4),
    minWidth: scale(16),
    height: scale(16),
    borderRadius: scale(8),
    backgroundColor: Colors.LogoColor,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    color: '#fff',
    fontSize: scale.font(10),
    fontWeight: '600',
  },
});
