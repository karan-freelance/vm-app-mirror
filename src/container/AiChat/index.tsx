import React, {useEffect, useState, useCallback, useRef} from 'react';
import {StyleSheet, View, ToastAndroid, Platform, Alert, Image, Text} from 'react-native';
import {ChatInput} from '@components/ChatInput';
import Container from '@components/Layout/Container';
import scale from '@utils/scale';
import {requestMicrophonePermission} from '@utils/microphonePermission';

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
import { LegendList, LegendListRef, LegendListRenderItemProps } from '@legendapp/list';


// Helper to show toast on both platforms
const showToast = (message: string) => {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert('Notice', message);
  }
};

interface UserData {
    id: string;
    name: string;
    photoUri: string;
}

const AiChat = () => {
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);

      const listRef = useRef<LegendListRef | null>(null);

      const renderItem = ({ item }: LegendListRenderItemProps<UserData>) => {
        return (
            <View>
                <Image source={{ uri: item.photoUri }} />
                <Text>{item.name}</Text>
            </View>
        );
    };


  useEffect(() => {
    // Listen for speech results
    const resultListener = addSpeechResultListener((result: SpeechResult) => {
      setTranscript(result.transcript);
    });

    // Listen for speech errors
    const errorListener = addSpeechErrorListener(error => {
      console.error('Speech error:', error);
      setIsListening(false);
      showToast('Speech recognition error. Please try again.');
    });

    // Listen for end of speech
    const endListener = addSpeechEndListener(() => {
      setIsListening(false);
    });

    // Cleanup listeners on unmount
    return () => {
      resultListener.remove();
      errorListener.remove();
      endListener.remove();
    };
  }, []);

  const handleStart = async () => {
    try {
      // Fix: await the permission check
      const hasMicPermission = await requestMicrophonePermission();
      if (!hasMicPermission) {
        showToast('Microphone permission denied. Please enable it in settings.');
        return;
      }

      const available = await isAvailable();
      if (!available) {
        showToast('Speech recognition is not available on this device.');
        return;
      }

      const hasPermission = await requestPermissions();
      if (!hasPermission) {
        showToast('Speech recognition permission denied.');
        return;
      }

      await start({language: 'en-US'});
      setIsListening(true);
    } catch (error) {
      console.error('Start recording error:', error);
      showToast('Failed to start recording. Please try again.');
      setIsListening(false);
    }
  };

  const handleStop = async () => {
    try {
      await stop();
      // Fix: clear transcript after stop so old text doesn't reappear
      // setTranscript('');
    } catch (error) {
      console.error('Stop recording error:', error);
      showToast('Failed to stop recording.');
    }
  };

  const onSend = useCallback((msgText: string) => {
    // TODO: API call will be implemented later
    setTranscript('');
  }, []);

      const data : any = []


  return (
    <Container style={styles.container}>
      <View style={styles.contentContainerStyle}>
        {/* TODO: Chat message list will be implemented later */}

        <LegendList
            // Required Props
            data={data}
            renderItem={renderItem}

            // Recommended props (Improves performance)
            keyExtractor={(item: any) => item.id}
            recycleItems={true}

            // Recommended if data can change
            maintainVisibleContentPosition

            ref={listRef}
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
      </View>
    </Container>
  );
};

export default AiChat;

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
