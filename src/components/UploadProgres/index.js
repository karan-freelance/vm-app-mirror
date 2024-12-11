import React, { memo, useEffect, useState } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import Text from '@components/Text';
import { Colors } from '@configs';

const UploadProgress = memo((props) => {
  const [progress, setProgress] = useState(0);
  const animation = useState(new Animated.Value(0))[0];

  useEffect(() => {
    Animated.timing(animation, {
      toValue: 100,
      duration: 6000,
      useNativeDriver: false,
    }).start();
  }, [animation]);

  useEffect(() => {
    const listener = animation.addListener(({ value }) => {
      setProgress(Math.round(value));
    });
    return () => {
      animation.removeListener(listener);
    };
  }, [animation]);

  const widthInterpolate = animation.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.container, props.style]}>
      <View>
        <Animated.View
          style={{
            width: widthInterpolate,
            minWidth: 75,
          }}
        >
          <Text size={11} lineHeight={14} right>
            Uploaded {progress}%
          </Text>
        </Animated.View>

        <Animated.View
          style={{
            backgroundColor: Colors.Malachite,
            height: 4,
            width: widthInterpolate,
          }}
        />
      </View>
    </View>
  );
});

export default UploadProgress;

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
});
