import {useState, useLayoutEffect, useRef, useEffect} from 'react';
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
} from 'react-native';
import ImageViewer from 'react-native-image-zoom-viewer';
import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import {AlertError, AlertSuccess} from '@configs/alert';
import Routes from '@configs/Routes';
import {limitText} from '@utils/helper';
import {useLoading} from '@context/LoadingContext';
import {deleteVisit, getVisitList} from '@services/patientVisit';
import {navigate} from '@configs/NavigationService';
import {BaseURL} from '@configs/index';
import ModalDeleteConfirm from '@components/ModalDeleteConfirm';

const PatientVisit = ({navigation, route}) => {
  const [activeTab, setActiveTab] = useState('Prescription');
  const [expandedCards, setExpandedCards] = useState({});
  const [visitDetail, setvisitDetail] = useState([]);
  const [patientData, setpatientData] = useState({});
  const {setLoading, loading} = useLoading();
  const [refreshing, setRefreshing] = useState(false);
  const [imageBasePath, setimageBasePath] = useState('uploads/patient');

  // Add menu states
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [menuPosition, setMenuPosition] = useState({top: 0, right: 0});

  const menuButtonRefs = useRef({});

  const {case_id, patient_id, patient_name} = route?.params || {};

  useLayoutEffect(() => {
    navigation.setOptions({
      title: limitText(patient_name, 20, 'Patient Visit'),
      headerRight: () => (
        <TouchableOpacity
          style={[styles.headerButton]}
          onPress={() =>
            navigate(Routes.addEditPrescription, {
              case_id: case_id,
            })
          }>
          <Text size={14} white>
            {'New Prescription'}
          </Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, case_id]);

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
          navigate(Routes.addEditPrescription, {case_id: id});
        }
      }
    } catch (error) {
      console.error('Error fetching visit:', error);
    } finally {
      if (isRefreshing) setRefreshing(false);
      setLoading(false);
    }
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

  // Handle menu actions
  const handleActionPress = action => {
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
        console.log('Send message for visit:', selectedVisit?.caseNumber);
        break;
      case 'editVisit':
        navigate(Routes.addEditPrescription, {
          case_id: case_id,
          prescriptionData: selectedVisit,
          visit_id: selectedVisit?.id,
          isEdit: true,
        });
        break;
      case 'duplicateVisit':
        navigate(Routes.addEditPrescription, {
          case_id: case_id,
          prescriptionData: selectedVisit,
          visit_id: selectedVisit?.id,
          isEdit: false,
        });
        break;
      case 'printPrescription':
        console.log('Print prescription for:', selectedVisit?.caseNumber);
        break;
      case 'shareVisit':
        console.log('Share visit:', selectedVisit?.caseNumber);
        break;
      case 'deleteVisit':
        confirmDelete(selectedVisit);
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

  const renderTabItem = ({item}) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => setActiveTab(item)}
      style={[styles.tab, activeTab === item && styles.activeTab]}>
      <Text
        style={[styles.tabText, activeTab === item && styles.activeTabText]}>
        {item}
      </Text>
    </TouchableOpacity>
  );

  const renderPrescriptionFile = (item, index, visitIndex) => (
    <TouchableOpacity
      key={item.id}
      style={styles.prescriptionFile}
      activeOpacity={0.7}
      onPress={() => openImageViewer(visitIndex, index)}>
      <Image
        source={{uri: `${BaseURL}${imageBasePath}/${item.file_name}`}}
        style={styles.prescriptionImage}
      />
      <View style={styles.imageOverlay}>
        <Feather name="eye" size={scale.font(16)} color="white" />
      </View>
    </TouchableOpacity>
  );

  const renderSymptom = ({item}) => (
    <View style={styles.symptomItem}>
      <View style={styles.symptomDot} />
      <Text style={styles.symptomText}>{item.name}</Text>
      {item.severity ? (
        <Text style={styles.symptomSeverity}>{item.severity}</Text>
      ) : null}
    </View>
  );

  const renderMedicine = ({item, index}) => (
    <View style={styles.medicineItem}>
      <Text style={styles.medicineNumber}>{index + 1}.</Text>
      <View style={styles.medicineDetails}>
        <Text style={styles.medicineName}>{item.name}</Text>
        <View style={styles.medicineRow}>
          <Text style={styles.medicineDosage}>{item.dosage}</Text>
          {item.quantity && (
            <Text style={styles.medicineQuantity}>{item.quantity}</Text>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* <View style={styles.tabContainer}>
        <FlatList
          data={tabs}
          horizontal
          showsHorizontalScrollIndicator={false}
          renderItem={renderTabItem}
          keyExtractor={item => item}
        />
      </View> */}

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
                navigate(Routes.addEditPrescription, {
                  case_id: case_id,
                  prescriptionData: visitData,
                  visit_id: visitData?.id,
                  isEdit: true,
                })
              }>
              {/* Updated Header Layout */}
              <View style={styles.visitHeader}>
                <View style={styles.visitInfo}>
                  <Text style={styles.visitDate}>{visitData.date}</Text>
                  <Text style={styles.caseDetails}>
                    {visitData.caseDetails}
                  </Text>
                </View>
                {/* 3-dot menu button at the end */}
                <TouchableOpacity
                  style={styles.menuButton}
                  onPress={() => handleMenuPress(visitIndex, visitData)}
                  ref={ref => (menuButtonRefs.current[visitIndex] = ref)}>
                  <Feather
                    name="more-vertical"
                    size={scale.font(20)}
                    color="#555"
                  />
                </TouchableOpacity>
              </View>

              {/* Visit Number moved after header */}
              <View style={styles.visitNumberContainer}>
                <Text style={styles.visitNumber}>
                  Visit No #{visitIndex + 1}
                </Text>
              </View>

              <View style={styles.medicineRow}>
                <View style={styles.medicineInfo}>
                  <Text style={styles.medicineLabel}>No. Days Medicine #</Text>
                  <Text style={styles.medicineValue}>
                    {visitData.no_of_days}
                  </Text>
                </View>
                <View style={styles.amountInfo}>
                  <Text style={styles.amountLabel}>
                    Amount : ₹{visitData.amount || '0'}
                  </Text>
                  <Text style={styles.codeText}>
                    ICD Code : {visitData.icd_code}
                  </Text>
                </View>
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
  tabContainer: {
    paddingVertical: scale(12),
    backgroundColor: 'white',
    marginBottom: scale(8),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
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
  visitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: scale(8),
  },
  visitInfo: {
    flex: 1,
  },
  menuButton: {
    padding: scale(4),
    marginLeft: scale(8),
  },
  visitDate: {
    fontSize: scale.font(18),
    fontWeight: '600',
    color: '#000',
    marginBottom: scale(4),
  },
  caseDetails: {
    fontSize: scale.font(14),
    color: '#666',
  },
  visitNumberContainer: {
    alignItems: 'flex-end',
    marginBottom: scale(12),
  },
  visitNumber: {
    fontSize: scale.font(12),
    color: '#666',
    fontWeight: '500',
  },
  caseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: scale(16),
  },
  caseItem: {
    flex: 1,
  },
  caseLabel: {
    fontSize: scale.font(12),
    color: '#666',
    marginBottom: scale(2),
  },
  caseValue: {
    fontSize: scale.font(14),
    fontWeight: '500',
    color: '#000',
  },
  medicineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: scale(16),
  },
  medicineInfo: {
    flex: 1,
  },
  medicineLabel: {
    fontSize: scale.font(12),
    color: '#666',
    marginBottom: scale(2),
  },
  medicineValue: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: '#0a7d3e',
  },
  amountInfo: {
    alignItems: 'flex-end',
  },
  amountLabel: {
    fontSize: scale.font(12),
    color: '#666',
    marginBottom: scale(2),
  },
  amountValue: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: '#0a7d3e',
  },
  codeText: {
    fontSize: scale.font(12),
    color: '#666',
    marginTop: scale(2),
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
  sectionContent: {
    paddingHorizontal: scale(4),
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
  symptomItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scale(6),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  symptomDot: {
    width: scale(5),
    height: scale(5),
    borderRadius: 2.5,
    backgroundColor: '#0a7d3e',
    marginRight: scale(10),
  },
  symptomText: {
    fontSize: scale.font(13),
    color: '#333',
    flex: 1,
  },
  symptomSeverity: {
    fontSize: scale.font(11),
    color: '#666',
    fontStyle: 'italic',
  },
  medicineItem: {
    flexDirection: 'row',
    paddingVertical: scale(8),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  medicineNumber: {
    fontSize: scale.font(13),
    fontWeight: '600',
    color: '#333',
    marginRight: scale(10),
    minWidth: scale(18),
  },
  medicineDetails: {
    flex: 1,
  },
  medicineName: {
    fontSize: scale.font(13),
    fontWeight: '500',
    color: '#000',
    marginBottom: scale(3),
  },
  medicineDosage: {
    fontSize: scale.font(11),
    color: '#666',
  },
  medicineQuantity: {
    fontSize: scale.font(11),
    color: '#0a7d3e',
    fontWeight: '500',
  },
  otherItem: {
    fontSize: scale.font(13),
    color: '#333',
    marginBottom: scale(6),
    paddingVertical: scale(2),
  },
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
  imageCounter: {
    color: 'white',
    fontSize: scale.font(14),
  },
  indicatorContainer: {
    position: 'absolute',
    bottom: scale(30),
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  indicatorText: {
    color: 'white',
    fontSize: scale.font(14),
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
    borderRadius: 15,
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
  // Menu Modal Styles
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
  headerButton: {
    marginRight: scale(10),
    paddingVertical: scale(8),
    paddingHorizontal: scale(12),
    backgroundColor: Colors.LogoColor,
    borderRadius: scale(8),
  },
});

export default PatientVisit;
