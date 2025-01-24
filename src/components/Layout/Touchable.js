import { useTheme } from '../../configs/Theme';
import React from 'react';
import { TouchableOpacity as DefaultTouchableOpacity } from 'react-native';

const Touchable = (props) => {
  const { theme } = useTheme();
  return (
    <DefaultTouchableOpacity
      activeOpacity={0.54}
      style={[
        { backgroundColor: props.backgroundColor || theme.backgroundItem },
        props.style,
      ]}
    >
      {props.children}
    </DefaultTouchableOpacity>
  );
};
export default Touchable;
