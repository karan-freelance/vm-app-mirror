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
import {getFileType, openDocument} from '@utils/fileViewerHelper';
import {
  NavigationProp,
  ParamListBase,
  useNavigation,
} from '@react-navigation/native';
import Routes from '@configs/Routes';

// ─────────────────────────────────────────────────────────────

export const MAX_IMAGES = 4;

export type SelectedFile = {
  uri: string;
  name?: string;
  type?: string;
  size?: number;
  fileType?: string;
};

type PickedFileInput = {
  uri?: string | null;
  fileName?: string | null;
  name?: string | null;
  type?: string | null;
  fileSize?: number | null;
  size?: number | null;
};

// ─────────────────────────────────────────────────────────────

const toSelectedFile = (file: PickedFileInput, index = 0): SelectedFile | null => {
  if (!file?.uri) {
    return null;
  }
  const name =
    file.fileName || file.name || `document_${Date.now()}_${index}.jpg`;
  const type = file.type || 'application/octet-stream';
  return {
    uri: file.uri,
    name,
    type,
    size: file.fileSize ?? file.size ?? undefined,
    fileType: getFileType(name, type),
  };
};

// ─────────────────────────────────────────────────────────────

export const useUploadPatientDocument = () => {
  const {navigate} = useNavigation<NavigationProp<ParamListBase>>();

  const {loading, setLoading} = useLoading();
  const {setAddPatientPrefillFormData} = useAddPatientPrefill();
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);

  const remainingSlots = MAX_IMAGES - selectedFiles.length;
  const isAtMax = remainingSlots <= 0;

  // ─────────────────────────────────────────────────────────────
  // File Selection
  // ─────────────────────────────────────────────────────────────

  const appendPickedFiles = useCallback((files: PickedFileInput[]) => {
    const mapped = files
      .map((file, index) => toSelectedFile(file, index))
      .filter((file): file is SelectedFile => !!file);

    if (mapped.length === 0) {
      return;
    }

    setSelectedFiles(prev => {
      const existingUris = new Set(prev.map(f => f.uri));
      const uniqueNew = mapped.filter(f => !existingUris.has(f.uri));
      return [...prev, ...uniqueNew].slice(0, MAX_IMAGES);
    });
  }, []);

  // ─────────────────────────────────────────────────────────────
  // Scan Document
  // ─────────────────────────────────────────────────────────────

  const scanDocument = useCallback(async () => {
    if (remainingSlots <= 0) {
      return;
    }

    try {
      const {scannedImages} = await DocumentScanner.scanDocument({
        croppedImageQuality: 100,
        maxNumDocuments: remainingSlots,
      });

      if (scannedImages && scannedImages.length > 0) {
        appendPickedFiles(
          scannedImages.map((uri, index) => ({
            uri,
            fileName: `document_${index + 1}.jpg`,
            type: 'image/jpeg',
          })),
        );
      }
    } catch (e) {
      console.log(e);
    }
  }, [appendPickedFiles, remainingSlots]);

  // ─────────────────────────────────────────────────────────────
  // Open Gallery
  // ─────────────────────────────────────────────────────────────

  const openGallery = useCallback(() => {
    if (remainingSlots <= 0) {
      return;
    }

    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1024,
        maxHeight: 1024,
        selectionLimit: remainingSlots,
      },
      response => {
        if (response?.assets?.length) {
          appendPickedFiles(response.assets);
        }
      },
    );
  }, [appendPickedFiles, remainingSlots]);

  // ─────────────────────────────────────────────────────────────
  // Open Document Picker (UI currently disabled)
  // ─────────────────────────────────────────────────────────────

  const openDocumentPicker = useCallback(async () => {
    if (remainingSlots <= 0) {
      return;
    }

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
        appendPickedFiles([
          {
            uri: doc.uri,
            fileName: doc.name,
            name: doc.name,
            type: doc.type,
            size: doc.size,
          },
        ]);
      }
    } catch (err) {
      if (!DocumentPicker.isCancel(err)) {
        console.error('DocumentPicker Error:', err);
        Alert.alert('Error', 'Failed to pick document');
      }
    }
  }, [appendPickedFiles, remainingSlots]);

  // ─────────────────────────────────────────────────────────────
  // Remove Selected File
  // ─────────────────────────────────────────────────────────────

  const removeSelectedFile = useCallback((index: number) => {
    Alert.alert('Remove File', 'Are you sure you want to remove this file?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          setSelectedFiles(prev => prev.filter((_, i) => i !== index));
        },
      },
    ]);
  }, []);

  // ─────────────────────────────────────────────────────────────
  // Preview
  // ─────────────────────────────────────────────────────────────

  const handlePreviewPress = useCallback(async (file: SelectedFile) => {
    if (!file) {
      return;
    }
    await openDocument(file);
  }, []);

  // ─────────────────────────────────────────────────────────────
  // Upload / OCR
  // ─────────────────────────────────────────────────────────────

  const handleUpload = useCallback(async () => {
    if (selectedFiles.length < 1 || loading) {
      return;
    }

    const hasNonImage = selectedFiles.some(file => {
      const type = file.fileType || getFileType(file.name, file.type);
      return type !== 'image';
    });

    if (hasNonImage) {
      AlertError(
        'Unsupported file',
        'Please upload images for OCR extraction.',
      );
      return;
    }

    try {
      setLoading(true);
      const response: ExtractRegistrationResponse = await extractRegistration(
        selectedFiles.map(file => ({
          uri: file.uri,
          name: file.name,
          type: file.type || 'image/jpeg',
        })),
      );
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
    selectedFiles,
    loading,
    setLoading,
    setAddPatientPrefillFormData,
    navigate,
  ]);

  // ─────────────────────────────────────────────────────────────

  const hasFile = selectedFiles.length > 0;
  const canUpload = hasFile && !loading;

  return {
    selectedFiles,
    hasFile,
    canUpload,
    isAtMax,
    remainingSlots,
    scanDocument,
    openGallery,
    openDocumentPicker,
    removeSelectedFile,
    handlePreviewPress,
    handleUpload,
  };
};
