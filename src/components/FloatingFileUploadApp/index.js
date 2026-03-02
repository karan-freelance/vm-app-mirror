'use client';

import {memo} from 'react';
import {View, StyleSheet, Text} from 'react-native';
import FloatingFileUpload from '../FloatingFileUpload';
import {Colors} from '@configs';
import {useTheme} from '@configs/Theme';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import scale from '@utils/scale';

const FloatingFileUploadApp = memo(
  ({
    selectedFile,
    onFileSelect,
    placeholder,
    style,
    styleView,
    title,
    borderColor = Colors.GrayBlue,
    isShowIcon,
    icon,
    iconPress,
    isShowIconLeft,
    iconLeft,
    iconPressLeft,
    marginTop = 0,
    backgroundColor,
    styleInput,
    errorMessage,
    fileTypes,
    maxFileSize,
    allowMultiple,
    isLoading,
    showFileNameBelow = true, // New prop to control file name display
  }) => {
    const {theme} = useTheme();

    // Get the correct background color from theme or props
    const bgColor = backgroundColor || theme.backgroundItem || theme.background;

    // Function to get file name text
    const getFileNameText = () => {
      if (!selectedFile) return 'Choose a file';

      if (allowMultiple && Array.isArray(selectedFile)) {
        if (selectedFile.length === 0) return 'Choose a file';
        if (selectedFile.length === 1) return selectedFile[0].name;
        return `${selectedFile.length} files selected`;
      }

      return selectedFile.name || 'Unknown file';
    };

    // Get file icon based on file type
    const getFileIcon = file => {
      if (!file) return 'attach-file';

      if (Array.isArray(file)) {
        if (file.length === 0) return 'attach-file';
        if (file.length === 1) file = file[0];
        else return 'folder';
      }

      const fileName = file.name || '';
      const extension = fileName.split('.').pop().toLowerCase();

      switch (extension) {
        case 'pdf':
          return 'picture-as-pdf';
        case 'doc':
        case 'docx':
          return 'description';
        case 'xls':
        case 'xlsx':
          return 'table-chart';
        case 'ppt':
        case 'pptx':
          return 'slideshow';
        case 'jpg':
        case 'jpeg':
        case 'png':
        case 'gif':
        case 'bmp':
          return 'image';
        case 'mp4':
        case 'mov':
        case 'avi':
        case 'mkv':
          return 'videocam';
        case 'mp3':
        case 'wav':
        case 'ogg':
          return 'audiotrack';
        case 'zip':
        case 'rar':
        case '7z':
          return 'folder-zip';
        default:
          return 'insert-drive-file';
      }
    };

    return (
      <View style={[styles.container, styleView, {marginTop: marginTop}]}>
        {title && <Text style={styles.title}>{title}</Text>}
        <FloatingFileUpload
          selectedFile={selectedFile}
          onFileSelect={onFileSelect}
          placeholder={placeholder}
          errorMessage={errorMessage}
          isShowIcon={isShowIcon}
          icon={icon}
          iconPress={iconPress}
          isShowIconLeft={isShowIconLeft}
          iconLeft={iconLeft}
          iconPressLeft={iconPressLeft}
          borderColor={borderColor}
          backgroundColor={bgColor}
          style={[styles.input, style]}
          fileTypes={fileTypes}
          maxFileSize={maxFileSize}
          allowMultiple={allowMultiple}
          isLoading={isLoading}
        />

        {/* File name display below the component - only show when a file is selected */}
        {showFileNameBelow && selectedFile && (
          <View style={styles.fileNameContainer}>
            <MaterialIcons
              name={
                selectedFile
                  ? allowMultiple &&
                    Array.isArray(selectedFile) &&
                    selectedFile.length > 1
                    ? 'folder'
                    : getFileIcon(selectedFile)
                  : 'attach-file'
              }
              size={16}
              color={theme.primary}
              style={styles.fileNameIcon}
            />
            <Text
              style={styles.fileNameText}
              numberOfLines={1}
              ellipsizeMode="middle">
              {getFileNameText()}
            </Text>
          </View>
        )}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  title: {
    marginBottom: scale(8),
    fontSize: scale.font(16),
    fontWeight: '600',
    fontFamily: 'Mulish-SemiBold',
  },
  input: {
    marginTop: 0,
  },
  fileNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: scale(8),
    paddingHorizontal: scale(4),
  },
  fileNameIcon: {
    marginRight: scale(6),
  },
  fileNameText: {
    fontSize: scale.font(14),
    fontFamily: 'Mulish-SemiBold',
    color: '#333',
    flex: 1,
  },
});

export default FloatingFileUploadApp;
