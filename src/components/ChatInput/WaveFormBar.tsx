import React, {useEffect, useRef} from 'react';
import {Animated, Easing, StyleSheet} from 'react-native';
import scale from '@utils/scale';
import Colors from '@configs/Colors';

interface WaveFormBarProps {
  delay: number;
  compact?: boolean;
}

export const WaveFormBar = ({delay, compact}: WaveFormBarProps) => {
  const animation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const randomDuration = () => 300 + Math.random() * 400;

    const animate = () => {
      Animated.sequence([
        Animated.timing(animation, {
          toValue: 1,
          duration: randomDuration(),
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
          delay,
        }),
        Animated.timing(animation, {
          toValue: 0.1,
          duration: randomDuration(),
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]).start(({finished}) => {
        if (finished) animate();
      });
    };

    animate();

    return () => {
      animation.stopAnimation();
    };
  }, [animation, delay]);

  return (
    <Animated.View
      style={[
        styles.bar,
        compact && styles.barCompact,
        {
          transform: [
            {
              scaleY: animation.interpolate({
                inputRange: [0, 1],
                outputRange: [0.15, 1],
              }),
            },
          ],
          opacity: animation.interpolate({
            inputRange: [0, 1],
            outputRange: [0.5, 1],
          }),
        },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  bar: {
    width: scale(4),
    height: scale(28),
    borderRadius: scale(4),
    backgroundColor: Colors.LogoColor,
  },
  barCompact: {
    height: scale(22),
    width: scale(3),
  },
});
