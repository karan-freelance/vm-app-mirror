import { useTheme } from '../../configs/Theme';
import React from 'react';
import {
  ScrollView as DefaultScrollView,
  ViewStyle,
  PressableStateCallbackType,
  ScrollViewProps,
  ColorValue,
} from 'react-native';

const Content = (props) => {
  const { theme } = useTheme();
  return (
    <DefaultScrollView
      horizontal={props.horizontal}
      contentContainerStyle={props.contentContainerStyle}
      bounces
      style={[
        { backgroundColor: props.backgroundColor || theme.background },
        props.style,
      ]}
    >
      {props.children}
    </DefaultScrollView>
  );
};
export default Content;
