import React, {memo} from 'react';
import {View, StyleSheet} from 'react-native';

const AiChatStack = memo(() => {
  return <View style={styles.container} />;
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});

export default AiChatStack;
