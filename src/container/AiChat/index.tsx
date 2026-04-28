import { StyleSheet, Text, View } from 'react-native';
import React from 'react';

const AiChat = () => {
  return (
    <View style={styles.screenContainer}>
      <Text>AiChat</Text>
    </View>
  );
};

export default AiChat;

const styles = StyleSheet.create({
    screenContainer: {
        flex:1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
