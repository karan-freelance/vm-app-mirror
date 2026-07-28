import React, {
  forwardRef,
  memo,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import {StyleSheet, View} from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import {getBottomSpace} from 'react-native-iphone-x-helper';
import Text from '@components/Text';
import scale from '@utils/scale';

const AppBottomSheet = memo(
  forwardRef(
    (
      {
        title,
        children,
        onDismiss,
        snapPoints: snapPointsProp,
        enableDynamicSizing = true,
      },
      ref,
    ) => {
      const bottomSheetRef = useRef(null);

      useImperativeHandle(ref, () => ({
        present: () => bottomSheetRef.current?.present(),
        dismiss: () => bottomSheetRef.current?.dismiss(),
      }));

      const snapPoints = useMemo(
        () => snapPointsProp || undefined,
        [snapPointsProp],
      );

      const renderBackdrop = useCallback(
        props => (
          <BottomSheetBackdrop
            {...props}
            disappearsOnIndex={-1}
            appearsOnIndex={0}
            opacity={0.45}
            pressBehavior="close"
          />
        ),
        [],
      );

      return (
        <BottomSheetModal
          ref={bottomSheetRef}
          snapPoints={snapPoints}
          enableDynamicSizing={enableDynamicSizing}
          enablePanDownToClose
          onDismiss={onDismiss}
          backdropComponent={renderBackdrop}
          handleComponent={null}
          backgroundStyle={styles.background}
          style={styles.sheet}>
          <BottomSheetView style={styles.content}>
            {title ? (
              <Text size={18} bold center style={styles.title}>
                {title}
              </Text>
            ) : null}
            <View>{children}</View>
          </BottomSheetView>
        </BottomSheetModal>
      );
    },
  ),
);

const styles = StyleSheet.create({
  sheet: {
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    overflow: 'hidden',
  },
  background: {
    backgroundColor: '#fff',
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
  },
  content: {
    paddingHorizontal: scale(20),
    paddingTop: scale(20),
    paddingBottom: getBottomSpace() + scale(16),
  },
  title: {
    marginBottom: scale(20),
    color: '#1E1F20',
  },
});

export default AppBottomSheet;
