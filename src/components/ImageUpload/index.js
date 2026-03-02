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

const ImageUpload = ({
  title = 'Select Image',
  mode = 'single',
  value = null,
  onChange,
  buttonText,
  errorText,
  disabled,
  dashed = true,
  style,
  askSource = true,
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
    }));
    if (mode === 'single') {
      onChange?.(picked[0] || null);
    } else {
      onChange?.([...(Array.isArray(value) ? value : []), ...picked]);
    }
  };

  const pickFromGallery = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        selectionLimit: mode === 'single' ? 1 : 0,
        includeBase64: false,
      },
      res => {
        if (res?.didCancel || !res?.assets) return;
        handlePickedAssets(res.assets);
      },
    );
  };

  const pickFromCamera = () => {
    launchCamera(
      {mediaType: 'photo', saveToPhotos: true, includeBase64: false},
      res => {
        if (res?.didCancel || !res?.assets) return;
        // Camera → ek photo; multiple mode hoy to append kari daiye
        handlePickedAssets(res.assets);
      },
    );
  };

  const onPressUpload = () => {
    if (disabled) return;
    if (!askSource) {
      // direct gallery
      pickFromGallery();
      return;
    }
    // Simple cross-platform chooser
    Alert.alert(
      'Upload Photo',
      'Choose source',
      [
        {text: 'Camera', onPress: pickFromCamera},
        {text: 'Gallery', onPress: pickFromGallery},
        {text: 'Cancel', style: 'cancel'},
      ],
      {cancelable: true},
    );
  };

  const removeAt = idx => {
    if (mode === 'single') {
      onChange?.(null);
    } else {
      const arr = Array.isArray(value) ? [...value] : [];
      arr.splice(idx, 1);
      onChange?.(arr);
    }
  };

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
          {buttonText || (files.length ? 'Add more images' : title)}
        </Text>
      </TouchableOpacity>

      {mode === 'single' && files[0] && (
        <View style={styles.singleWrapper}>
          <Image source={{uri: files[0].uri}} style={styles.preview} />
          <TouchableOpacity
            style={styles.removeSingle}
            onPress={() => removeAt(0)}>
            <Feather name="x" size={18} color={Colors.White} />
          </TouchableOpacity>
        </View>
      )}

      {mode === 'multiple' && files.length > 0 && (
        <ScrollView horizontal style={{marginTop: 10}}>
          {files.map((f, idx) => (
            <View key={idx} style={styles.thumbWrapper}>
              <Image source={{uri: f.uri}} style={styles.thumb} />
              <TouchableOpacity
                style={styles.remove}
                onPress={() => removeAt(idx)}>
                <Feather name="x" size={14} color={Colors.White} />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}

      {!!errorText && <Text style={styles.error}>{errorText}</Text>}
    </View>
  );
};

export default ImageUpload;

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
  singleWrapper: {marginTop: 10, alignSelf: 'center', position: 'relative'},
  preview: {width: 120, height: 120, borderRadius: 8},
  removeSingle: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: Colors.LogoColor,
    borderRadius: 15,
    padding: 5,
  },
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
  error: {
    color: Colors.Red,
    fontSize: scale.font(12),
    marginTop: 6,
    marginLeft: 4,
  },
});
