import React, {useEffect, useRef} from 'react';
import {Animated, Easing, StyleSheet, View} from 'react-native';
import scale from '@utils/scale';
import Colors from '@configs/Colors';
import {useTheme} from '@configs/Theme';

const DOT_COUNT = 3;
const DOT_SIZE = scale(8);
const ANIMATION_DURATION = 400;

const TypingDot = ({delay}: {delay: number}) => {
  const animation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animate = () => {
      Animated.sequence([
        Animated.timing(animation, {
          toValue: -scale(6),
          duration: ANIMATION_DURATION,
          delay,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(animation, {
          toValue: 0,
          duration: ANIMATION_DURATION,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start(({finished}) => {
        if (finished) animate();
      });
    };

    animate();

    return () => {
      animation.stopAnimation();
    };
  }, [animation, delay]);

  return (
    <Animated.View
      style={[
        styles.dot,
        {
          // LogoColor2: #6cc094 — lighter green, visible on both dark/light backgrounds
          backgroundColor: Colors.LogoColor2,
          transform: [{translateY: animation}],
        },
      ]}
    />
  );
};

export const TypingIndicator = () => {
  const {theme} = useTheme();

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.bubble,
          {
            // backgroundItem: dark=DarkJungleGreen (#1E1F20) / light=White (#FFFFFF)
            backgroundColor: theme.backgroundItem,
            // lineColor: dark=RaisinBlack (#212122) / light=Black34 (#00000034)
            borderColor: theme.lineColor,
          },
        ]}>
        {Array.from({length: DOT_COUNT}).map((_, index) => (
          <TypingDot key={index} delay={index * 150} />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    alignSelf: 'flex-start',
    marginBottom: scale(12),
  },
  bubble: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: scale(12),
    borderBottomLeftRadius: scale(2),
    borderWidth: 1,
    paddingHorizontal: scale(14),
    paddingVertical: scale(12),
    gap: scale(5),
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
  },
});