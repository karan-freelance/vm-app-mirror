import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {ChatInput} from '@components/ChatInput'
import Container from '@components/Layout/Container';
import scale from '@utils/scale';



const AiChat = () => {
  return (
        <Container style={styles.container}>
    

      <View style={styles.contentContainerStyle}>
        <Text>Chat Body</Text>
      </View>
      <View style={styles.inputContainer}>
        <ChatInput />
        {/* <Text>Chat Input</Text>  */}
      </View>

    </Container>
  );
};

export default AiChat;

const styles = StyleSheet.create({
    container: {
        flex:1,
        // justifyContent: 'center',
        // alignItems: 'center',
    },
    contentContainerStyle: {
        paddingBottom: scale(16),
        paddingHorizontal: scale(24),
        paddingTop: scale(10),
        flex: 1,

      },
      inputContainer: {
marginBottom: scale(16)
      }
});
