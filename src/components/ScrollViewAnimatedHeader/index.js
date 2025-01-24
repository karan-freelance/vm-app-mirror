import React, { memo, useState } from 'react';
import { View, StyleSheet, ScrollView, Animated } from 'react-native';
import { Colors } from '@configs';
import { getBottomSpace, getStatusBarHeight } from 'react-native-iphone-x-helper';
import { width } from '@configs/Const';
import Container from '@components/Layout/Container';

const ScrollViewAnimatedHeader = memo(({ renderHeader, children }) => {
  const [scrollY, setScrollY] = useState(new Animated.Value(0));

  // Interpolate background color based on scroll position
  const backgroundColor = scrollY.interpolate({
    inputRange: [0, 160],
    outputRange: ['transparent', Colors.White],
    extrapolate: 'clamp',
  });

  return (
    <Container style={styles.container}>
      <Animated.View
        style={{
          position: 'absolute',
          zIndex: 10,
          top: 0,
          paddingTop: getStatusBarHeight(),
          width: width,
          backgroundColor,
        }}
      >
        {renderHeader && renderHeader()}
      </Animated.View>
      <ScrollView
        bounces={false}
        contentContainerStyle={{ paddingBottom: getBottomSpace() }}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
      >
        {children}
      </ScrollView>
    </Container>
  );
});

export default ScrollViewAnimatedHeader;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {},
  content: {
    paddingTop: 32,
    paddingHorizontal: 24,
  },
});
