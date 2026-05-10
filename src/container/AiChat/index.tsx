import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {ChatInput} from '@components/ChatInput';
import Container from '@components/Layout/Container';
import scale from '@utils/scale';
// import {start, stop, cancel, subscribe} from 'react-native-rn-voicekit';


// import {requestMicrophonePermission} from '@utils/microphonePermission';
// import { NativeModules } from 'react-native';

// import {
//   start,
//   stop,
//   requestPermissions,
//   isAvailable,
//   addSpeechResultListener,
//   addSpeechErrorListener,
//   addSpeechEndListener,
//   type SpeechResult,
// } from '@dbkable/react-native-speech-to-text';

const AiChat = () => {
  // const [logs, setLogs] = useState<string[]>([]);

  // const addLog = (msg: string) => setLogs(prev => [msg, ...prev]);

  // useEffect(() => {
  //   const unsub = subscribe({
  //     onSpeechStart: () => addLog('🎤 Speech started'),
  //     onSpeechEnd: () => addLog('🛑 Speech ended'),
  //     onSpeechError: e => addLog(`❌ Error: ${e.code} - ${e.message}`),
  //     onSpeechResults: v => addLog(`✅ Final: ${v.join(' ')}`),
  //     onSpeechPartialResults: v => addLog(`⌛ Partial: ${v.join(' ')}`),
  //   });

  //   return unsub;
  // }, []);

  // const _handlePressButton = async () => {
  //   try {
  //     if (isListening) {
  //       await stopListening();
  //     } else {
  //       await startListening();
  //     }
  //   } catch (error) {
  //     console.log('error', error);
  //   }
  // };

  return (
    <Container style={styles.container}>
      <View style={styles.contentContainerStyle}>
        <Text>Chat Body</Text>

        {/* <Button title="Start" onPress={() => start('en-US')} />
        <Button title="Stop" onPress={stop} />
        <Button title="Cancel" onPress={cancel} />
        <ScrollView>
          {logs.map((l, i) => (
            <Text key={i}>{l}</Text>
          ))}
        </ScrollView> */}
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
    flex: 1,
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
    marginBottom: scale(16),
  },
});
