import { Animated, Easing } from 'react-native';

export function runTiming(initialValue, toValue, duration = 200) {
  const animatedValue = new Animated.Value(initialValue);

  Animated.timing(animatedValue, {
    toValue: toValue,
    duration: duration,
    easing: Easing.inOut(Easing.ease),
    useNativeDriver: true, // Make sure to set this to true for better performance
  }).start();

  return animatedValue;
}
