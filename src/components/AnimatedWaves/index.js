import React, {useEffect, useRef} from 'react';
import {Animated, View, StyleSheet} from 'react-native';

const AnimatedWaves = () => {
  const animation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animation, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(animation, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  const scale = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.3],
  });

  return (
    <View style={styles.container}>
      {[0, 1, 2, 3].map((_, index) => (
        <Animated.View
          key={index}
          style={[
            styles.bar,
            {transform: [{scaleY: scale}], marginLeft: index === 0 ? 0 : 4},
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 20,
  },
  bar: {
    width: 4,
    height: 15,
    backgroundColor: '#4CAF50',
    borderRadius: 2,
  },
});

export default AnimatedWaves;
