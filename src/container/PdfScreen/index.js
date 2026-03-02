import {getStorageData, getToken} from '@configs/authToken';
import {BaseURL} from '@configs/index';
import React, {useEffect, useState} from 'react';
import {
  View,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  PermissionsAndroid,
  Alert,
} from 'react-native';
import Pdf from 'react-native-pdf';
import {label} from '@configs/label';
import Colors from '@configs/Colors';
import axios from 'axios';
import ReactNativeBlobUtil from 'react-native-blob-util';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';
import Ionicons from 'react-native-vector-icons/Ionicons';
import scale from '@utils/scale';
import Share from 'react-native-share';

const PdfScreen = ({route, navigation}) => {
  const {type, id} = route.params;
  const [token, setToken] = useState(null);
  const [selectedBranchId, setSelectedBranchId] = useState(null);
  const [pdfSource, setPdfSource] = useState(null);
  const [pdfData, setPdfData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const t = await getToken();
      const userData = await getStorageData(label.loginUser);
      const branchId = userData?.current_branch_id;

      setToken(t);
      setSelectedBranchId(branchId);
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (token && selectedBranchId) {
      fetchPdf();
    }
  }, [token, selectedBranchId]);

  const fetchPdf = async () => {
    try {
      setLoading(true);
      setError(null);

      const url = `${BaseURL}api/print/${type}/${id}`;

      // Use axios to fetch the PDF
      const response = await axios({
        method: 'GET',
        url: url,
        headers: {
          Authorization: `Bearer ${token}`,
          'X-Branch-ID': String(selectedBranchId),
        },
        responseType: 'arraybuffer',
        timeout: 30000,
      });

      // Convert ArrayBuffer to base64 properly
      const uint8Array = new Uint8Array(response.data);
      let binaryString = '';
      for (let i = 0; i < uint8Array.length; i++) {
        binaryString += String.fromCharCode(uint8Array[i]);
      }
      const base64 = btoa(binaryString);

      //   console.log('PDF converted to base64, length:', base64.length);

      setPdfSource({uri: `data:application/pdf;base64,${base64}`});
      setPdfData(base64); // Store base64 data for download/print
      setLoading(false);
    } catch (err) {
      setError(err.message || 'Failed to load PDF');
      setLoading(false);
    }
  };

  const requestStoragePermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission',
            message: 'App needs access to your storage to download PDF',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true;
  };

  const handleDownload = async () => {
    try {
      const hasPermission = await requestStoragePermission();
      if (!hasPermission) {
        Alert.alert(
          'Permission Denied',
          'Storage permission is required to download the PDF',
        );
        return;
      }

      const {dirs} = ReactNativeBlobUtil.fs;
      const downloadDir =
        Platform.OS === 'ios' ? dirs.DocumentDir : dirs.DownloadDir;
      const fileName = `${type}_${id}_${Date.now()}.pdf`;
      const filePath = `${downloadDir}/${fileName}`;

      // Write the PDF data to file
      await ReactNativeBlobUtil.fs.writeFile(filePath, pdfData, 'base64');

      Alert.alert(
        'Download Complete',
        `PDF saved to: ${
          Platform.OS === 'android' ? 'Downloads' : 'Documents'
        }/${fileName}`,
        [
          {
            text: 'OK',
            onPress: () => {
              // Open the file
              if (Platform.OS === 'android') {
                ReactNativeBlobUtil.android.actionViewIntent(
                  filePath,
                  'application/pdf',
                );
              }
            },
          },
        ],
      );
    } catch (err) {
      console.error('Download error:', err);
      Alert.alert('Download Failed', err.message || 'Failed to download PDF');
    }
  };

  const handlePrint = async () => {
    try {
      const {dirs} = ReactNativeBlobUtil.fs;
      const tempPath = `${dirs.CacheDir}/temp_print_${Date.now()}.pdf`;

      // Write PDF to temp file
      await ReactNativeBlobUtil.fs.writeFile(tempPath, pdfData, 'base64');

      if (Platform.OS === 'android') {
        // Open with print intent
        ReactNativeBlobUtil.android.actionViewIntent(
          tempPath,
          'application/pdf',
        );
      }
    } catch (err) {
      console.error('Print error:', err);
      Alert.alert('Print Failed', err.message || 'Failed to open print dialog');
    }
  };

  const handleWhatsAppShare = async () => {
    try {
      const {dirs} = ReactNativeBlobUtil.fs;
      const tempPath = `${dirs.CacheDir}/share_${type}_${id}.pdf`;

      // Write PDF to temp file
      await ReactNativeBlobUtil.fs.writeFile(tempPath, pdfData, 'base64');

      const shareOptions = {
        title: 'Share PDF',
        message: `${type} #${id}`,
        url: `file://${tempPath}`,
        type: 'application/pdf',
        social: Share.Social.WHATSAPP,
        failOnCancel: false,
      };

      await Share.shareSingle(shareOptions);
    } catch (err) {
      console.error('WhatsApp share error:', err);
      if (err.message !== 'User did not share') {
        Alert.alert('Share Failed', 'Failed to share on WhatsApp');
      }
    }
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={handleWhatsAppShare}>
            <Ionicons
              name="logo-whatsapp"
              size={scale.font(22)}
              color="#25D366"
            />
          </TouchableOpacity>
          {/* <TouchableOpacity
            style={styles.headerButton}
            onPress={handleDownload}>
            <Feather
              name="download"
              size={scale.font(20)}
              color={Colors.LogoColor}
            />
          </TouchableOpacity> */}
          <TouchableOpacity style={styles.headerButton} onPress={handlePrint}>
            <MaterialIcons
              name="print"
              size={scale.font(20)}
              color={Colors.LogoColor}
            />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [pdfData]);

  if (loading) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" color={Colors.LogoColor} />
        <Text style={{marginTop: 10, color: '#666'}}>Loading PDF...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20,
        }}>
        <Text
          style={{
            color: 'red',
            fontSize: 16,
            fontWeight: 'bold',
            marginBottom: 10,
          }}>
          Error Loading PDF
        </Text>
        <Text style={{color: '#666', textAlign: 'center'}}>{error}</Text>
      </View>
    );
  }

  if (!pdfSource) {
    return null;
  }

  return (
    <View style={{flex: 1}}>
      <Pdf
        source={pdfSource}
        style={{flex: 1}}
        onError={error => {
          setError('Failed to render PDF');
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  headerButtons: {
    flexDirection: 'row',
    marginRight: scale(10),
  },
  headerButton: {
    padding: scale(8),
    marginLeft: scale(8),
  },
});

export default PdfScreen;
