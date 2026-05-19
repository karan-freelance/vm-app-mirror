import React from 'react';
import {Animated, StyleSheet, TouchableOpacity} from 'react-native';
import scale from '@utils/scale';
import Colors from '@configs/Colors';
import Feather from 'react-native-vector-icons/Feather';

type IconName = 'mic' | 'stop-circle' | 'send';

interface ActionButtonProps {
  icon: IconName;
  animatedStyle: object;
  onPress: () => void;
}

export const ActionButton = ({
  icon,
  animatedStyle,
  onPress,
}: ActionButtonProps) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.touch}>
    <Animated.View style={animatedStyle}>
      <Feather name={icon} size={scale.font(20)} color={Colors.MintWhite} />
    </Animated.View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  touch: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
