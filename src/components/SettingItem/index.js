import Colors from '@configs/Colors';
import React, {memo} from 'react';
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import Text from '../Text';
import {SOURCE_ICON} from '@images';
import {Switch} from 'react-native-gesture-handler';
import {useTheme} from '@configs/Theme';
import Line from '../Layout/Line';
import scale from '@utils/scale';

import FontAwesome from 'react-native-vector-icons/FontAwesome';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';

const SettingItem = memo(
  ({
    icon,
    iconType = 'FontAwesome',
    name,
    isToggle,
    style,
    onPress,
    switchValue,
    onValueChange,
    lineBottom,
  }) => {
    const {theme} = useTheme();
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
      const iconSize = scale.font(26);
      const iconColor = Colors.White;
      const IconComponent = getIconComponent(iconType);
      return <IconComponent name={icon} size={iconSize} color={iconColor} />;
    };

    return (
      <View>
        <TouchableOpacity
          style={[
            styles.container,
            {backgroundColor: theme.backgroundItem},
            style,
          ]}
          onPress={onPress}>
          <View style={styles.row}>
            <View style={styles.iconBox}>{renderIcon()}</View>
            <Text size={15} style={styles.title}>
              {name}
            </Text>
          </View>
          <View>
            {isToggle ? (
              <Switch value={switchValue} onValueChange={onValueChange} />
            ) : (
              <Image source={SOURCE_ICON.arrowRight} />
            )}
          </View>
        </TouchableOpacity>
        {lineBottom ? <Line /> : null}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 42,
    height: 42,
    backgroundColor: Colors.LogoColor,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    marginLeft: 16,
  },
});

export default SettingItem;
