import React, { memo, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors, Constants } from '@configs';
import Theme from '@style/Theme';
import { getBottomSpace } from 'react-native-iphone-x-helper';

const DotProgress = memo(({ numberOfDots, currentPage }) => {
  const renderDots = useCallback(() => {
    let arrDots = [];
    for (let i = 0; i < numberOfDots; i++) {
      arrDots.push(
        <View
          style={[
            styles.dot,
            {
              width: i === currentPage ? 8 : 4,
              height: i === currentPage ? 8 : 4,
              borderRadius: (i === currentPage ? 8 : 4) / 2,
              backgroundColor: Colors.White,
              marginLeft: 4, // Added margin for spacing between dots
              marginRight: 4,
            },
          ]}
          key={i.toString()}
        />
      );
    }
    return arrDots;
  }, [numberOfDots, currentPage]);

  return <View style={styles.container}>{renderDots()}</View>;
});

export default DotProgress;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: (Constants.height / 812) * 175 + getBottomSpace(),
    width: '100%',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  dot: {
    backgroundColor: Colors.White,
  },
});
