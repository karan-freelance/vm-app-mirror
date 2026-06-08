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

/** Auto-stop if the user never speaks after tapping the mic. */
const INITIAL_SILENCE_TIMEOUT_MS = 10000;
/** Brief delay before native stop so the last partial results can flush (manual + auto stop). */
const STOP_DELAY_MS = 350;
/** Wait for late final results after onSpeechEnd before leaving listening UI. */
const END_GRACE_MS = 450;

const shouldAcceptTranscript = (
  next: string,
  prev: string,
  isFinal: boolean,
): boolean => {
  const nextTrim = next.trim();
  if (!nextTrim) {
    return false;
  }
  if (!prev.trim()) {
    return true;
  }
  if (next.length >= prev.length) {
    return true;
  }
  return isFinal;
};

const mergeTranscriptSegment = (prefix: string, segment: string): string => {
  const trimmedPrefix = prefix.trim();
  const trimmedSegment = segment.trim();
  if (!trimmedSegment) {
    return trimmedPrefix;
  }
  if (!trimmedPrefix) {
    return trimmedSegment;
  }
  return `${trimmedPrefix} ${trimmedSegment}`;
};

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
  const stopDelayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endGraceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasDetectedSpeechRef = useRef(false);
  const stopRequestedRef = useRef(false);
  const accumulatedTranscriptRef = useRef('');
  const isRestartingRef = useRef(false);

  const clearSilenceTimer = useCallback((): void => {
    if (silenceTimerRef.current !== null) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const clearStopDelayTimer = useCallback((): void => {
    if (stopDelayTimerRef.current !== null) {
      clearTimeout(stopDelayTimerRef.current);
      stopDelayTimerRef.current = null;
    }
  }, []);

  const clearEndGraceTimer = useCallback((): void => {
    if (endGraceTimerRef.current !== null) {
      clearTimeout(endGraceTimerRef.current);
      endGraceTimerRef.current = null;
    }
  }, []);

  const clearAllSpeechTimers = useCallback((): void => {
    clearSilenceTimer();
    clearStopDelayTimer();
    clearEndGraceTimer();
  }, [clearSilenceTimer, clearStopDelayTimer, clearEndGraceTimer]);

  const resetSpeechSessionRefs = useCallback((): void => {
    hasDetectedSpeechRef.current = false;
    stopRequestedRef.current = false;
    accumulatedTranscriptRef.current = '';
    isRestartingRef.current = false;
  }, []);

  const finishListening = useCallback((): void => {
    clearEndGraceTimer();
    setTranscript(transcriptRef.current);
    setIsListening(false);
  }, [clearEndGraceTimer]);

  const scheduleFinishListening = useCallback((): void => {
    clearEndGraceTimer();
    endGraceTimerRef.current = setTimeout(() => {
      endGraceTimerRef.current = null;
      finishListening();
    }, END_GRACE_MS);
  }, [clearEndGraceTimer, finishListening]);

  const scheduleRecognitionRestart = useCallback((): void => {
    if (isRestartingRef.current || stopRequestedRef.current) {
      return;
    }

    isRestartingRef.current = true;

    start({language: 'en-US'})
      .then(() => {
        isRestartingRef.current = false;
      })
      .catch(error => {
        console.error('Error restarting speech recognition:', error);
        isRestartingRef.current = false;
        showToast('Failed to continue recording.');
        finishListening();
      });
  }, [finishListening]);

  const applySpeechResult = useCallback(
    (result: SpeechResult): void => {
      const {transcript: segment, isFinal} = result;
      const merged = mergeTranscriptSegment(
        accumulatedTranscriptRef.current,
        segment,
      );
      const prev = transcriptRef.current;

      if (shouldAcceptTranscript(merged, prev, isFinal)) {
        transcriptRef.current = merged;
        setTranscript(merged);
      }

      if (!isFinal) {
        return;
      }

      if (stopRequestedRef.current) {
        scheduleFinishListening();
        return;
      }

      if (!hasDetectedSpeechRef.current) {
        scheduleFinishListening();
        return;
      }

      accumulatedTranscriptRef.current = transcriptRef.current.trim();
      scheduleRecognitionRestart();
    },
    [scheduleFinishListening, scheduleRecognitionRestart],
  );

  const runNativeStop = useCallback(async (): Promise<void> => {
    try {
      await stop();
    } catch (error) {
      console.error('Error stopping speech recognition:', error);
      finishListening();
      showToast('Failed to stop recording.');
    }
  }, [finishListening]);

  const scheduleNativeStop = useCallback((): void => {
    clearStopDelayTimer();
    stopDelayTimerRef.current = setTimeout(() => {
      stopDelayTimerRef.current = null;
      runNativeStop().catch(() => {});
    }, STOP_DELAY_MS);
  }, [clearStopDelayTimer, runNativeStop]);

  const startInitialSilenceTimer = useCallback((): void => {
    clearSilenceTimer();
    silenceTimerRef.current = setTimeout(() => {
      silenceTimerRef.current = null;
      if (!hasDetectedSpeechRef.current) {
        stopRequestedRef.current = true;
        scheduleNativeStop();
      }
    }, INITIAL_SILENCE_TIMEOUT_MS);
  }, [clearSilenceTimer, scheduleNativeStop]);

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
      if (result.transcript.trim().length > 0) {
        hasDetectedSpeechRef.current = true;
        clearSilenceTimer();
      }
      applySpeechResult(result);
    });

    const errorListener = addSpeechErrorListener(error => {
      console.error('Speech error:', error);
      clearAllSpeechTimers();
      resetSpeechSessionRefs();
      setIsListening(false);

      showToast('Speech recognition error. Please try again.');
    });

    const endListener = addSpeechEndListener(() => {
      clearSilenceTimer();
      clearStopDelayTimer();

      if (stopRequestedRef.current) {
        scheduleFinishListening();
        return;
      }

      if (hasDetectedSpeechRef.current) {
        return;
      }

      scheduleFinishListening();
    });

    return () => {
      resultListener.remove();
      errorListener.remove();
      endListener.remove();
      clearAllSpeechTimers();
    };
  }, [
    applySpeechResult,
    clearAllSpeechTimers,
    clearSilenceTimer,
    clearStopDelayTimer,
    resetSpeechSessionRefs,
    scheduleFinishListening,
  ]);

  const clearTranscript = useCallback(() => {
    transcriptRef.current = '';
    accumulatedTranscriptRef.current = '';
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

      clearAllSpeechTimers();
      resetSpeechSessionRefs();
      clearTranscript();

      await start({
        language: 'en-US',
      });

      setIsListening(true);
      startInitialSilenceTimer();
    } catch (error) {
      console.error('Start recording error:', error);

      showToast('Failed to start recording. Please try again.');

      clearAllSpeechTimers();
      resetSpeechSessionRefs();
      setIsListening(false);
    }
  }, [
    clearTranscript,
    clearAllSpeechTimers,
    resetSpeechSessionRefs,
    startInitialSilenceTimer,
  ]);

  // ─────────────────────────────────────────────────────────────
  // Stop Recording
  // ─────────────────────────────────────────────────────────────

  const handleStop = useCallback(() => {
    stopRequestedRef.current = true;
    clearSilenceTimer();
    scheduleNativeStop();
  }, [clearSilenceTimer, scheduleNativeStop]);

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
