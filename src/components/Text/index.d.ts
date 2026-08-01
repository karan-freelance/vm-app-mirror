import {ReactNode} from 'react';
import {ColorValue, StyleProp, TextProps as RNTextProps, TextStyle} from 'react-native';

export type TextType = 'H1' | 'H2' | 'H3' | 'H4' | 'H5' | 'H6' | 'Body' | 'Label' | 'P6';

export interface TextProps extends Omit<RNTextProps, 'style'> {
  bold?: boolean;
  semiBold?: boolean;
  medium?: boolean;
  regular?: boolean;
  left?: boolean;
  right?: boolean;
  center?: boolean;
  color?: ColorValue;
  size?: number;
  style?: StyleProp<TextStyle>;
  hilight?: boolean;
  ucfirst?: boolean;
  uppercase?: boolean;
  lowercase?: boolean;
  children?: ReactNode;
  onPress?: () => void;
  numberOfLines?: number;
  type?: TextType;
  oswald?: boolean;
  mulish?: boolean;
  white?: boolean;
  blueLight?: boolean;
  black?: boolean;
  placeholder?: boolean;
  darkJungGreen?: boolean;
  LogoColor?: boolean;
  lineHeight?: number;
  textDecorationLine?: TextStyle['textDecorationLine'];
  marginTop?: number;
  marginLeft?: number;
  marginRight?: number;
  marginBottom?: number;
  marginHorizontal?: number;
  marginVertical?: number;
  maxWidth?: number | string;
}

declare const Text: (props: TextProps) => JSX.Element;

export default Text;
