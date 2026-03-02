'use client';

import {useState, useRef, useEffect} from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Animated,
  Platform,
  ActivityIndicator,
} from 'react-native';
import {Colors} from '@configs';
import Theme from '@style/Theme';
import {useTheme} from '@configs/Theme';
import PropTypes from 'prop-types';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import DocumentPicker from 'react-native-document-picker';
import scale from '@utils/scale';

const FloatingFileUpload = ({
  selectedFile,
  onFileSelect,
  placeholder,
  containerStyle,
  style,
  buttonStyle,
  errorMessage,
  isShowIcon,
  icon,
  iconStyle,
  iconPress,
  isShowIconLeft,
  iconLeft,
  iconPressLeft,
  borderColor,
  backgroundColor,
  fileTypes = [DocumentPicker.types.allFiles],
  maxFileSize, // in bytes
  allowMultiple = false,
  isLoading = false,
}) => {
  const {theme} = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const animatedValue = useRef(
    new Animated.Value(selectedFile ? 1 : 0),
  ).current;

  // Use the provided backgroundColor or fall back to theme background
  const bgColor =
    backgroundColor || theme.backgroundItem || theme.background || '#F8F9FA';

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: isFocused || selectedFile ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isFocused, selectedFile, animatedValue]);

  useEffect(() => {
    // Update animation when selectedFile changes
    if (selectedFile) {
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
  }, [selectedFile]);

  // Platform-specific position adjustments
  const labelPosition = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange:
      Platform.OS === 'ios' ? [scale(12), scale(-9)] : [scale(12), scale(-9)],
  });

  const labelSize = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [scale.font(16), scale.font(12)],
  });

  // Fixed color handling - no interpolation for colors
  const getLabelColor = () => {
    if (errorMessage) return Colors.Red;
    if (isFocused) return theme.primary;
    return Colors.GrayBlue;
  };

  const getBorderColor = () => {
    if (errorMessage) return Colors.Red;
    if (isFocused) return theme.primary;
    return borderColor || theme.lineColor;
  };

  const handleFilePick = async () => {
    try {
      setIsFocused(true);
      const results = await DocumentPicker.pick({
        type: fileTypes,
        allowMultiple,
      });

      // Handle file size validation if maxFileSize is provided
      if (maxFileSize) {
        const isValidSize = allowMultiple
          ? results.every(file => file.size <= maxFileSize)
          : results[0].size <= maxFileSize;

        if (!isValidSize) {
          setIsFocused(false);
          onFileSelect(
            null,
            new Error('File size exceeds the maximum allowed size'),
          );
          return;
        }
      }
      // console.log('FilePicker opened & result:', results);
      onFileSelect(allowMultiple ? results : results[0]);
      setIsFocused(false);
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        // User cancelled the picker
        setIsFocused(false);
      } else {
        // Error occurred
        onFileSelect(null, err);
        setIsFocused(false);
      }
    }
  };

  const handleClearFile = () => {
    onFileSelect(null);
  };

  // Get file icon based on file type
  const getFileIcon = file => {
    if (!file) return 'attach-file';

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

  // Get file details for display
  const getFileDetails = () => {
    if (!selectedFile) return null;

    if (allowMultiple && Array.isArray(selectedFile)) {
      if (selectedFile.length === 0) return null;
      if (selectedFile.length === 1) {
        const file = selectedFile[0];
        return {
          name: file?.name || file?.uri?.split('/').pop() || 'Unnamed file',
          icon: getFileIcon(file),
        };
      }
      return {
        name: `${selectedFile.length} files selected`,
        icon: 'folder',
      };
    }

    return {
      name:
        selectedFile?.name ||
        selectedFile?.uri?.split('/').pop() ||
        'Unnamed file',
      icon: getFileIcon(selectedFile),
    };
  };

  const fileDetails = getFileDetails();

  return (
    <View style={[styles.container, containerStyle]}>
      <View
        style={[
          styles.inputContainer,
          {
            borderColor: getBorderColor(),
            backgroundColor: bgColor,
          },
          style,
          // iOS-specific border adjustments
          Platform.OS === 'ios' && {
            borderWidth: StyleSheet.hairlineWidth * 2,
          },
        ]}>
        {/* Floating Label */}
        <Animated.View
          style={[
            styles.labelContainer,
            {
              top: labelPosition,
              zIndex: 2,
              // iOS-specific label container adjustments
              ...Platform.select({
                ios: {
                  left: scale(10),
                },
              }),
            },
          ]}>
          <Animated.Text
            style={[
              styles.label,
              {
                fontSize: labelSize,
                color: getLabelColor(),
                backgroundColor: bgColor,
                // iOS-specific label padding
                ...Platform.select({
                  ios: {
                    paddingHorizontal: scale(5),
                  },
                  android: {
                    paddingHorizontal: scale(4),
                  },
                }),
              },
            ]}>
            {placeholder}
          </Animated.Text>
        </Animated.View>

        {isShowIconLeft && !!iconLeft ? (
          <TouchableOpacity
            style={styles.iconLeftView}
            onPress={iconPressLeft}
            disabled={!iconPressLeft}>
            {iconLeft}
          </TouchableOpacity>
        ) : (
          <View style={styles.iconLeftView}>
            <MaterialIcons
              name={fileDetails ? fileDetails.icon : 'attach-file'}
              size={scale.font(20)}
              color={fileDetails ? theme.primary : Colors.GrayBlue}
            />
          </View>
        )}

        <TouchableOpacity
          style={[styles.button, buttonStyle]}
          onPress={handleFilePick}
          activeOpacity={0.7}
          disabled={isLoading}>
          <Text
            style={[
              styles.buttonText,
              {
                color: selectedFile ? theme.text : Colors.GrayBlue,
              },
            ]}
            numberOfLines={1}
            ellipsizeMode="middle">
            {fileDetails ? fileDetails.name : 'Select file'}
          </Text>
        </TouchableOpacity>

        {isLoading ? (
          <View style={styles.iconView}>
            <ActivityIndicator size="small" color={theme.primary} />
          </View>
        ) : selectedFile ? (
          <TouchableOpacity style={styles.iconView} onPress={handleClearFile}>
            <MaterialIcons
              name="close"
              size={scale.font(20)}
              color={Colors.GrayBlue}
            />
          </TouchableOpacity>
        ) : isShowIcon && !!icon ? (
          <TouchableOpacity
            style={[styles.iconView, iconStyle]}
            onPress={iconPress || handleFilePick}
            disabled={!iconPress && !handleFilePick}>
            {icon}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.iconView} onPress={handleFilePick}>
            <MaterialIcons
              name="file-upload"
              size={scale.font(20)}
              color={Colors.GrayBlue}
            />
          </TouchableOpacity>
        )}
      </View>

      {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
    </View>
  );
};

