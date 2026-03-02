import React, {useMemo} from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {launchImageLibrary, launchCamera} from 'react-native-image-picker';
import Feather from 'react-native-vector-icons/Feather';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';

const MediaUpload = ({
  title = 'Select',
  mode = 'single',
  value = null,
  onChange,
  buttonText,
  errorText,
  disabled,
  dashed = true,
  style,
  askSource = true,
  mediaType = 'image', // 'image' | 'video' | 'mixed' | 'file'
  accept,
  useVideoPreview = false,
}) => {
  const files = useMemo(() => {
    if (mode === 'multiple') return Array.isArray(value) ? value : [];
    return value && !Array.isArray(value) ? [value] : [];
  }, [value, mode]);

  const handlePickedAssets = assets => {
    if (!assets || assets.length === 0) return;
    const picked = assets.map(a => ({
      uri: a.uri,
      name: a.fileName,
      type: a.type,
      size: a.fileSize,
      duration: a.duration, // videos only
    }));
    if (mode === 'single') {
      onChange?.(picked[0] || null);
    } else {
      onChange?.([...(Array.isArray(value) ? value : []), ...picked]);
    }
  };

  const openLibrary = () => {
    if (mediaType === 'file') return pickDocument();

    const map = {image: 'photo', video: 'video', mixed: 'mixed'};
    const pickerMediaType = map[mediaType] || 'photo';

    launchImageLibrary(
      {
        mediaType: pickerMediaType,
        selectionLimit: mode === 'single' ? 1 : 0,
        includeBase64: false,
        videoQuality: 'high',
      },
      res => {
        if (res?.didCancel || !res?.assets) return;
        handlePickedAssets(res.assets);
      },
    );
  };

  const openCamera = () => {
    if (mediaType === 'file') return; // Camera not relevant for generic files

    const map = {image: 'photo', video: 'video', mixed: 'mixed'};
    const pickerMediaType = map[mediaType] || 'photo';

    launchCamera(
      {
        mediaType: pickerMediaType,
        saveToPhotos: true,
        includeBase64: false,
        videoQuality: 'high',
      },
      res => {
        if (res?.didCancel || !res?.assets) return;
        handlePickedAssets(res.assets);
      },
    );
  };

  const pickDocument = async () => {
    try {
      // Lazy import to avoid mandatory dependency for non-file usage
      const DocumentPicker = require('react-native-document-picker');
      const res = await DocumentPicker.pick({
        allowMultiSelection: mode !== 'single',
        type: accept?.length ? accept : [DocumentPicker.types.allFiles],
        presentationStyle: 'fullScreen',
      });

      const normalized = res.map(r => ({
        uri: r.uri,
        name: r.name,
        type: r.type,
        size: r.size,
      }));

      if (mode === 'single') onChange?.(normalized[0] || null);
      else onChange?.([...(Array.isArray(value) ? value : []), ...normalized]);
    } catch (err) {
      if (err?.code === 'DOCUMENT_PICKER_CANCELED') return;
      console.warn('DocumentPicker error', err);
    }
  };

  const onPressUpload = () => {
    if (disabled) return;
    if (mediaType === 'file') {
      // No camera for generic files
      openLibrary();
      return;
    }

    if (!askSource) {
      openLibrary();
      return;
    }

    Alert.alert(
      mediaType === 'video'
        ? 'Upload Video'
        : mediaType === 'mixed'
        ? 'Upload Media'
        : 'Upload Photo',
      'Choose source',
      [
        {text: 'Camera', onPress: openCamera},
        {text: 'Gallery', onPress: openLibrary},
        {text: 'Cancel', style: 'cancel'},
      ],
      {cancelable: true},
    );
  };

  const removeAt = idx => {
    if (mode === 'single') onChange?.(null);
    else {
      const arr = Array.isArray(value) ? [...value] : [];
      arr.splice(idx, 1);
      onChange?.(arr);
    }
  };

  const renderTile = (f, idx) => {
    const isImage = (f?.type || '').startsWith('image/');
    const isVideo = (f?.type || '').startsWith('video/');

    if (isImage) {
      return (
        <View key={idx} style={styles.thumbWrapper}>
          <Image source={{uri: f.uri}} style={styles.thumb} />
          <TouchableOpacity style={styles.remove} onPress={() => removeAt(idx)}>
            <Feather name="x" size={14} color={Colors.White} />
          </TouchableOpacity>
        </View>
      );
    }

    if (isVideo) {
      return (
        <View key={idx} style={[styles.thumbWrapper, styles.videoTile]}>
          <Feather
            name="video"
            size={18}
            color={Colors.White}
            style={styles.videoBadgeIcon}
          />
          {/* Optional inline preview
          {useVideoPreview && (
            <Video source={{uri: f.uri}} style={styles.videoPreview} resizeMode="cover" muted repeat />
          )} */}
          {!useVideoPreview && (
            <View style={styles.fileBadge}>
              <Feather name="play" size={16} color={Colors.White} />
              <Text style={styles.fileBadgeText} numberOfLines={1}>
                {f?.name || 'Video'}
              </Text>
            </View>
          )}
          <TouchableOpacity style={styles.remove} onPress={() => removeAt(idx)}>
            <Feather name="x" size={14} color={Colors.White} />
          </TouchableOpacity>
        </View>
      );
    }

    // Generic file
    return (
      <View key={idx} style={[styles.thumbWrapper, styles.fileTile]}>
        <Feather name="file" size={18} color={Colors.White} />
        <Text style={styles.fileName} numberOfLines={1}>
          {f?.name || 'File'}
        </Text>
        <TouchableOpacity style={styles.remove} onPress={() => removeAt(idx)}>
          <Feather name="x" size={14} color={Colors.White} />
        </TouchableOpacity>
      </View>
    );
  };

  const hasSingle = mode === 'single' && files[0];

  return (
    <View style={[styles.wrapper, style]}>
      <TouchableOpacity
        onPress={onPressUpload}
        activeOpacity={0.8}
        style={[
          styles.button,
          dashed && styles.dashed,
          disabled && styles.disabledBtn,
        ]}>
        <Feather name="upload" size={20} color={Colors.LogoColor} />
        <Text style={styles.buttonText}>
          {buttonText || (files.length ? 'Add more' : title || 'Select')}
        </Text>
      </TouchableOpacity>

      {hasSingle &&
        ((files[0]?.type || '').startsWith('image/') ? (
          <View style={styles.singleWrapper}>
            <Image source={{uri: files[0].uri}} style={styles.preview} />
            <TouchableOpacity
              style={styles.removeSingle}
              onPress={() => removeAt(0)}>
              <Feather name="x" size={18} color={Colors.White} />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.singleWrapper, styles.singleFileCard]}>
            <Feather
              name={
                (files[0]?.type || '').startsWith('video/') ? 'video' : 'file'
              }
              size={18}
              color={Colors.White}
            />
            <Text style={styles.singleFileText} numberOfLines={1}>
              {files[0]?.name || 'Selected'}
            </Text>
            <TouchableOpacity
              style={styles.removeSingle}
              onPress={() => removeAt(0)}>
              <Feather name="x" size={18} color={Colors.White} />
            </TouchableOpacity>
          </View>
        ))}

      {mode === 'multiple' && files.length > 0 && (
        <ScrollView horizontal style={{marginTop: 10}}>
          {files.map((f, idx) => renderTile(f, idx))}
        </ScrollView>
      )}

      {!!errorText && <Text style={styles.error}>{errorText}</Text>}
    </View>
  );
};

