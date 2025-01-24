import { useTheme } from '../../configs/Theme';
import React from 'react';
import { View as DefaultView } from 'react-native';

const Line = (props) => {
  const { theme } = useTheme();
  return (
    <DefaultView
      style={[
        {
          height: 1,
          backgroundColor: theme.lineColor,
        },
        props.style,
      ]}
    >
      {props.children}
    </DefaultView>
  );
};
export default Line;
