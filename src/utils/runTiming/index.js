import { Animated, Easing } from 'react-native';

export const runTiming = (initialValue, toValue = 1, duration = 400) => {
  const animatedValue = new Animated.Value(initialValue);

  Animated.timing(animatedValue, {
    toValue,
    duration,
    easing: Easing.linear,
    useNativeDriver: true, // This ensures smooth animations on the native thread
  }).start();

  return animatedValue;
};
