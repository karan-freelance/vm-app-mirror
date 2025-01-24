import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { Colors } from '../../configs';

const ModalSlideBottom = ({ children, onClose }) => {
  const translateY = useRef(new Animated.Value(300)).current; // Initial position off-screen

  useEffect(() => {
    // Slide up animation when the modal is visible
    Animated.spring(translateY, {
      toValue: 0,
      useNativeDriver: true,
    }).start();

    return () => {
      // Slide down animation when the modal closes
      Animated.timing(translateY, {
        toValue: 300,
        duration: 300,
        useNativeDriver: true,
      }).start();
    };
  }, [translateY]);

  return (
    <Animated.View style={[styles.modal, { transform: [{ translateY }] }]}>
      <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} />
      <View style={styles.content}>{children}</View>
    </Animated.View>
  );
};

export default ModalSlideBottom;

const styles = StyleSheet.create({
  modal: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.BottomSheetColor,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  content: {
    padding: 16,
  },
});
