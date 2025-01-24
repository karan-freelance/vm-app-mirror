import React, { memo, useMemo, useRef } from 'react';
import { View, Animated, PanResponder, StyleSheet, Dimensions } from 'react-native';
import Theme from '../../style/Theme';
import { getBottomSpace } from 'react-native-iphone-x-helper';
import { Colors } from '../../configs';

const { width } = Dimensions.get('window');

const BottomSheet = memo(({ maxHeight, children }) => {
  const translateY = useRef(new Animated.Value(maxHeight + getBottomSpace() + 28)).current;
  const offsetY = useRef(0).current;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dy) > 5,
        onPanResponderMove: Animated.event([null, { dy: translateY }], { useNativeDriver: false }),
        onPanResponderRelease: (_, { dy, vy }) => {
          const threshold = maxHeight / 2;
          let toValue = dy < threshold || vy < 0 ? -maxHeight - getBottomSpace() - 28 : 0;
          
          Animated.spring(translateY, {
            toValue,
            useNativeDriver: true,
            bounciness: 5,
          }).start(() => {
            offsetY = toValue;
          });
        },
      }),
    [maxHeight, translateY, offsetY]
  );

  const animatedStyles = {
    transform: [{ translateY: Animated.add(offsetY, translateY) }],
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.sheetContainer, animatedStyles]}>
        <View style={styles.handleContainer}>
          <View style={styles.handle} />
        </View>
        <View style={styles.contentContainer}>{children}</View>
      </Animated.View>
    </View>
  );
});

export default BottomSheet;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  sheetContainer: {
    position: 'absolute',
    bottom: getBottomSpace(),
    left: 0,
    right: 0,
    backgroundColor: Colors.BottomSheetColor,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  handleContainer: {
    height: 28,
    width,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.White,
    marginTop: 12,
  },
  contentContainer: {
    width: '100%',
    paddingBottom: getBottomSpace(),
  },
});