FloatingFileUpload.propTypes = {
  selectedFile: PropTypes.oneOfType([
    PropTypes.object,
    PropTypes.arrayOf(PropTypes.object),
  ]),
  onFileSelect: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  containerStyle: PropTypes.object,
  style: PropTypes.object,
  buttonStyle: PropTypes.object,
  errorMessage: PropTypes.string,
  isShowIcon: PropTypes.bool,
  icon: PropTypes.node,
  iconStyle: PropTypes.object,
  iconPress: PropTypes.func,
  isShowIconLeft: PropTypes.bool,
  iconLeft: PropTypes.node,
  iconPressLeft: PropTypes.func,
  borderColor: PropTypes.string,
  backgroundColor: PropTypes.string,
  fileTypes: PropTypes.array,
  maxFileSize: PropTypes.number,
  allowMultiple: PropTypes.bool,
  isLoading: PropTypes.bool,
};

FloatingFileUpload.defaultProps = {
  selectedFile: null,
  placeholder: 'Select File',
  isShowIcon: false,
  isShowIconLeft: false,
  allowMultiple: false,
  isLoading: false,
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  inputContainer: {
    height: scale(46),
    justifyContent: 'center',
    borderRadius: scale(8),
    borderWidth: scale(1),
    ...Theme.flexRow,
    paddingRight: scale(16),
    paddingLeft: 0,
  },
  labelContainer: {
    position: 'absolute',
    left: scale(12),
    paddingHorizontal: scale(4),
    backgroundColor: 'transparent',
  },
  label: {
    fontFamily: 'Mulish-SemiBold',
  },
  button: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: scale.font(15),
    fontFamily: 'Mulish-SemiBold',
  },
  iconView: {
    width: scale(24),
    height: scale(24),
    ...Theme.center,
  },
  iconLeftView: {
    width: scale(24),
    height: scale(24),
    ...Theme.center,
    marginLeft: scale(16),
    marginRight: scale(8),
  },
  errorText: {
    marginTop: scale(4),
    fontSize: scale.font(12),
    color: Colors.Red,
    fontFamily: 'Mulish-Regular',
  },
});

export default FloatingFileUpload;
