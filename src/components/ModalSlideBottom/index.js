import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, Constants } from '@configs';
import { useTheme } from '@configs/Theme';

const ModalSlideBottom = (props) => {
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={props.onClose}
        activeOpacity={1}
        style={StyleSheet.absoluteFillObject}
      />
      <View
        style={[
          styles.modal,
          props.style,
          {
            backgroundColor: theme.modalColor,
            marginHorizontal: props.marginHorizontal,
          },
        ]}
      >
        <View style={styles.buttonSlider} />
        {props.children}
      </View>
    </View>
  );
};

export default ModalSlideBottom;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.ModalBackground,
    justifyContent: 'flex-end',
  },
  modal: {
    position: 'absolute',
    bottom: -Constants.height,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  buttonSlider: {
    width: 48,
    height: 6,
    backgroundColor: Colors.Platinum,
    marginTop: 12,
    borderRadius: 3,
    alignSelf: 'center',
  },
});
