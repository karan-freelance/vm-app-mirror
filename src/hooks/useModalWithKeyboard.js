import { useCallback, useState, useRef, useEffect, useMemo } from 'react';
import { Animated, Easing, Platform, Keyboard } from 'react-native';
import { height } from '@configs/Const';

const useModalWithKeyboard = (initValue = false) => {
  const [visible, setValue] = useState(initValue);
  const translateY = useRef(new Animated.Value(height / 2)).current;

  const open = useCallback(() => {
    setValue(true);
  }, []);

  const toValue = useMemo(() => (Platform.OS === 'ios' ? -0 : 0), []);
  
  const close = useCallback(() => {
    Animated.timing(translateY, {
      toValue: height,
      duration: 300,
      useNativeDriver: true,
      easing: Easing.quad,
    }).start(() => {
      setValue(false);
    });
  }, [translateY]);

  const _keyboardWillHide = useCallback(() => {
    Animated.timing(translateY, {
      toValue: toValue,
      duration: 300,
      useNativeDriver: true,
      easing: Easing.quad,
    }).start();
  }, [toValue, translateY]);

  const _keyboardWillShow = useCallback(() => {}, []);

  const action = Platform.OS === 'ios' ? 'Will' : 'Did';

  useEffect(() => {
    if (visible) {
      Animated.timing(translateY, {
        toValue: toValue,
        duration: 300,
        useNativeDriver: true,
        easing: Easing.quad,
      }).start();
    }

    const keyboardHideListener = Keyboard.addListener(
      'keyboard' + action + 'Hide',
      _keyboardWillHide
    );
    const keyboardShowListener = Keyboard.addListener(
      'keyboard' + action + 'Show',
      _keyboardWillShow
    );

    // Cleanup function
    return () => {
      keyboardHideListener.remove();
      keyboardShowListener.remove();
    };
  }, [visible, toValue, _keyboardWillHide, _keyboardWillShow]);

  return {
    visible,
    translateY,
    open,
    close,
  };
};

export default useModalWithKeyboard;
