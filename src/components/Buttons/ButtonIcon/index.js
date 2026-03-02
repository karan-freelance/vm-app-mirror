import React, {memo, useCallback} from 'react';
import {StyleSheet, TouchableOpacity, Image} from 'react-native';
import {Colors} from '../../../configs';
import Theme from '../../../style/Theme';
import {SOURCE_ICON} from '../../../images';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import scale from '@utils/scale';
const ButtonIcon = memo(({icon, style, onPress, ...props}) => {
  const _onPress = useCallback(() => {
    onPress && onPress();
  }, [onPress]);

  const getIconComponent = type => {
    switch (type) {
      case 'MaterialIcons':
        return MaterialIcons;
      case 'MaterialCommunityIcons':
        return MaterialCommunityIcons;
      case 'FontAwesome':
        return FontAwesome;
      case 'FontAwesome5':
        return FontAwesome5;
      case 'Feather':
        return Feather;
      default:
        return MaterialIcons;
    }
  };
  const renderIcon = () => {
    if (typeof icon === 'object' && icon !== null) {
      const iconSize = scale.font(26);
      const iconColor = Colors.White;
      const IconComponent = getIconComponent(icon.type || 'FontAwesome5');
      return (
        <IconComponent name={icon.name} size={iconSize} color={iconColor} />
      );
    } else {
      return (
        <Image
          source={SOURCE_ICON[`${icon}`]}
          style={{tintColor: props.tintColor}}
        />
      );
    }
  };

  return (
    <TouchableOpacity
      {...props}
      activeOpacity={0.54}
      style={[styles.container, style]}
      onPress={_onPress}
      disabled={props.disabled}>
      {renderIcon()}
    </TouchableOpacity>
  );
});

export default ButtonIcon;

const styles = StyleSheet.create({
  container: {
    height: 32,
    width: 32,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    ...Theme.center,
  },
});
