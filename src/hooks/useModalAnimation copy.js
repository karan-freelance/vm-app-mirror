import { useState, useRef } from 'react';
import { Animated, Dimensions } from 'react-native';

const useModalAnimation = () => {
  const [visible, setVisible] = useState(false);
  const animation = useRef(new Animated.Value(0)).current; // For animation progress
  const { height } = Dimensions.get('window');

  const open = () => {
    setVisible(true);
    Animated.timing(animation, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  const close = () => {
    Animated.timing(animation, {
      toValue: 0,
      duration: 500,
      useNativeDriver: true,
    }).start(() => {
      setVisible(false);
    });
  };

  const animatedStyle = {
    transform: [
      {
        translateY: animation.interpolate({
          inputRange: [0, 1],
          outputRange: [height, 0],
          extrapolate: 'clamp',
        }),
      },
    ],
  };

  return {
    open,
    close,
    animatedStyle,
    visible,
  };
};

export default useModalAnimation;