export default MediaUpload;

const styles = StyleSheet.create({
  wrapper: {marginTop: scale(8)},
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.LogoColor,
    borderRadius: scale(8),
    paddingVertical: scale(14),
    backgroundColor: Colors.White,
  },
  dashed: {borderStyle: 'dashed'},
  disabledBtn: {opacity: 0.6},
  buttonText: {
    marginLeft: scale(8),
    color: Colors.LogoColor,
    fontSize: scale.font(14),
    fontWeight: '500',
  },

  // Single
  singleWrapper: {marginTop: 10, alignSelf: 'center', position: 'relative'},
  preview: {width: 120, height: 120, borderRadius: 8},
  singleFileCard: {
    minWidth: 200,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: Colors.LogoColor,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  singleFileText: {
    color: Colors.White,
    fontSize: scale.font(12),
    marginLeft: 8,
    flexShrink: 1,
  },
  removeSingle: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: Colors.LogoColor,
    borderRadius: 15,
    padding: 5,
  },

  // Grid thumbs
  thumbWrapper: {position: 'relative', marginRight: 10},
  thumb: {width: 80, height: 80, borderRadius: 8},
  remove: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: Colors.LogoColor,
    borderRadius: 10,
    padding: 3,
  },

  // Video & file tiles
  videoTile: {
    width: 110,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#1f2937',
    justifyContent: 'flex-end',
    padding: 8,
  },
  fileTile: {
    width: 160,
    height: 60,
    borderRadius: 8,
    backgroundColor: Colors.LogoColor,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    gap: 8,
  },
  videoBadgeIcon: {position: 'absolute', top: 6, left: 6},
  videoPreview: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 8,
  },
  fileBadge: {flexDirection: 'row', alignItems: 'center', gap: 6},
  fileBadgeText: {color: Colors.White, fontSize: scale.font(12), maxWidth: 90},
  fileName: {
    color: Colors.White,
    fontSize: scale.font(12),
    flexShrink: 1,
    marginLeft: 8,
  },

  error: {
    color: Colors.Red,
    fontSize: scale.font(12),
    marginTop: 6,
    marginLeft: 4,
  },
});
