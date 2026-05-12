import React, {useEffect, useState, useCallback} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {ChatInput} from '@components/ChatInput';
import Container from '@components/Layout/Container';
import scale from '@utils/scale';
// import {start, stop, cancel, subscribe} from 'react-native-rn-voicekit';
import {Button, ScrollView} from 'react-native';

import {requestMicrophonePermission} from '@utils/microphonePermission';
import {NativeModules} from 'react-native';

import {
  start,
  stop,
  requestPermissions,
  isAvailable,
  addSpeechResultListener,
  addSpeechErrorListener,
  addSpeechEndListener,
  type SpeechResult,
} from '@dbkable/react-native-speech-to-text';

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

  const [transcript, setTranscript] = useState('');
  console.log('transcript: ', transcript);
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    // Listen for results
    const resultListener = addSpeechResultListener((result: SpeechResult) => {
      setTranscript(result.transcript);
      // console.log('Confidence:', result.confidence);
    });

    // Listen for errors
    const errorListener = addSpeechErrorListener(error => {
      console.error('Speech error:', error);
      setIsListening(false);
    });

    // Listen for end of speech
    const endListener = addSpeechEndListener(() => {
      setIsListening(false);
    });

    // Cleanup
    return () => {
      resultListener.remove();
      errorListener.remove();
      endListener.remove();
    };
  }, []);

  const handleStart = async () => {
    try {
      const microPhonePermission = requestMicrophonePermission();

      if (!microPhonePermission) {
        console.log('Microphone permission denied');
        return;
      }

      const available = await isAvailable();
      if (!available) {
        console.log('Speech recognition not available');
        return;
      }

      const hasPermission = await requestPermissions();
      if (!hasPermission) {
        console.log('Permission denied');
        return;
      }

      await start({language: 'en-US'});
      setIsListening(true);
    } catch (error) {
      console.error(error);
    }
  };

  const handleStop = async () => {
    try {
      await stop();
    } catch (error) {
      console.error(error);
    }
  };

const onSend = useCallback(
  (msgText: string) => {
    console.log('msgText: ', msgText);
    setTranscript('')
  },
  [],
);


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

        <Text>{transcript || 'Press start to begin'}</Text>
        <Button
          title={isListening ? 'Stop' : 'Start'}
          onPress={isListening ? handleStop : handleStart}
        />
      </View>
      <View style={styles.inputContainer}>
        <ChatInput
          handleRecordingStart={handleStart}
          isListening={isListening}
          transcript={transcript}
          handleRecordingStop={handleStop}
          onSend={onSend}
        />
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
