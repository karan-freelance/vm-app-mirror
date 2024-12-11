import { useTheme } from '../../configs/Theme';
import React from 'react';
import { View as DefaultView } from 'react-native';

const Container = (props) => {
  const { theme } = useTheme();
  return (
    <DefaultView style={[{ backgroundColor: theme.background }, props.style]}>
      {props.children}
    </DefaultView>
  );
};
export default Container;
