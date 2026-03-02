'use client';

import {useCallback, useMemo, useState} from 'react';
import {View, StyleSheet, TouchableOpacity, Dimensions} from 'react-native';
import Text from '@components/Text';
import Theme from '@style/Theme';
import {Colors} from '@configs';
import {useNavigation} from '@react-navigation/native';
import {useTheme} from '@configs/Theme';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import scale from '@utils/scale';

const screenWidth = Dimensions.get('window').width;

const FeatureItemIcon = props => {
  const {theme} = useTheme();
  const {navigate} = useNavigation();
  const [selectedSoftwareType, setSelectedSoftwareType] = useState(null);

  const onPress = useCallback(() => {
    props.route && navigate(props.route);
  }, [props.route, navigate]);

  const isSelected = selectedSoftwareType === props.name;

  let numColumns = screenWidth < 375 ? 2 : 3;
  if (props.cols && props.cols > 0) {
    const colNumber = props.cols % 3 === 0 ? 3 : 2;
    if (colNumber < numColumns) {
      numColumns = colNumber;
    }
  }
  const itemWidth = useMemo(() => {
    const spacing = scale(64); // total horizontal spacing
    return (screenWidth - spacing) / numColumns;
  }, [screenWidth, numColumns]);

  return (
    <TouchableOpacity
      style={[
        styles.container,
        props.style,
        {
          backgroundColor: theme.backgroundItem,
          width: itemWidth,
          height: itemWidth,
        },
        isSelected && styles.selectedBox,
      ]}
      onPress={onPress}>
      <View style={{width: `${(88 / 156) * 100}%`}} />

      {props.numberNew > 0 && (
        <View style={styles.badgeContainer}>
          <Text size={10} white style={styles.badgeText}>
            {props.numberNew}
          </Text>
        </View>
      )}

      {props.iconType === 'MaterialIcons' ? (
        <MaterialIcons
          name={props.icon}
          size={scale(32)}
          color={Colors.LogoColor}
        />
      ) : props.iconType === 'MaterialCommunityIcons' ? (
        <MaterialCommunityIcons
          name={props.icon}
          size={scale(32)}
          color={Colors.LogoColor}
        />
      ) : (
        <FontAwesome
          name={props.icon}
          size={scale(32)}
          color={Colors.LogoColor}
        />
      )}

      <Text
        marginTop={scale(16)}
        size={13}
        lineHeight={scale(18)}
        center
        numberOfLines={2}>
        {props.title}
      </Text>
    </TouchableOpacity>
  );
};

export default FeatureItemIcon;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: scale(16),
    ...Theme.center,
    marginBottom: scale(15),
    borderRadius: scale(15),
    ...Theme.shadow,
    position: 'relative',
  },
  selectedBox: {
    backgroundColor: Colors.LogoColor,
    borderWidth: scale(2),
    borderColor: Colors.LogoColor,
  },
  badgeContainer: {
    position: 'absolute',
    top: scale(-5),
    right: scale(-5),
    backgroundColor: Colors.LogoColor,
    borderRadius: scale(12),
    minWidth: scale(24),
    height: scale(24),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(6),
    zIndex: 1,
  },
  badgeText: {
    fontWeight: 'bold',
  },
});
