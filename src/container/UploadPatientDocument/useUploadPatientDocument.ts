import {useCallback, useState} from 'react';
import {Alert} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import DocumentPicker from 'react-native-document-picker';
import DocumentScanner from 'react-native-document-scanner-plugin';

import {AlertError} from '@configs/alert';
import {useAddPatientPrefill} from '@context/AddPatientPrefillContext';
import {useLoading} from '@context/LoadingContext';
import {
  ExtractRegistrationResponse,
  extractRegistration,
} from '@services/ocrService';
import {getFileIcon, getFileType, openDocument} from '@utils/fileViewerHelper';
import {
  NavigationProp,
  ParamListBase,
  useNavigation,
} from '@react-navigation/native';
import Routes from '@configs/Routes';

// ─────────────────────────────────────────────────────────────

export type SelectedFile = {
  uri: string;
  name?: string;
  type?: string;
  size?: number;
  fileType?: string;
};

// ─────────────────────────────────────────────────────────────

export const useUploadPatientDocument = () => {
  const {navigate} = useNavigation<NavigationProp<ParamListBase>>();

  const {loading, setLoading} = useLoading();
  const {setAddPatientPrefillFormData} = useAddPatientPrefill();
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);

  // ─────────────────────────────────────────────────────────────
  // File Selection
  // ─────────────────────────────────────────────────────────────

  const setPickedFile = useCallback(
    (file: {
      uri?: string | null;
      fileName?: string | null;
      name?: string | null;
      type?: string | null;
      fileSize?: number | null;
      size?: number | null;
    }) => {
      if (!file?.uri) return;
      const name = file.fileName || file.name || `document_${Date.now()}.jpg`;
      const type = file.type || 'application/octet-stream';
      setSelectedFile({
        uri: file.uri,
        name,
        type,
        size: file.fileSize ?? file.size ?? undefined,
        fileType: getFileType(name, type),
      });
    },
    [],
  );

  // ─────────────────────────────────────────────────────────────
  // Scan Document
  // ─────────────────────────────────────────────────────────────

  const scanDocument = useCallback(async () => {
    try {
      const {scannedImages} = await DocumentScanner.scanDocument({
        croppedImageQuality: 100,
        maxNumDocuments: 1,
      });

      if (scannedImages && scannedImages.length > 0) {
        setPickedFile({
          uri: scannedImages[0],
          fileName: 'document.jpg',
          type: 'image/jpeg',
        });
      }
    } catch (e) {
      console.log(e);
    }
  }, [setPickedFile]);

  // ─────────────────────────────────────────────────────────────
  // Open Gallery
  // ─────────────────────────────────────────────────────────────

  const openGallery = useCallback(() => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1024,
        maxHeight: 1024,
        selectionLimit: 1,
      },
      response => {
        if (response?.assets?.[0]) {
          setPickedFile(response.assets[0]);
        }
      },
    );
  }, [setPickedFile]);

  // ─────────────────────────────────────────────────────────────
  // Open Document Picker
  // ─────────────────────────────────────────────────────────────

  const openDocumentPicker = useCallback(async () => {
    try {
      const results = await DocumentPicker.pick({
        type: [
          DocumentPicker.types.pdf,
          DocumentPicker.types.doc,
          DocumentPicker.types.docx,
        ],
        allowMultiSelection: false,
      });

      const doc = Array.isArray(results) ? results[0] : results;
      if (doc) {
        setPickedFile({
          uri: doc.uri,
          fileName: doc.name,
          name: doc.name,
          type: doc.type,
          size: doc.size,
        });
      }
    } catch (err) {
      if (!DocumentPicker.isCancel(err)) {
        console.error('DocumentPicker Error:', err);
        Alert.alert('Error', 'Failed to pick document');
      }
    }
  }, [setPickedFile]);

  // ─────────────────────────────────────────────────────────────
  // Clear Selected File
  // ─────────────────────────────────────────────────────────────

  const clearSelectedFile = useCallback(() => {
    Alert.alert('Remove File', 'Are you sure you want to remove this file?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => setSelectedFile(null),
      },
    ]);
  }, []);

  // ─────────────────────────────────────────────────────────────
  // Preview
  // ─────────────────────────────────────────────────────────────

  const handlePreviewPress = useCallback(async () => {
    if (!selectedFile) return;
    await openDocument(selectedFile);
  }, [selectedFile]);

  // ─────────────────────────────────────────────────────────────
  // Upload / OCR
  // ─────────────────────────────────────────────────────────────

  const handleUpload = useCallback(async () => {
    if (!selectedFile || loading) {
      return;
    }

    const type =
      selectedFile.fileType ||
      getFileType(selectedFile.name, selectedFile.type);
    if (type !== 'image') {
      AlertError(
        'Unsupported file',
        'Please upload an image for OCR extraction.',
      );
      return;
    }

    try {
      setLoading(true);
      const response: ExtractRegistrationResponse = await extractRegistration({
        uri: selectedFile.uri,
        name: selectedFile.name,
        type: selectedFile.type || 'image/jpeg',
      });
      console.log('extractRegistration response:', response);
      if (response.success) {
        setAddPatientPrefillFormData({
          structured: response.structured,
          pages: response.pages,
        });
        navigate(Routes.PatientCreate);
      }
    } catch (error) {
      console.error(error);
      AlertError('Error', 'Failed to process document. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [
    selectedFile,
    loading,
    setLoading,
    setAddPatientPrefillFormData,
    navigate,
  ]);

  // ─────────────────────────────────────────────────────────────

  const fileType =
    selectedFile?.fileType ||
    (selectedFile
      ? getFileType(selectedFile.name, selectedFile.type)
      : undefined);
  const isImage = fileType === 'image';
  const iconConfig = getFileIcon(fileType || 'document');
  const hasFile = !!selectedFile;
  const canUpload = hasFile && !loading;

  return {
    selectedFile,
    hasFile,
    isImage,
    iconConfig,
    canUpload,
    scanDocument,
    openGallery,
    openDocumentPicker,
    clearSelectedFile,
    handlePreviewPress,
    handleUpload,
  };
};
