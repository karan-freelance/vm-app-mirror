import React, { memo } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import Text from '../Text';
import { useKeyboardShowTranslation } from '@hooks/useKeyboardShowTranslation';
import { Colors } from '../../configs';
import Theme from 'style/Theme';

const DoneButtonKeyboard = memo((props) => {
  const { doneButtonTranslate } = useKeyboardShowTranslation(72);

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ translateY: doneButtonTranslate }] },
      ]}
    >
      <TouchableOpacity style={styles.button} onPress={props.onPress}>
        <Text size={13} lineHeight={18} semibold color={Colors.WhiteSmoke}>
          Done
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
});

export default DoneButtonKeyboard;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: -60,
    right: 16,
  },
  button: {
    backgroundColor: Colors.GrayBlue,
    padding: 12,
    borderRadius: 4,
    ...Theme.center,
  },
});
