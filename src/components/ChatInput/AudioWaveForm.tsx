import React from 'react';
import {StyleSheet, View, ViewStyle} from 'react-native';
import scale from '@utils/scale';
import {WaveFormBar} from './WaveFormBar';

const BAR_COUNT = 28;
const BAR_DELAY_STEP = 80;

interface AudioWaveFormProps {
  compact?: boolean;
  style?: ViewStyle;
}

export const AudioWaveForm = ({compact, style}: AudioWaveFormProps) => (
  <View style={[styles.container, compact && styles.compact, style]}>
    {Array.from({length: BAR_COUNT}, (_, i) => (
      <WaveFormBar key={i} delay={i * BAR_DELAY_STEP} compact={compact} />
    ))}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(4),
    height: scale(36),
    flex: 1,
  },
  compact: {
    justifyContent: 'flex-start',
    paddingHorizontal: scale(4),
  },
});
