import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Animated,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import Text from '@components/Text';
import Layout from '@components/Layout/Layout';
import Theme from '@style/Theme';
import scale from '@utils/scale';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Colors from '@configs/Colors';

// Enable LayoutAnimation for Android
if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const AccordionCard = ({title, children, isExpanded, onToggle, style}) => {
  const rotateAnimation = useRef(
    new Animated.Value(isExpanded ? 1 : 0),
  ).current;

  useEffect(() => {
    Animated.timing(rotateAnimation, {
      duration: 300,
      toValue: isExpanded ? 1 : 0,
      useNativeDriver: true,
    }).start();
  }, [isExpanded]);

  const arrowAngle = rotateAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const toggleListItem = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onToggle();
  };

  return (
    <Layout style={[styles.card, style]}>
      <TouchableOpacity
        style={styles.titleContainer}
        onPress={toggleListItem}
        activeOpacity={0.7}>
        <Text size={20} lineHeight={24} bold>
          {title}
        </Text>
        <Animated.View style={{transform: [{rotateZ: arrowAngle}]}}>
          <MaterialIcons
            name="keyboard-arrow-down"
            size={scale(28)}
            color={Colors.LogoColor}
          />
        </Animated.View>
      </TouchableOpacity>

      {isExpanded && <View style={styles.bodyContainer}>{children}</View>}
    </Layout>
  );
};

export default AccordionCard;

const styles = StyleSheet.create({
  card: {
    ...Theme.defaultcard,
    overflow: 'hidden',
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: scale(4),
  },
  bodyContainer: {
    width: '100%',
  },
});
