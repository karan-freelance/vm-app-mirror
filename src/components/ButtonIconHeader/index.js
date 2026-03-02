import React, {memo, useCallback} from 'react';
import {StyleSheet, TouchableOpacity, Image} from 'react-native';
import Theme from '../../style/Theme';
import {useNavigation} from '@react-navigation/native';
import {useTheme} from '../../configs/Theme';
import Icon from '@components/Icon';

const ButtonIconHeader = memo(props => {
  const {theme} = useTheme();
  const {goBack} = useNavigation();
  const onPress = useCallback(() => {
    if (props.onPress) {
      props.onPress();
    } else {
      goBack();
    }
  }, []);
  const {
    style,
    marginLeft = 0,
    marginRight = 0,
    marginBottom = 0,
    borderColor,
    backgroundColor,
    tintColor,
    icon,
    // new vector icon props
    iconName,
    iconType = 'Feather',
    iconSize = 20,
    iconColor,
  } = props;

  const content = iconName ? (
    <Icon
      name={iconName}
      iconType={iconType}
      size={iconSize}
      color={iconColor || tintColor || theme.activeTincolor}
    />
  ) : (
    <Image
      source={props.icon || require('images/ic_back.png')}
      style={{tintColor: props.tintColor || theme.activeTincolor}}
    />
  );

  return (
    <TouchableOpacity
      style={[
        styles.backButton,
        props.style,
        {
          marginLeft: props.marginLeft ? props.marginLeft : 0,
          marginBottom: props.marginBottom ? props.marginBottom : 0,
          marginRight: props.marginRight ? props.marginRight : 0,
          borderColor: props.borderColor || theme.innearColor,
          backgroundColor: props.backgroundColor || theme.backgroundItem,
        },
      ]}
      onPress={onPress}>
      {content}
    </TouchableOpacity>
  );
});

export default ButtonIconHeader;

const styles = StyleSheet.create({
  container: {},
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    ...Theme.center,
  },
});
