import React, {useMemo} from 'react';
import {View, TouchableOpacity, Image, StyleSheet} from 'react-native';
import DocumentPicker from 'react-native-document-picker';
import Feather from 'react-native-vector-icons/Feather';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import Text from '@components/Text';

const isImage = f => {
  if (!f?.type && f?.name) {
    const ext = f.name.split('.').pop()?.toLowerCase();
    return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'bmp'].includes(
      ext || '',
    );
  }
  return (f?.type || '').startsWith('image/');
};

const normalize = (files = []) => {
  return files.map(it => ({
    uri: it.uri,
    name: it.name,
    type: it.type,
    size: it.size,
  }));
};

const FileUpload = ({
  title = 'Upload file',
  mode = 'single',
  value = null,
  onChange,
  accept,
  maxFiles,
  maxSizeMB,
  buttonText,
  errorText,
  disabled,
  dashed = true,
  style,
  showList = true,
}) => {
  const files = useMemo(() => {
    if (mode === 'multiple') return Array.isArray(value) ? value : [];
    return value && !Array.isArray(value) ? [value] : [];
  }, [value, mode]);

  const first = files[0];

  const handlePick = async () => {
    if (disabled) return;
    try {
      const res = await DocumentPicker.pick({
        type:
          accept && accept.length ? accept : [DocumentPicker.types.allFiles],
        allowMultiSelection: mode === 'multiple',
        copyTo: 'documentDirectory',
      });

      let picked = normalize(res);

      if (maxSizeMB && maxSizeMB > 0) {
        const maxBytes = maxSizeMB * 1024 * 1024;
        picked = picked.filter(f => (f.size ?? 0) <= maxBytes);
      }

      if (mode === 'single') {
        onChange?.(picked[0] || null);
      } else {
        const current = Array.isArray(value) ? value : [];
        const merged = [...current, ...picked];
        const limited =
          typeof maxFiles === 'number' ? merged.slice(0, maxFiles) : merged;
        onChange?.(limited);
      }
    } catch (err) {
      if (DocumentPicker.isCancel(err)) return;
    }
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
        onPress={handlePick}
        activeOpacity={0.8}
        style={[
          styles.button,
          dashed && styles.dashed,
          disabled && styles.disabledBtn,
        ]}>
        <Feather name="upload" size={20} color={Colors.LogoColor} />
        <Text style={styles.buttonText}>
          {buttonText || (files.length ? 'Select another file' : title)}
        </Text>
      </TouchableOpacity>

      {first && isImage(first) && (
        <Image source={{uri: first.uri}} style={styles.preview} />
      )}

      {showList && files.length > 0 && (
        <View style={styles.list}>
          {files.map((f, idx) => (
            <View key={idx} style={styles.item}>
              <Feather
                name={isImage(f) ? 'image' : 'file'}
                size={16}
                color={Colors.LogoColor}
              />
              <Text numberOfLines={1} style={styles.itemName}>
                {f.name}
              </Text>
              <TouchableOpacity
                onPress={() => removeAt(idx)}
                style={styles.remove}>
                <Feather name="x" size={14} color={Colors.White} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {!!errorText && <Text style={styles.error}>{errorText}</Text>}
    </View>
  );
};

export default FileUpload;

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
  preview: {
    width: scale(80),
    height: scale(80),
    borderRadius: scale(6),
    marginTop: scale(10),
    alignSelf: 'center',
  },
  list: {marginTop: scale(8)},
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.White,
    borderRadius: scale(8),
    paddingVertical: scale(10),
    paddingHorizontal: scale(12),
    marginTop: scale(6),
    borderLeftWidth: 3,
    borderLeftColor: Colors.LogoColor,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  itemName: {flex: 1, marginLeft: scale(8)},
  remove: {
    backgroundColor: Colors.LogoColor,
    borderRadius: scale(10),
    paddingVertical: scale(4),
    paddingHorizontal: scale(6),
    marginLeft: scale(6),
  },
  error: {
    color: Colors.Red,
    fontSize: scale.font(12),
    marginTop: scale(6),
    marginLeft: scale(4),
  },
});
