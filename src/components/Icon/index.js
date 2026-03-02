// AppIcon.js
import React from 'react';
import Feather from 'react-native-vector-icons/Feather';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Entypo from 'react-native-vector-icons/Entypo';

const getIconComponent = type => {
  switch (type) {
    case 'Feather':
      return Feather;
    case 'FontAwesome':
      return FontAwesome;
    case 'FontAwesome5':
      return FontAwesome5;
    case 'MaterialIcons':
      return MaterialIcons;
    case 'MaterialCommunityIcons':
      return MaterialCommunityIcons;
    case 'Ionicons':
      return Ionicons;
    case 'Entypo':
      return Entypo;
    default:
      return Feather; // Fallback
  }
};

const Icon = ({
  name,
  size = 24,
  color = '#000',
  iconType = 'Feather',
  style,
}) => {
  const Icon = getIconComponent(iconType);
  return <Icon name={name} size={size} color={color} style={style} />;
};

export default Icon;
