import {
  useEffect,
  useState,
  useCallback,
  useRef,
  useContext,
} from 'react';
import {ToastAndroid, Platform, Alert} from 'react-native';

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

import {LegendListRef} from '@legendapp/list';

import {requestMicrophonePermission} from '@utils/microphonePermission';
import {sendChatMessage} from '@services/Chatservice';
import {AuthContext} from '@context/AuthContext';

import {Message, MessageRole} from '../../types';


// ─────────────────────────────────────────────────────────────

export const showToast = (message: string) => {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert('Notice', message);
  }
};

export const generateId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;

// ─────────────────────────────────────────────────────────────

export const useAiChat = () => {
  const {user} = useContext(AuthContext);

  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAiTyping, setIsAiTyping] = useState(false);

  const listRef = useRef<LegendListRef | null>(null);

  // ─────────────────────────────────────────────────────────────
  // Auto Scroll
  // ─────────────────────────────────────────────────────────────

  const scrollToBottom = useCallback(() => {
    listRef.current?.scrollToEnd({
      animated: true,
    });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isAiTyping, scrollToBottom]);

  // ─────────────────────────────────────────────────────────────
  // Speech Listeners
  // ─────────────────────────────────────────────────────────────

  useEffect(() => {
    const resultListener = addSpeechResultListener(
      (result: SpeechResult) => {
        setTranscript(result.transcript);
      },
    );

    const errorListener = addSpeechErrorListener(error => {
      console.error('Speech error:', error);

      setIsListening(false);

      showToast('Speech recognition error. Please try again.');
    });

    const endListener = addSpeechEndListener(() => {
      setIsListening(false);
    });

    return () => {
      resultListener.remove();
      errorListener.remove();
      endListener.remove();
    };
  }, []);

  // ─────────────────────────────────────────────────────────────
  // Start Recording
  // ─────────────────────────────────────────────────────────────

  const handleStart = useCallback(async () => {
    try {
      const hasMicPermission =
        await requestMicrophonePermission();

      if (!hasMicPermission) {
        showToast(
          'Microphone permission denied. Please enable it in settings.',
        );
        return;
      }

      const available = await isAvailable();

      if (!available) {
        showToast(
          'Speech recognition is not available on this device.',
        );
        return;
      }

      const hasPermission = await requestPermissions();

      if (!hasPermission) {
        showToast('Speech recognition permission denied.');
        return;
      }

      await start({
        language: 'en-US',
      });

      setIsListening(true);
    } catch (error) {
      console.error('Start recording error:', error);

      showToast(
        'Failed to start recording. Please try again.',
      );

      setIsListening(false);
    }
  }, []);

  // ─────────────────────────────────────────────────────────────
  // Stop Recording
  // ─────────────────────────────────────────────────────────────

  const handleStop = useCallback(async () => {
    try {
      await stop();
    } catch (error) {
      console.error('Stop recording error:', error);

      showToast('Failed to stop recording.');
    }
  }, []);

  // ─────────────────────────────────────────────────────────────
  // Send Message
  // ─────────────────────────────────────────────────────────────

  const onSend = useCallback(
    async (msgText: string) => {
      if (!msgText.trim()) {
        return;
      }

      const userMessage: Message = {
        id: generateId(),
        role: 'user' as MessageRole,
        text: msgText,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, userMessage]);

      setTranscript('');

      setIsAiTyping(true);

      try {
        const response = await sendChatMessage(
          msgText,
          `test-tunnel-cl-${user.id}2`,
        );

        console.log('response:', response);

        const aiMessage: Message = {
          id: generateId(),
          role: 'ai' as MessageRole,
          text: response.reply,
          timestamp: new Date(),
        };

        setMessages(prev => [...prev, aiMessage]);
      } catch (error) {
        console.error('AI response error:', error);

        showToast(
          'Failed to get a response. Please try again.',
        );
      } finally {
        setIsAiTyping(false);
      }
    },
    [user.id],
  );

  // ─────────────────────────────────────────────────────────────

  return {
    listRef,

    transcript,
    isListening,
    messages,
    isAiTyping,

    handleStart,
    handleStop,
    onSend,
  };
};