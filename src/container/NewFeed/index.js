import React, { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import Text from 'components/Text';

const NewFeed = memo((props) => {
  return (
    <View style={styles.container}>
      <Text>NewFeed</Text>
    </View>
  );
});

export default NewFeed;

const styles = StyleSheet.create({
  container: {},
});
