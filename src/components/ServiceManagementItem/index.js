import React, { useCallback, memo } from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import Text from '@components/Text';
import { Colors, Routes } from '@configs';
import { SOURCE_ICON } from '@images';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '@configs/Theme';


export default memo(({ name, description, price, icon, route }) => {
  const { navigate } = useNavigation();
  const onPress = useCallback(() => {
    route && navigate(route);
  }, [route, navigate]);
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      style={[styles.contentView, { backgroundColor: theme.backgroundItem }]}
      onPress={onPress}
      activeOpacity={0.54}
    >
      <Image style={styles.imageLeft} source={icon} />
      <View>
        <Text bold size={15}>
          {name}
        </Text>
        <Text marginRight={24} marginVertical={6}>
          {description}.
        </Text>
        <Text color={Colors.GrayBlue}>{price}</Text>
      </View>
      <Image style={styles.imageRight} source={SOURCE_ICON.arrowRight} />
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {},
  imageLeft: {
    position: 'absolute',
    top: 24,
    left: 24,
  },
  imageRight: {
    position: 'absolute',
    top: 24,
    right: 24,
  },
  contentView: {
    // backgroundColor: Colors.White,
    marginHorizontal: 24,
    marginBottom: 16,
    borderRadius: 16,
    paddingVertical: 24,
    paddingLeft: 64,
    paddingRight: 24,
  },
});
