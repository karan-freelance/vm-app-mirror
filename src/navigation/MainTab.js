'use client';

import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {memo, useContext, useState, useCallback, useRef} from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
  Platform,
  Image,
  Modal,
} from 'react-native';
import {Routes, Colors} from '@configs';
import HomeStack from '@navigation/HomeStack';
import AiChatStack from '@navigation/AiChatStack';
import MyWorkStack from '@navigation/MyWorkStack';
import AccountStack from '@navigation/AccountStack';
import PatientStack from '@navigation/PatientStack';
import {InventoryHome} from '@container/inventory';
import Container from '@components/Layout/Container';
import Text from '@components/Text';
import AddPatientBottomSheet from '@components/AddPatientBottomSheet';
import scale from '@utils/scale';
import {useNavigation} from '@react-navigation/native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Feather from 'react-native-vector-icons/Feather';
import IconNotification from '@components/Home/IconNotification';
import {AuthContext} from '@context/AuthContext';
import {FEATURES} from '@configs/featureFlags';
import RNRestart from 'react-native-restart';
const SCREEN_WIDTH = Dimensions.get('window').width;
const Tab = createBottomTabNavigator();
const BRANCH_NAME_MAX_LEN = 45;
const MainTab = memo(() => {
  const {navigate} = useNavigation();
  const {user, switchBranch} = useContext(AuthContext);
  const addPatientSheetRef = useRef(null);

  // Calculate number of visible tabs dynamically
  const getVisibleTabCount = () => {
    if (FEATURES.ENABLE_INVENTORY) {
      return 3;
    } else {
      return 4;
    }
  };

  const visibleTabCount = getVisibleTabCount();
  const TAB_WIDTH = SCREEN_WIDTH / visibleTabCount;
  const [branchModalVisible, setBranchModalVisible] = useState(false);

  const branchList = (user?.userbranch || []).map(ub => ({
    id: String(ub.branch_id ?? ub.branch?.id ?? ub.id),
    name: ub.branch?.branch_name || 'Branch',
  })) || [
    {
      id: String(user?.current_branch_id || 1),
      name: user?.current_branch_name || 'Main Branch',
    },
  ];
  const initialBranchId = String(
    user?.current_branch_id || branchList[0]?.id || '',
  );

  const [currentBranchId, setCurrentBranchId] = useState(initialBranchId);
  const [selectedBranchId, setSelectedBranchId] = useState(initialBranchId);

  const handleOpenBranchModal = () => {
    if (branchList.length > 1) {
      setBranchModalVisible(true);
      setSelectedBranchId(currentBranchId);
    }
  };

  const onPressAddPatient = useCallback(() => {
    addPatientSheetRef.current?.present();
  }, []);

  const onEnterManually = useCallback(() => {
    navigate(Routes.PatientCreate);
  }, [navigate]);

  const onUploadDocument = useCallback(() => {
    navigate(Routes.UploadPatientDocument);
  }, [navigate]);

  const handleApplyBranch = async () => {
    const selected = branchList.find(b => b.id === selectedBranchId);
    if (selected) {
      // console.log('Switching to branch:', selected);
      await switchBranch(selected);
      setCurrentBranchId(selected.id);
    }
    setBranchModalVisible(false);
    RNRestart.Restart();
  };
  const currentBranch =
    branchList.find(b => b.id === currentBranchId) || branchList[0];
  const rawBranchName = currentBranch?.name || 'Branch';
  // const rawBranchName =
  //   'Shree Bidada Sarvodaya Hospital and Research Center Pvt Ltd';
  const displayBranchName =
    rawBranchName.length > BRANCH_NAME_MAX_LEN
      ? rawBranchName.slice(0, BRANCH_NAME_MAX_LEN).trim() + '…'
      : rawBranchName;
  return (
    <Container style={{flex: 1}}>
      <Tab.Navigator
        tabBar={props => <MyTabBar {...props} />}
        screenOptions={{lazy: true}}>
        <Tab.Screen
          name={Routes.HomeStack}
          component={HomeStack}
          options={{
            headerTitle: () => (
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                {user?.current_branch_logo && (
                  <Image
                    source={{uri: user?.current_branch_logo}}
                    style={styles.headerLogo}
                    resizeMode="cover"
                  />
                )}
                <TouchableOpacity
                  style={styles.branchRow}
                  activeOpacity={0.7}
                  onPress={handleOpenBranchModal}>
                  <Text
                    size={15}
                    bold
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={styles.branchName}>
                    {displayBranchName}
                  </Text>
                  {branchList.length > 1 && (
                    <FontAwesome
                      name="caret-down"
                      size={scale.font(14)}
                      color={Colors.LogoColor}
                      style={{marginLeft: 6}}
                    />
                  )}
                </TouchableOpacity>
              </View>
            ),
            headerRight: () => <IconNotification style={styles.notification} />,
          }}
        />

        <Tab.Screen
          name={Routes.PatientStack}
          component={PatientStack}
          options={{
            headerTitle: 'Patients',
            headerRight: () => (
              <TouchableOpacity
                style={styles.headerButton}
                onPress={onPressAddPatient}>
                <Text size={14} bold style={styles.headerButtonText}>
                  + Add Patient
                </Text>
              </TouchableOpacity>
            ),
          }}
        />

        <Tab.Screen
          name={Routes.AiChatStack}
          component={AiChatStack}
          options={{
            headerShown: false,
          }}
        />

        {FEATURES.ENABLE_INVENTORY && (
          <>
            <Tab.Screen name={Routes.InventoryHome} component={InventoryHome} />
            {/* <Tab.Screen name={Routes.searchBottom} component={MyWorkStack} /> */}
          </>
        )}
        <Tab.Screen name={Routes.AccountStack} component={AccountStack} />
      </Tab.Navigator>
      <Modal
        visible={branchModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setBranchModalVisible(false)}>
        <View style={styles.branchModalOverlay}>
          <View style={styles.branchModalContent}>
            <Text size={16} bold style={styles.branchModalTitle}>
              Change Branch
            </Text>
            <ScrollView
              style={{maxHeight: scale(260)}}
              showsVerticalScrollIndicator={false}>
              {branchList.map(branch => {
                const isActive = selectedBranchId === branch.id;
                return (
                  <TouchableOpacity
                    key={branch.id}
                    style={[
                      styles.branchOptionRow,
                      isActive && styles.branchOptionRowActive,
                    ]}
                    onPress={() => setSelectedBranchId(String(branch.id))}>
                    <View
                      style={[
                        styles.radioOuter,
                        isActive && styles.radioOuterActive,
                      ]}>
                      {isActive && <View style={styles.radioInner} />}
                    </View>
                    <Text style={styles.branchOptionLabel}>{branch.name}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.branchButtonRow}>
              <TouchableOpacity
                style={[styles.branchBtn, styles.branchCancelBtn]}
                onPress={() => setBranchModalVisible(false)}>
                <Text style={styles.branchCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.branchBtn, styles.branchApplyBtn]}
                onPress={handleApplyBranch}>
                <Text style={styles.branchApplyText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <AddPatientBottomSheet
        ref={addPatientSheetRef}
        onUploadDocument={onUploadDocument}
        onEnterManually={onEnterManually}
      />
    </Container>
  );
});

const MyTabBar = ({state, descriptors, navigation}) => {
  const focusedOptions = descriptors[state.routes[state.index].key].options;
  if (focusedOptions.tabBarVisible === false) return null;

  // Calculate tab width dynamically based on number of routes
  const visibleTabs = state.routes.length;
  const tabWidth = SCREEN_WIDTH / visibleTabs;

  return (
    <View style={styles.container}>
      <View style={styles.topBorder} />
      <View style={styles.tabsWrapper}>
        {state.routes.map((route, index) => {
          const {options} = descriptors[route.key];
          const isFocused = state.index === index;

          const onPress = () => {
            if (route.name === Routes.AiChatStack) {
              navigation.navigate(Routes.AiLandingModal);
              return;
            }
            navigation.navigate(route.name);
          };

          const getNameIcon = () => {
            // Get icon based on route name, not index
            // This works for both 3-tab and 5-tab layouts
            switch (route.name) {
              case Routes.HomeStack:
                return 'home';
              case Routes.PatientStack:
                return 'user';
              case Routes.InventoryHome:
                return 'shopping-bag';
              case Routes.searchBottom:
                return 'search';
              case Routes.AccountStack:
                return 'cog';
              default:
                return 'home';
            }
          };

          return (
            <TouchableOpacity
              key={index}
              onPress={onPress}
              style={[styles.btn, {width: tabWidth}]}
              activeOpacity={0.7}>
              <View style={styles.tabContent}>
                {isFocused && <View style={styles.activeIndicator} />}

                {route.name === Routes.AiChatStack ? (
                  <Feather
                    name={'cpu'}
                    size={scale.font(20)}
                    color={isFocused ? Colors.LogoColor : Colors.GrayDark}
                    style={styles.icon}
                  />
                ) : (
                  <FontAwesome
                    name={getNameIcon()}
                    size={scale.font(20)}
                    color={isFocused ? Colors.LogoColor : Colors.GrayDark}
                    style={styles.icon}
                  />
                )}

                <Text
                  bold={isFocused}
                  style={[
                    styles.tabLabel,
                    {color: isFocused ? Colors.LogoColor : Colors.GrayDark},
                  ]}>
                  {route.name === Routes.AiChatStack ? 'AI Chat' : route.name}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  btn: {
    justifyContent: 'center',
    alignItems: 'center',
    // FIX: keep a fixed height; do NOT add safe-area here
    height: scale(60),
  },
  headerButton: {
    marginRight: scale(10),
    paddingVertical: scale(8),
    paddingHorizontal: scale(12),
    backgroundColor: Colors.LogoColor,
    borderRadius: scale(8),
  },
  headerButtonText: {color: '#FFF'},
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -1},
    shadowOpacity: 0.1,
    shadowRadius: scale(2),
    elevation: 8,
    position: 'relative',
  },
  topBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  tabsWrapper: {
    flexDirection: 'row',
    width: '100%',
    alignItems: 'center',
  },
  scrollContainer: {flexDirection: 'row', alignItems: 'center'},
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    width: '100%',
    height: '100%',
    paddingTop: scale(8),
  },
  icon: {textAlign: 'center', marginBottom: scale(4)},
  tabLabel: {fontSize: scale.font(11.5), textAlign: 'center'},
  activeIndicator: {
    position: 'absolute',
    top: 0,
    width: '50%',
    height: scale(4),
    borderRadius: 1,
    backgroundColor: Colors.LogoColor,
    alignSelf: 'center',
  },
  notification: {position: 'absolute', right: scale(24), zIndex: 10},
  headerTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerLogo: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    marginRight: scale(8),
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
  },
  headerTitleText: {
    fontWeight: '600',
  },
  branchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: scale(2),
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    backgroundColor: '#F5F7FA',
    borderRadius: scale(16),
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  branchName: {
    color: Colors.LogoColor,
    maxWidth: scale(BRANCH_NAME_MAX_LEN * 5),
  },

  // Modal styles
  branchModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  branchModalContent: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: scale(12),
    padding: scale(16),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
  },

  branchModalTitle: {
    marginBottom: scale(12),
  },
  branchOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scale(8),
  },
  branchOptionRowActive: {
    backgroundColor: '#f2fff7',
    borderRadius: scale(8),
    // paddingHorizontal: scale(4),
  },
  radioOuter: {
    width: scale(18),
    height: scale(18),
    borderRadius: scale(9),
    borderWidth: 1,
    borderColor: Colors.Gray || '#ccc',
    marginRight: scale(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: Colors.LogoColor,
  },
  radioInner: {
    width: scale(10),
    height: scale(10),
    borderRadius: scale(5),
    backgroundColor: Colors.LogoColor,
  },
  branchOptionLabel: {
    fontSize: scale.font(14),
  },
  branchButtonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: scale(16),
  },
  branchBtn: {
    paddingVertical: scale(8),
    paddingHorizontal: scale(14),
    borderRadius: scale(20),
    marginLeft: scale(8),
  },
  branchCancelBtn: {
    borderWidth: 1,
    borderColor: Colors.Gray || '#999',
  },
  branchCancelText: {
    fontSize: scale.font(13),
    color: Colors.Gray || '#555',
  },
  branchApplyBtn: {
    backgroundColor: Colors.LogoColor,
  },
  branchApplyText: {
    fontSize: scale.font(13),
    color: '#fff',
    fontWeight: '600',
  },
});

export default MainTab;
