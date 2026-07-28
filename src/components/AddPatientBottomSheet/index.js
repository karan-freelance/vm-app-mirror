import React, {
  forwardRef,
  memo,
  useCallback,
  useImperativeHandle,
  useRef,
} from 'react';
import {StyleSheet, TouchableOpacity, View} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import AppBottomSheet from '@components/AppBottomSheet';
import Text from '@components/Text';
import {Colors} from '@configs';
import scale from '@utils/scale';

const ICON_BG = '#E8F5EC';

const OptionRow = memo(({icon, title, subtitle, onPress}) => (
  <TouchableOpacity
    style={styles.optionRow}
    activeOpacity={0.7}
    onPress={onPress}>
    <View style={styles.iconCircle}>
      <Feather name={icon} size={scale(20)} color={Colors.LogoColor} />
    </View>
    <View style={styles.optionText}>
      <Text size={15} bold style={styles.optionTitle}>
        {title}
      </Text>
      <Text size={13} style={styles.optionSubtitle}>
        {subtitle}
      </Text>
    </View>
    <Feather name="chevron-right" size={scale(20)} color="#B0B0B0" />
  </TouchableOpacity>
));

const AddPatientBottomSheet = memo(
  forwardRef(({onUploadDocument, onEnterManually}, ref) => {
    const sheetRef = useRef(null);

    useImperativeHandle(ref, () => ({
      present: () => sheetRef.current?.present(),
      dismiss: () => sheetRef.current?.dismiss(),
    }));

    const handleUploadDocument = useCallback(() => {
      sheetRef.current?.dismiss();
      onUploadDocument?.();
    }, [onUploadDocument]);

    const handleEnterManually = useCallback(() => {
      sheetRef.current?.dismiss();
      onEnterManually?.();
    }, [onEnterManually]);

    const handleCancel = useCallback(() => {
      sheetRef.current?.dismiss();
    }, []);

    return (
      <AppBottomSheet ref={sheetRef} title="Add Patient">
        <OptionRow
          icon="file-text"
          title="Upload Document"
          subtitle="Automatically fill patient details using OCR"
          onPress={handleUploadDocument}
        />
        <OptionRow
          icon="edit-2"
          title="Enter Manually"
          subtitle="Fill patient information yourself"
          onPress={handleEnterManually}
        />
        <TouchableOpacity
          style={styles.cancelButton}
          activeOpacity={0.7}
          onPress={handleCancel}>
          <Text size={15} medium center style={styles.cancelText}>
            Cancel
          </Text>
        </TouchableOpacity>
      </AppBottomSheet>
    );
  }),
);

const styles = StyleSheet.create({
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: scale(12),
    paddingVertical: scale(14),
    paddingHorizontal: scale(14),
    marginBottom: scale(12),
  },
  iconCircle: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(22),
    backgroundColor: ICON_BG,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(12),
  },
  optionText: {
    flex: 1,
    marginRight: scale(8),
  },
  optionTitle: {
    color: Colors.LogoColor,
    marginBottom: scale(2),
  },
  optionSubtitle: {
    color: '#8A8A8A',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: scale(12),
    paddingVertical: scale(14),
    marginTop: scale(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: '#555555',
  },
});

export default AddPatientBottomSheet;
