// src/hooks/useModalAnimation.js
import { useState, useCallback } from 'react';

const useModalAnimation = () => {
  const [visible, setVisible] = useState(false);

  const open = useCallback(() => {
    setVisible(true);
  }, []);

  const close = useCallback(() => {
    setVisible(false);
  }, []);

  return {
    open,
    close,
    visible,
  };
};

export default useModalAnimation;
