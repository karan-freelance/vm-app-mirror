import React, { memo } from 'react';
import {
  View,
  StyleSheet,
  ImageSourcePropType,
  TouchableOpacity,
  Image,
} from 'react-native';
import Text from '@components/Text';
import { width } from '@configs/Const';
import { Colors } from '@configs';
import LinearGradient from 'react-native-linear-gradient';
import Theme from '@style/Theme';
import { useTheme } from '@configs/Theme';


const TrendingTopicItem = memo(({ image, doctor, name, onPress }) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      activeOpacity={0.54}
      onPress={onPress}
      style={[styles.container, { backgroundColor: theme.backgroundItem }]}
    >
      <View>
        <LinearGradient
          colors={['transparent', '#1d1e1f60']}
          style={styles.linear}
        />
        <Image source={image} style={styles.image} />
        <Text size={13} lineHeight={16} bold white style={styles.title}>
          {name}
        </Text>
      </View>
      <View style={styles.doctor}>
        <Image source={doctor.avatar} />
        <Text size={13} lineHeight={16} bold marginLeft={8}>
          Dr. {doctor?.name}
        </Text>
      </View>
    </TouchableOpacity>
  );
});

export default TrendingTopicItem;

const styles = StyleSheet.create({
  container: {
    width: (width - 48) * 0.75,
    borderRadius: 16,
    marginRight: 24,
    ...Theme.shadow,
    marginBottom: 16,
  },
  image: {
    width: (width - 48) * 0.75,
    height: ((width - 48) * 0.75 * 120) / 224,
  },
  title: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    zIndex: 11,
  },
  linear: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
  doctor: {
    ...Theme.flexRow,
    padding: 12,
  },
});
