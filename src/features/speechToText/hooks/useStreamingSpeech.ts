import {useCallback, useEffect, useRef, useState} from 'react';
import {AppState, type AppStateStatus} from 'react-native';

import {AudioCaptureService} from '../audio/AudioCaptureService';
import {
  END_GRACE_MS,
  INITIAL_SILENCE_TIMEOUT_MS,
  STOP_DELAY_MS,
} from '../constants';
import {SpeechWebSocketClient} from '../network/SpeechWebSocketClient';

type UseStreamingSpeechOptions = {
  onError?: (message: string) => void;
};

export const useStreamingSpeech = (
  authToken: string,
  options?: UseStreamingSpeechOptions,
) => {
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);

  const transcriptRef = useRef('');
  const hasDetectedSpeechRef = useRef(false);
  const stopRequestedRef = useRef(false);
  const isListeningRef = useRef(false);
  isListeningRef.current = isListening;
  const wsClientRef = useRef<SpeechWebSocketClient | null>(null);
  const audioCaptureRef = useRef<AudioCaptureService | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopDelayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endGraceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  const clearAllTimers = useCallback((): void => {
    clearSilenceTimer();
    clearStopDelayTimer();
    clearEndGraceTimer();
  }, [clearSilenceTimer, clearStopDelayTimer, clearEndGraceTimer]);

  const applyTranscript = useCallback((next: string): void => {
    transcriptRef.current = next;
    setTranscript(next);
  }, []);

  const finishListening = useCallback((): void => {
    clearEndGraceTimer();
    applyTranscript(transcriptRef.current);
    setIsListening(false);
  }, [applyTranscript, clearEndGraceTimer]);

  const scheduleFinishListening = useCallback((): void => {
    clearEndGraceTimer();
    endGraceTimerRef.current = setTimeout(() => {
      endGraceTimerRef.current = null;
      finishListening();
    }, END_GRACE_MS);
  }, [clearEndGraceTimer, finishListening]);

  const teardownSession = useCallback((): void => {
    clearAllTimers();
    audioCaptureRef.current?.stop();
    audioCaptureRef.current = null;
    wsClientRef.current?.sendEnd();
    wsClientRef.current?.close();
    wsClientRef.current = null;
  }, [clearAllTimers]);

  const runStop = useCallback((): void => {
    teardownSession();
    scheduleFinishListening();
  }, [scheduleFinishListening, teardownSession]);

  const scheduleStop = useCallback((): void => {
    clearStopDelayTimer();
    stopDelayTimerRef.current = setTimeout(() => {
      stopDelayTimerRef.current = null;
      runStop();
    }, STOP_DELAY_MS);
  }, [clearStopDelayTimer, runStop]);

  const startInitialSilenceTimer = useCallback((): void => {
    clearSilenceTimer();
    silenceTimerRef.current = setTimeout(() => {
      silenceTimerRef.current = null;
      if (!hasDetectedSpeechRef.current) {
        stopRequestedRef.current = true;
        scheduleStop();
      }
    }, INITIAL_SILENCE_TIMEOUT_MS);
  }, [clearSilenceTimer, scheduleStop]);

  const clearTranscript = useCallback((): void => {
    transcriptRef.current = '';
    setTranscript('');
  }, []);

  const handleSpeechDetected = useCallback(
    (nextTranscript: string): void => {
      if (nextTranscript.trim().length > 0) {
        hasDetectedSpeechRef.current = true;
        clearSilenceTimer();
      }
      applyTranscript(nextTranscript);
    },
    [applyTranscript, clearSilenceTimer],
  );

  const start = useCallback(async (): Promise<void> => {
    if (!authToken?.trim()) {
      options?.onError?.('Authentication required for voice input.');
      return;
    }

    teardownSession();
    hasDetectedSpeechRef.current = false;
    stopRequestedRef.current = false;
    clearTranscript();
    setIsListening(true);

    const wsClient = new SpeechWebSocketClient();
    console.log('wsClient: ', wsClient);
    const audioCapture = new AudioCaptureService();
    wsClientRef.current = wsClient;
    audioCaptureRef.current = audioCapture;

    try {
      await wsClient.connect(authToken, {
        onReady: () => {
          audioCapture.start(pcm => {
            wsClient.sendAudio(pcm);
          });
          startInitialSilenceTimer();
        },
        onInterim: handleSpeechDetected,
        onFinal: transcriptValue => {
          handleSpeechDetected(transcriptValue);
          if (stopRequestedRef.current) {
            scheduleFinishListening();
          }
        },
        onError: (_code, message) => {
          options?.onError?.(message);
          teardownSession();
          setIsListening(false);
        },
        onClose: () => {
          if (stopRequestedRef.current) {
            scheduleFinishListening();
          }
        },
      });
    } catch (error) {
      console.error('Failed to start streaming speech:', error);
      teardownSession();
      setIsListening(false);
      options?.onError?.('Failed to start recording. Please try again.');
    }
  }, [
    authToken,
    clearTranscript,
    handleSpeechDetected,
    options,
    scheduleFinishListening,
    startInitialSilenceTimer,
    teardownSession,
  ]);

  const stop = useCallback((): void => {
    stopRequestedRef.current = true;
    clearSilenceTimer();
    scheduleStop();
  }, [clearSilenceTimer, scheduleStop]);

  useEffect(() => {
    const handleAppStateChange = (nextState: AppStateStatus): void => {
      if (nextState !== 'active' && isListeningRef.current) {
        stopRequestedRef.current = true;
        teardownSession();
        finishListening();
      }
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );

    return () => {
      subscription.remove();
    };
  }, [finishListening, teardownSession]);

  useEffect(() => {
    return () => {
      teardownSession();
      clearAllTimers();
    };
  }, [clearAllTimers, teardownSession]);

  return {
    transcript,
    isListening,
    start,
    stop,
    clearTranscript,
  };
};
