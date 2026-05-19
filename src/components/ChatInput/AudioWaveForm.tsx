import React from 'react';
import {StyleSheet, View} from 'react-native';
import scale from '@utils/scale';
import {WaveFormBar} from './WaveFormBar';

const BAR_COUNT = 25;
const BAR_DELAY_STEP = 80;

export const AudioWaveForm = () => (
  <View style={styles.container}>
    {Array.from({length: BAR_COUNT}, (_, i) => (
      <WaveFormBar key={i} delay={i * BAR_DELAY_STEP} />
    ))}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(5),
    height: scale(41),
  },
});
