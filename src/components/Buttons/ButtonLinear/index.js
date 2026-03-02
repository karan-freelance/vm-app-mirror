import React from 'react';
import {Platform, StyleSheet, TouchableOpacity, ViewStyle} from 'react-native';
import Theme from '../../../style/Theme';
import {Colors} from '../../../configs';
import ButtonBorder from '../ButtonBorder';
import LinearColors from '../../LinearColors';
import Text from '../../Text';
import scale from '@utils/scale';

const ButtonLinear = ({
  title,
  style,
  onPress,
  children,
  styleButton,
  leftChildren,
  disabled,
  colors,
  width,
  marginBottom,
  marginTop,
  height,
  white,
}) => {
  if (disabled) {
    return (
      <TouchableOpacity
        style={[
          styleButton,
          Platform.OS === 'ios' && {alignSelf: 'center', width: '100%'},
        ]}
        activeOpacity={0.54}>
        <LinearColors
          style={{...styles.container, ...style}}
          vertical
          locations={[0, 0.75]}
          colors={colors || [Colors.LogoColor2, Colors.LogoColor2]}>
          {leftChildren}
          <Text marginLeft={8} white={white} type="H5" bold>
            {title}
          </Text>
          {children}
        </LinearColors>
      </TouchableOpacity>
    );
  }
  return (
    <TouchableOpacity
      style={[
        styleButton,
        Platform.OS === 'ios' && {alignSelf: 'center', width: '100%'},
      ]}
      activeOpacity={0.54}
      onPress={onPress}>
      <LinearColors
        style={{...styles.container, ...style}}
        vertical
        locations={[0, 0.75]}
        colors={colors || [Colors.LogoColor, Colors.LogoColor]}>
        {leftChildren}
        <Text marginLeft={8} white={white} type="H5" bold>
          {title}
        </Text>
        {children}
      </LinearColors>
    </TouchableOpacity>
  );
};

export default ButtonLinear;

const styles = StyleSheet.create({
  container: {
    height: scale(50),
    borderRadius: scale(12),
    ...Theme.flexRowCenter,
    width: 'auto',
  },
});
