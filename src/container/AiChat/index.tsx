import React, {
  useEffect,
  useState,
  useCallback,
  useRef,
  useContext,
} from 'react';
import {StyleSheet, View, ToastAndroid, Platform, Alert} from 'react-native';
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
import {LegendList, LegendListRef} from '@legendapp/list';
import {ChatMessage} from '@components/Chatmessage/Chatmessage';
import {TypingIndicator} from '@components/Typingindicator/Typingindicator';
import {sendChatMessage} from '@services/Chatservice';
import {AuthContext} from '@context/AuthContext';

export type MessageRole = 'user' | 'ai';

export interface Message {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: Date;
}

// Helper to show toast on both platforms
const showToast = (message: string) => {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert('Notice', message);
  }
};

const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const AiChat = () => {
  const {user} = useContext(AuthContext);


  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [isAiTyping, setIsAiTyping] = useState(false);

  const listRef = useRef<LegendListRef | null>(null);

  // ─── Auto scroll to bottom ────────────────────────────────────────────────
  const scrollToBottom = useCallback(() => {
    listRef.current?.scrollToEnd({animated: true});
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isAiTyping, scrollToBottom]);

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
        showToast(
          'Microphone permission denied. Please enable it in settings.',
        );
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

  // ─── Send message ─────────────────────────────────────────────────────────
  // const onSend = useCallback(async (msgText: string) => {
  //   // 1. Append user message
  //   const userMessage: Message = {
  //     id: generateId(),
  //     role: 'user' as MessageRole,
  //     text: msgText,
  //     timestamp: new Date(),
  //   };
  //   setMessages(prev => [...prev, userMessage]);
  //   setTranscript('');

  //   // 2. Show typing indicator
  //   setIsAiTyping(true);

  //   try {
  //     // TODO: Replace with actual API call
  //     // const response = await callAiApi(msgText);
  //     // const aiText = response.text;

  //     // Simulated delay — remove when API is implemented
  //     await new Promise(resolve => setTimeout(resolve, 1500));
  //     const aiText =
  //       'This is a placeholder AI response. API will be implemented soon.';

  //     // 3. Append AI response
  //     const aiMessage: Message = {
  //       id: generateId(),
  //       role: 'ai' as MessageRole,
  //       text: aiText,
  //       timestamp: new Date(),
  //     };
  //     setMessages(prev => [...prev, aiMessage]);
  //   } catch (error) {
  //     console.error('AI response error:', error);
  //     showToast('Failed to get a response. Please try again.');
  //   } finally {
  //     setIsAiTyping(false);
  //   }
  // }, []);

  const onSend = useCallback(async (msgText: string) => {
    // 1. Append user message
    const userMessage: Message = {
      id: generateId(),
      role: 'user' as MessageRole,
      text: msgText,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);
    setTranscript('');

    // 2. Show typing indicator
    setIsAiTyping(true);

    try {
      // Call AI chat API
      const response = await sendChatMessage(msgText, `test-tunnel-cl-${user.id}2`);
      console.log('response: ', response);

      // 3. Append AI response
      const aiMessage: Message = {
        id: generateId(),
        role: 'ai' as MessageRole,
        text: response.reply,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('AI response error:', error);
      showToast('Failed to get a response. Please try again.');
    } finally {
      setIsAiTyping(false);
    }
  }, [user.id]);

  // ─── List renderers ───────────────────────────────────────────────────────
  const renderItem = useCallback(({item}: {item: Message}) => {
    return <ChatMessage message={item} />;
  }, []);

  const keyExtractor = useCallback((item: Message) => item.id, []);

  const ListFooter = useCallback(() => {
    if (!isAiTyping) return null;
    return <TypingIndicator />;
  }, [isAiTyping]);

  return (
    <Container style={styles.container}>
      <View style={styles.contentContainerStyle}>
        {/* TODO: Chat message list will be implemented later */}

        <LegendList
          ref={listRef}
          data={messages}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          estimatedItemSize={200}
          contentContainerStyle={styles.listContent}
          ListFooterComponent={ListFooter}
          showsVerticalScrollIndicator={false}
          alignItemsAtEnd
          maintainScrollAtEnd 
          maintainScrollAtEndThreshold={0.5}
          // recycleItems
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
    paddingHorizontal: scale(0),
    paddingTop: scale(10),
    flex: 1,
  },
  inputContainer: {
    marginBottom: scale(16),
  },
  listContent: {
    paddingHorizontal: scale(24),
    paddingTop: scale(16),
    paddingBottom: scale(8),
  },
});
