import { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, Animated } from 'react-native';

export const useKeyboardShowTranslation = (doneButtonHeight) => {
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  const _keyboardWillShow = (e) => {
    const height = e.endCoordinates.height;
    setKeyboardHeight(height);
    Animated.timing(translateY, {
      toValue: -height - (doneButtonHeight || 0),
      duration: e.duration || 250,
      useNativeDriver: true,
    }).start();
    Animated.timing(opacity, {
      toValue: 0,
      duration: e.duration || 250,
      useNativeDriver: true,
    }).start();
  };

  const _keyboardWillHide = (e) => {
    Animated.timing(translateY, {
      toValue: 0,
      duration: e.duration || 250,
      useNativeDriver: true,
    }).start();
    Animated.timing(opacity, {
      toValue: 1,
      duration: e.duration || 250,
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    const action = Platform.OS === 'ios' ? 'Will' : 'Did';
    const keyboardShowListener = Keyboard.addListener(`keyboard${action}Show`, _keyboardWillShow);
    const keyboardHideListener = Keyboard.addListener(`keyboard${action}Hide`, _keyboardWillHide);

    return () => {
      keyboardShowListener.remove();
      keyboardHideListener.remove();
    };
  }, []);

  const animatedStyle = {
    transform: [{ translateY }],
  };

  const opacityStyle = {
    opacity,
  };

  return {
    translateY,
    animatedStyle,
    opacity,
    opacityStyle,
  };
};
