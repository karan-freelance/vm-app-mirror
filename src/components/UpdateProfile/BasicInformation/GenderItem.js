import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ImageSourcePropType,
} from 'react-native';
import {Colors} from '@configs';
import scale from '@utils/scale';
import Theme from '@style/Theme';
import Text from '@components/Text';
import {themes, useTheme} from '@configs/Theme';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

const GenderItem = props => {
  const {theme} = useTheme();
  return (
    <View style={[styles.container, !props.isLastItem && styles.notLastItem]}>
      <TouchableOpacity
        style={[
          {borderColor: theme.activeTincolor},
          styles.touch,
          props.isChoose && styles.touchActive,
        ]}
        activeOpacity={0.54}
        onPress={props.onPress}>
        <View style={styles.iconContainer}>
          <FontAwesome
            name={props.icon}
            size={scale.font(24)}
            color={props.isChoose ? Colors.White : Colors.LogoColor}
          />
        </View>
      </TouchableOpacity>
      <Text
        size={14}
        lineHeight={scale.font(22)}
        bold={props.isChoose}
        color={props.isChoose ? theme.text : Colors.GrayBlue}
        center
        marginTop={scale(16)}>
        {props.title}
      </Text>
    </View>
  );
};

export default GenderItem;

const styles = StyleSheet.create({
  container: {},
  notLastItem: {
    marginRight: scale(48),
  },
  touch: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(30),
    borderWidth: 1,
    ...Theme.center,
  },
  touchActive: {
    backgroundColor: Colors.LogoColor,
    borderColor: Colors.LogoColor,
  },
  iconContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
