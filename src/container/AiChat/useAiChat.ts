import {useEffect, useState, useCallback, useRef, useContext} from 'react';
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
import {useMessages} from '@context/MessagesContext';

// import {Message, MessageRole} from '../../types';

const SILENCE_TIMEOUT_MS = 5000;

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
  const {user, authtoken} = useContext(AuthContext);

  // console.log('user.token ::::: ', user, authtoken);

  const {messages, addMessage} = useMessages();

  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const transcriptRef = useRef('');
  // const [messages, setMessages] = useState<Message[]>([]);
  const [isAiTyping, setIsAiTyping] = useState(false);

  const listRef = useRef<LegendListRef | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearSilenceTimer = useCallback((): void => {
    if (silenceTimerRef.current !== null) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const resetSilenceTimer = useCallback((): void => {
    clearSilenceTimer();
    silenceTimerRef.current = setTimeout(async (): Promise<void> => {
      try {
        await stop();
      } catch (error) {
        console.error('Error auto-stopping after silence:', error);
      }
    }, SILENCE_TIMEOUT_MS);
  }, [clearSilenceTimer]);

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
    const resultListener = addSpeechResultListener((result: SpeechResult) => {
      transcriptRef.current = result.transcript;
      setTranscript(result.transcript);
      // Reset the 5s idle timer only when speech is detected (not on empty partials)
      if (result.transcript.trim().length > 0) {
        resetSilenceTimer();
      }
    });

    const errorListener = addSpeechErrorListener(error => {
      console.error('Speech error:', error);
      clearSilenceTimer();
      setIsListening(false);

      showToast('Speech recognition error. Please try again.');
    });

    const endListener = addSpeechEndListener(() => {
      clearSilenceTimer();
      setTranscript(transcriptRef.current);
      setIsListening(false);
    });

    return () => {
      resultListener.remove();
      errorListener.remove();
      endListener.remove();
      clearSilenceTimer();
    };
  }, [clearSilenceTimer, resetSilenceTimer]);

  const clearTranscript = useCallback(() => {
    transcriptRef.current = '';
    setTranscript('');
  }, []);

  // ─────────────────────────────────────────────────────────────
  // Start Recording
  // ─────────────────────────────────────────────────────────────

  const handleStart = useCallback(async () => {
    try {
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

      clearTranscript();

      await start({
        language: 'en-US',
      });

      setIsListening(true);
      // No speech → auto-stop after 5s; speech detected → timer resets on each result
      resetSilenceTimer();
    } catch (error) {
      console.error('Start recording error:', error);

      showToast('Failed to start recording. Please try again.');

      clearSilenceTimer();
      setIsListening(false);
    }
  }, [clearTranscript, clearSilenceTimer, resetSilenceTimer]);

  // ─────────────────────────────────────────────────────────────
  // Stop Recording
  // ─────────────────────────────────────────────────────────────

  const handleStop = useCallback(async () => {
    clearSilenceTimer();

    try {
      await stop();
    } catch (error) {
      console.error('Stop recording error:', error);

      showToast('Failed to stop recording.');
    }
  }, [clearSilenceTimer]);

  // ─────────────────────────────────────────────────────────────
  // Send Message
  // ─────────────────────────────────────────────────────────────

  const onSend = useCallback(
    async (msgText: string) => {
      if (!msgText.trim()) {
        return;
      }

      // const userMessage: Message = {
      //   id: generateId(),
      //   role: 'user' as MessageRole,
      //   text: msgText,
      //   timestamp: new Date(),
      // };

      // setMessages(prev => [...prev, userMessage]);
      addMessage(msgText, 'user');

      transcriptRef.current = '';
      setTranscript('');

      setIsAiTyping(true);

      try {
        const response = await sendChatMessage(
          msgText,
          `test-tunnel-cl-${user.id}`,
          authtoken,
        );

        // console.log('response:', response);

        // const aiMessage: Message = {
        //   id: generateId(),
        //   role: 'ai' as MessageRole,
        //   text: response.reply,
        //   timestamp: new Date(),
        // };

        // setMessages(prev => [...prev, aiMessage]);
        addMessage(response.reply, 'ai');
      } catch (error) {
        console.error('AI response error:', error);

        showToast('Failed to get a response. Please try again.');
      } finally {
        transcriptRef.current = '';
        setTranscript('');
        setIsAiTyping(false);
      }
    },
    [addMessage, user.id, authtoken],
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
