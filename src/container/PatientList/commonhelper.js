// utils/menuUtils.js

import {Dimensions} from 'react-native';

export const handleMenuPress = (
  menuButtonRefs,
  index,
  setMenuPosition,
  setSelectedPatient,
  setMenuVisible,
  patient,
) => {
  if (menuButtonRefs.current[index]) {
    menuButtonRefs.current[index].measure(
      (x, y, width, height, pageX, pageY) => {
        const screenHeight = Dimensions.get('window').height;
        const menuHeight = 280;
        const buttonHeight = height;
        const margin = 8;

        let top;

        if (pageY + buttonHeight + menuHeight + margin > screenHeight) {
          top = pageY - menuHeight - margin;
        } else {
          top = pageY + buttonHeight + margin;
        }

        if (top < margin) {
          top = margin;
        }
        setMenuPosition({top, right: 20});
        setSelectedPatient(patient);
        setMenuVisible(true);
      },
    );
  }
};
