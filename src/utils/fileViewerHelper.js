import RNFS from 'react-native-fs';
import FileViewer from 'react-native-file-viewer';
import {Alert} from 'react-native';

/**
 * Get file type from filename and mime type
 */
export const getFileType = (fileName = '', mimeType = '') => {
  const ext = getExt(fileName).toLowerCase();
  if (
    mimeType?.startsWith('image/') ||
    ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(ext)
  ) {
    return 'image';
  }
  if (mimeType?.includes('pdf') || ext === 'pdf') {
    return 'pdf';
  }
  if (
    mimeType?.includes('word') ||
    mimeType?.includes('document') ||
    ['doc', 'docx'].includes(ext)
  ) {
    return 'word';
  }
  return 'document';
};

export const getFileTypeUpload = (fileName = '', mimeType = '') => {
  const ext = getExt(fileName).toLowerCase();
  if (
    mimeType?.startsWith('image/') ||
    ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(ext)
  ) {
    return 'image/jpeg';
  }
  if (mimeType?.includes('pdf') || ext === 'pdf') {
    return 'application/pdf';
  }
};

/**
 * Get file extension from filename
 */
export const getExt = (n = '') =>
  n.includes('.') ? n.slice(n.lastIndexOf('.') + 1) : 'jpg';

/**
 * Get file icon configuration based on file type
 */
export const getFileIcon = fileType => {
  switch (fileType) {
    case 'pdf':
      return {name: 'file-pdf-box', color: '#e53935'};
    case 'word':
      return {name: 'file-word-box', color: '#2196F3'};
    case 'image':
      return {name: 'file-image', color: '#4CAF50'};
    default:
      return {name: 'file-document', color: '#9E9E9E'};
  }
};

/**
 * Open document/image file
 * @param {Object} file - File object with uri, name, isExisting properties
 * @param {Function} setLoading - Optional loading state setter
 */
export const openDocument = async (file, setLoading = null) => {
  try {
    let filePath = file.uri;

    // If it's a remote URL (existing file from server), download it first
    if (
      file.isExisting &&
      (file.uri.startsWith('http://') || file.uri.startsWith('https://'))
    ) {
      if (setLoading) setLoading(true);
      const localFile = `${RNFS.DocumentDirectoryPath}/${file.name}`;

      await RNFS.downloadFile({
        fromUrl: file.uri,
        toFile: localFile,
      }).promise;

      filePath = localFile;
      if (setLoading) setLoading(false);
    }

    // Open file with FileViewer (supports images, PDFs, Word, etc.)
    await FileViewer.open(filePath, {
      showOpenWithDialog: true,
      showAppsSuggestions: true,
    });
  } catch (error) {
    if (setLoading) setLoading(false);
    console.error('Error opening document:', error);
    Alert.alert(
      'Error',
      'Unable to open file. Please make sure you have a compatible app installed.',
    );
  }
};
