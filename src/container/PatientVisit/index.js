import {useState, useLayoutEffect, useRef, useEffect, useCallback} from 'react';
import {
  View,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  FlatList,
  Image,
  Modal,
  Dimensions,
  TouchableWithoutFeedback,
  Linking,
  RefreshControl,
  BackHandler,
} from 'react-native';
import ImageViewer from 'react-native-image-zoom-viewer';
import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {getFileType, getFileIcon, openDocument} from '@utils/fileViewerHelper';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import {AlertError, AlertSuccess} from '@configs/alert';
import Routes from '@configs/Routes';
import {limitText} from '@utils/helper';
import {useLoading} from '@context/LoadingContext';
import {deleteVisit, getVisitList} from '@services/patientVisit';
import {navigate, smartNavigate} from '@configs/NavigationService';
import {BaseURL} from '@configs/index';
import ModalDeleteConfirm from '@components/ModalDeleteConfirm';
import Icon from '@components/Icon';
import PatientFollowupRemark from '@components/Models/PatientFollowupRemark';
import useCustomBack from '@hooks/useCustomBack';
import {useFocusEffect} from '@react-navigation/native';

const PatientVisit = ({navigation, route}) => {
  const [activeTab, setActiveTab] = useState('Prescription');
  const [expandedCards, setExpandedCards] = useState({});
  const [visitDetail, setvisitDetail] = useState([]);
  const [patientData, setpatientData] = useState({});
  const {setLoading, loading} = useLoading();
  const [refreshing, setRefreshing] = useState(false);
  const [imageBasePath, setimageBasePath] = useState('uploads/patient');
  const [docLoading, setDocLoading] = useState(false);
  const [followupRemarkModal, setFollowupRemarkModal] = useState({
    visible: false,
    data: null,
  });

  // Add menu states
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [menuPosition, setMenuPosition] = useState({top: 0, right: 0});

  const menuButtonRefs = useRef({});

  const {case_id, patient_id, patient_name} = route?.params || {};
  // useCustomBack(Routes.PatientStack);
  useLayoutEffect(() => {
    navigation.setOptions({
      title: limitText(patient_name, 20, 'Patient Visit'),
      headerRight: () => (
        <TouchableOpacity
          style={[styles.headerButton]}
          onPress={() =>
            navigation.navigate(Routes.addEditPrescription, {case_id: case_id})
          }>
          <Text size={14} white>
            {'New Prescription'}
          </Text>
        </TouchableOpacity>
      ),
      headerLeft: () => (
        <TouchableOpacity onPress={() => smartNavigate(Routes.PatientStack)}>
          <Icon
            name="arrow-left"
            size={22}
            color="#000"
            style={{marginLeft: scale(16), marginRight: scale(8)}}
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation, case_id]);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        smartNavigate(Routes.PatientStack);
        return true;
      };

      BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => {
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, [navigation]),
  );

  const fetchVisit = async (id, isRefreshing = false) => {
    if (isRefreshing) setRefreshing(true);
    setLoading(true);
    try {
      const response = await getVisitList(id);
      if (response.status === 200) {
        if (response.data.data.data.length > 0) {
          setvisitDetail(response.data.data.data || []);
          setpatientData(response.data.data.patient || {});
          setimageBasePath(response.data.data.image_path);
        } else {
          navigation.navigate(Routes.addEditPrescription, {case_id: id});
        }
      }
    } catch (error) {
      console.error('Error fetching visit:', error);
    } finally {
      if (isRefreshing) setRefreshing(false);
      setLoading(false);
    }
  };

  const handleFollowupRemark = visitData => {
    const inData = {
      patient_id: visitData?.patient_id,
      ref_id: visitData?.id,
      ref_type: 'visit',
    };
    setFollowupRemarkModal({
      visible: true,
      data: inData,
    });
    setMenuVisible(false);
  };

  const closeFollowupRemarkModal = () => {
    setFollowupRemarkModal({
      visible: false,
      visitData: null,
    });
  };

  useEffect(() => {
    fetchVisit(case_id);
  }, [case_id, patient_id]);

  // Handle menu press function
  const handleMenuPress = (visitIndex, visitData) => {
    const buttonRef = menuButtonRefs.current[visitIndex];
    if (buttonRef) {
      buttonRef.measure((fx, fy, width, height, px, py) => {
        setMenuPosition({
          top: py + height + 5,
          right: Dimensions.get('window').width - px - width,
        });
        setSelectedVisit(visitData);
        setMenuVisible(true);
      });
    }
  };

  const onActionPress = (action, item) => {
    setSelectedVisit(item);
    handleActionPress(action, item);
  };

  // Handle menu actions
  const handleActionPress = (action, visitItem = null) => {
    // Use the passed item or fallback to selectedVisit
    const visitData = visitItem || selectedVisit;

    switch (action) {
      case 'call':
        const phoneNumber = patientData?.mobile_no;
        if (!phoneNumber) {
          AlertError('Phone number not available');
          return;
        }
        const url = `tel:${phoneNumber}`;
        Linking.canOpenURL(url)
          .then(supported => {
            if (supported) {
              Linking.openURL(url);
            } else {
              AlertError('Phone call not supported on this device');
            }
          })
          .catch(err => {
            AlertError('Something went wrong while trying to call');
          });
        break;
      case 'message':
        console.log('Send message for visit:', visitData?.caseNumber);
        break;
      case 'editVisit':
        navigate(Routes.addEditPrescription, {
          case_id: case_id,
          prescriptionData: visitData,
          visit_id: visitData?.id,
          isEdit: true,
        });
        break;
      case 'duplicateVisit':
        navigate(Routes.addEditPrescription, {
          case_id: case_id,
          prescriptionData: visitData,
          visit_id: visitData?.id,
          isEdit: false,
        });
        break;
      case 'printPrescription':
        console.log('Print prescription for:', visitData?.caseNumber);
        break;
      case 'shareVisit':
        console.log('Share visit:', visitData?.caseNumber);
        break;
      case 'followupRemark':
        handleFollowupRemark(visitData);
        break;
      case 'deleteVisit':
        confirmDelete(visitData);
        break;
      default:
        break;
    }
    setMenuVisible(false);
  };

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const confirmDelete = item => {
    setDeleteItem(item);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!deleteItem) {
      return;
    }
    try {
      await deleteVisit(deleteItem.id);
      AlertSuccess('Deleted', 'Visit removed successfully');
      fetchVisit(case_id, true);
    } catch (error) {
      console.error('Error deleting Visit:', error);
      AlertError('Error', 'Failed to delete Visit');
    } finally {
      setShowDeleteModal(false);
      setDeleteItem(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteItem(null);
  };

  const tabs = ['Basic Detail', 'Prescription'];

  // Function to toggle expanded state for a specific card
  const toggleCardExpansion = visitIndex => {
    setExpandedCards(prev => ({
      ...prev,
      [visitIndex]: !prev[visitIndex],
    }));
  };

  // Function to check if a specific card is expanded
  const isCardExpanded = visitIndex => {
    return expandedCards[visitIndex] || false;
  };

  const imageViewerFlatListRef = useRef(null);
  const [imageViewerConfig, setImageViewerConfig] = useState({
    visible: false,
    images: [],
    index: 0,
    jumpToIndex: 0,
  });

  const openImageViewer = (visitIndex, imageIndex) => {
    const selectedVisit = visitDetail[visitIndex];
    const images = selectedVisit.prescription_files.map(file => ({
      url: `${BaseURL}${imageBasePath}/${file.file_name}`,
      props: {source: {uri: `${BaseURL}${imageBasePath}/${file.file_name}`}},
    }));

    setImageViewerConfig({
      visible: true,
      images,
      index: 0,
      jumpToIndex: imageIndex,
    });
  };

  const renderPrescriptionFile = (item, index, visitIndex) => {
    const fullUrl = `${BaseURL}${imageBasePath}/${item.file_name}`;
    const fileType = getFileType(item.file_name, item.mime_type);
    const icon = getFileIcon(fileType);

    return (
      <TouchableOpacity
        key={item.id}
        style={styles.prescriptionFile}
        activeOpacity={0.7}
        onPress={() =>
          openDocument(
            {
              uri: fullUrl,
              name: item.file_name,
              isExisting: true,
            },
            setDocLoading,
          )
        }
        disabled={docLoading}>
        {fileType === 'image' ? (
          <>
            <Image source={{uri: fullUrl}} style={styles.prescriptionImage} />
            <View style={styles.imageOverlay}>
              <Feather name="eye" size={scale.font(16)} color="white" />
            </View>
          </>
        ) : (
          <View style={styles.documentPreview}>
            <MaterialCommunityIcons
              name={icon.name}
              size={scale.font(32)}
              color={icon.color}
            />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderActionButton = (button, idx, item) => {
    return (
      <TouchableOpacity
        key={idx}
        style={[
          button.type === 'full'
            ? styles.fullActionButton
            : styles.smallActionButton,
          button.style,
        ]}
        onPress={() => onActionPress(button.action, item)}
        activeOpacity={0.7}>
        {button.icon && (
          <Icon
            iconType={button.iconType || 'Feather'}
            name={button.icon}
            size={scale.font(button.type === 'full' ? 14 : 12)}
            color={button.iconColor || Colors.LogoColor}
          />
        )}
        <Text
          style={[
            button.type === 'full'
              ? styles.fullButtonText
              : styles.smallButtonText,
            {color: button.textColor || Colors.LogoColor},
          ]}>
          {button.text}
        </Text>
      </TouchableOpacity>
    );
  };

  const ActionButtons = [
    {
      type: 'small',
      action: 'editVisit',
      text: 'Edit',
      icon: 'edit',
      iconColor: Colors.LogoColor,
      textColor: Colors.LogoColor,
      style: {borderColor: Colors.LogoColor},
    },
    {
      type: 'small',
      action: 'duplicateVisit',
      text: 'Copy Visit',
      icon: 'copy',
      iconColor: Colors.BlueCrayola,
      textColor: Colors.BlueCrayola,
      style: {borderColor: Colors.BlueCrayola},
    },
    {
      type: 'small',
      action: 'deleteVisit',
      text: 'Delete',
      icon: 'trash-2',
      iconColor: Colors.Red,
      textColor: Colors.Red,
      style: {borderColor: Colors.Red},
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchVisit(case_id, true)}
          />
        }>
        {visitDetail.map((visitData, visitIndex) => (
          <View key={`visit-${visitIndex}`} style={styles.visitCard}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() =>
                navigate(Routes.ViewPrescription, {
                  case_id: case_id,
                  prescriptionData: visitData,
                  visit_id: visitData?.id,
                })
              }>
              <View style={styles.visitHeaderRow}>
                <Text style={styles.visitNoText}>
                  Visit No #{visitIndex + 1}
                </Text>

                <Text
                  style={styles.visitDateCenter}
                  numberOfLines={1}
                  ellipsizeMode="tail">
                  {visitData.date}
                </Text>

                <Text style={styles.amountRight}>
                  ₹{visitData?.amount ?? 0}
                </Text>

                <TouchableOpacity
                  style={styles.menuButtonTight}
                  onPress={() => handleMenuPress(visitIndex, visitData)}
                  ref={ref => (menuButtonRefs.current[visitIndex] = ref)}
                  hitSlop={{top: 6, bottom: 6, left: 6, right: 6}}>
                  <Feather
                    name="more-vertical"
                    size={scale.font(20)}
                    color="#555"
                  />
                </TouchableOpacity>
              </View>

              {/* Subline: No. Days... */}
              <View style={styles.visitSubRow}>
                <Text style={styles.subMetaText}>
                  No. Days Medicine {visitData?.no_of_days ?? 0}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.viewMoreButton}
              activeOpacity={0.7}
              onPress={() => toggleCardExpansion(visitIndex)}>
              <Text style={styles.viewMoreText}>
                {isCardExpanded(visitIndex) ? 'View Less' : 'View More'}
              </Text>
              <MaterialIcons
                name={
                  isCardExpanded(visitIndex)
                    ? 'keyboard-arrow-up'
                    : 'keyboard-arrow-down'
                }
                size={scale.font(20)}
                color="#0a7d3e"
              />
            </TouchableOpacity>

            {isCardExpanded(visitIndex) && (
              <View style={styles.expandedContent}>
                <View style={styles.expandedSection}>
                  <View style={styles.sectionHeader}>
                    <MaterialCommunityIcons
                      name="file-document-multiple"
                      size={scale.font(18)}
                      color="#0a7d3e"
                    />
                    <Text style={styles.sectionTitle}>Prescription Files</Text>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.prescriptionList}>
                    {visitData.prescription_files.map((file, index) =>
                      renderPrescriptionFile(file, index, visitIndex),
                    )}
                  </ScrollView>
                  <View style={[styles.actionButtonsContainer]}>
                    {ActionButtons.map((button, idx) =>
                      renderActionButton(button, idx, visitData),
                    )}
                  </View>
                </View>
              </View>
            )}
          </View>
        ))}
      </ScrollView>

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
                {top: menuPosition.top, right: menuPosition.right},
              ]}>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('call')}>
                <Feather name="phone-call" size={scale.font(20)} color="#333" />
                <Text style={styles.actionText}>Call Patient</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('message')}>
                <Feather
                  name="message-square"
                  size={scale.font(20)}
                  color="#333"
                />
                <Text style={styles.actionText}>Send Message</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('editVisit')}>
                <Feather name="edit" size={scale.font(20)} color="#333" />
                <Text style={styles.actionText}>Edit Visit</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('followupRemark')}>
                <Icon
                  name="clipboard-list"
                  iconType="FontAwesome5"
                  size={scale.font(20)}
                  color="#333"
                />
                <Text style={styles.actionText}>Followup Remark</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('duplicateVisit')}>
                <Feather name="copy" size={scale.font(20)} color="#333" />
                <Text style={styles.actionText}>Duplicate Visit</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('printPrescription')}>
                <Feather name="printer" size={scale.font(20)} color="#333" />
                <Text style={styles.actionText}>Print Prescription</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('shareVisit')}>
                <Feather name="share" size={scale.font(20)} color="#333" />
                <Text style={styles.actionText}>Share Visit</Text>
              </TouchableOpacity>

              <View style={styles.actionDivider} />

              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.actionItem}
                onPress={() => handleActionPress('deleteVisit')}>
                <AntDesign
                  name="delete"
                  size={scale.font(20)}
                  color="#e53935"
                />
                <Text style={[styles.actionText, styles.deleteText]}>
                  Delete Visit
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Image Viewer Modal with react-native-image-zoom-viewer */}
      {imageViewerConfig.visible && (
        <Modal
          visible={true}
          transparent={true}
          onRequestClose={() =>
            setImageViewerConfig(prev => ({...prev, visible: false}))
          }
          animationType="fade">
          <ImageViewer
            imageUrls={imageViewerConfig.images}
            index={imageViewerConfig.index}
            onSwipeDown={() =>
              setImageViewerConfig(prev => ({...prev, visible: false}))
            }
            enableSwipeDown
            onCancel={() =>
              setImageViewerConfig(prev => ({...prev, visible: false}))
            }
            enableImageZoom
            saveToLocalByLongPress={false}
            loadingRender={() => (
              <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Loading...</Text>
              </View>
            )}
            failImageSource={{
              url: 'https://via.placeholder.com/300x300?text=Image+Not+Found',
              width: 300,
              height: 300,
            }}
            menuContext={{
              saveToLocal: 'Save to Photos',
              cancel: 'Cancel',
            }}
            renderHeader={() => (
              <View style={styles.imageViewerHeader}>
                <TouchableOpacity
                  onPress={() =>
                    setImageViewerConfig(prev => ({...prev, visible: false}))
                  }
                  style={styles.closeButton}>
                  <Feather name="x" size={scale.font(24)} color="white" />
                </TouchableOpacity>
                <View style={styles.closeButton} />
              </View>
            )}
            onChange={index => setImageViewerConfig(prev => ({...prev, index}))}
            flatListProps={{
              ref: imageViewerFlatListRef,
            }}
          />
        </Modal>
      )}

      <PatientFollowupRemark
        visible={followupRemarkModal.visible}
        onClose={closeFollowupRemarkModal}
        initialData={followupRemarkModal.data}
      />

      <ModalDeleteConfirm
        visible={showDeleteModal}
        onCancel={cancelDelete}
        onConfirm={handleDelete}
        message="Are you sure you want to delete this visit?"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.GrayWhite,
  },
  content: {
    flex: 1,
    paddingHorizontal: scale(16),
    marginTop: scale(8),
  },
  visitCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: scale(16),
    marginBottom: scale(16),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  // Collapsed header row
  visitHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: scale(6),
  },
  visitNoText: {
    fontSize: scale.font(13),
    color: '#333',
    fontWeight: '600',
    marginRight: scale(8),
  },
  visitDateCenter: {
    flex: 1,
    textAlign: 'center',
    fontSize: scale.font(13),
    color: '#333',
    fontWeight: '500',
  },
  amountRight: {
    fontSize: scale.font(13),
    color: '#0a7d3e',
    fontWeight: '700',
    marginLeft: scale(8),
  },
  menuButtonTight: {
    padding: scale(2),
    marginLeft: scale(6),
  },

  // Subline + View More
  visitSubRow: {
    marginTop: scale(2),
    marginBottom: scale(10),
  },
  subMetaText: {
    fontSize: scale.font(12),
    color: '#666',
    fontWeight: '500',
  },
  viewMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(10),
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    marginTop: scale(1),
  },
  viewMoreText: {
    color: '#0a7d3e',
    fontWeight: '500',
    marginRight: scale(4),
    fontSize: scale.font(14),
  },

  // Expanded section
  expandedContent: {
    marginTop: scale(5),
    paddingTop: scale(16),
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  expandedSection: {
    marginBottom: scale(20),
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: scale(12),
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(12),
    paddingBottom: scale(8),
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  sectionTitle: {
    fontSize: scale.font(15),
    fontWeight: '600',
    color: '#0a7d3e',
    marginLeft: scale(8),
  },
  prescriptionList: {
    paddingVertical: scale(8),
    flexDirection: 'row',
  },
  prescriptionFile: {
    width: scale(70),
    height: scale(70),
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    marginRight: scale(10),
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    position: 'relative',
  },
  prescriptionImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  documentPreview: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0,
  },

  // Image viewer
  imageViewerHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: 'rgba(0,0,0,0.5)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    zIndex: 10,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'black',
  },
  loadingText: {
    color: 'white',
    fontSize: scale.font(16),
  },

  // Menu modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  actionMenu: {
    position: 'absolute',
    width: scale(220),
    backgroundColor: 'white',
    borderRadius: scale(12),
    padding: scale(8),
    shadowColor: '#000',
    shadowOffset: {width: scale(0), height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    borderRadius: 8,
  },
  actionText: {
    marginLeft: scale(12),
    fontSize: scale.font(14),
    color: '#333',
  },
  actionDivider: {
    height: scale(1),
    backgroundColor: '#eee',
    marginVertical: scale(4),
  },
  deleteText: {
    color: '#e53935',
    fontWeight: '500',
  },

  // Header button
  headerButton: {
    marginRight: scale(10),
    paddingVertical: scale(8),
    paddingHorizontal: scale(12),
    backgroundColor: Colors.LogoColor,
    borderRadius: scale(8),
  },
  actionButtonsContainer: {
    marginTop: scale(8),
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  fullActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    borderRadius: 8,
    marginBottom: scale(8),
    width: '100%',
    borderWidth: 1,
    backgroundColor: 'white',
  },
  smallActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(8),
    paddingHorizontal: scale(8),
    borderRadius: 6,
    marginBottom: scale(4),
    flex: 1,
    marginHorizontal: scale(2),
    borderWidth: 1,
    backgroundColor: 'white',
  },
  fullButtonText: {
    fontSize: scale.font(14),
    fontWeight: '600',
    marginLeft: scale(6),
  },
  smallButtonText: {
    fontSize: scale.font(11),
    fontWeight: '500',
    marginLeft: scale(4),
  },
});

export default PatientVisit;
