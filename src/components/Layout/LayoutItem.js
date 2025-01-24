import { useTheme } from '../../configs/Theme';
import React from 'react';
import { View as DefaultView } from 'react-native';

const LayoutItem = ({ children, style }) => {
  const { theme } = useTheme();
  return (
    <DefaultView style={[{ backgroundColor: theme.modalColor }, style]}>
      {children}
    </DefaultView>
  );
};
export default LayoutItem;
