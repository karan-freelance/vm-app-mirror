import {useEffect, useState, useCallback, useRef, useContext} from 'react';
import {ToastAndroid, Platform, Alert} from 'react-native';

import {LegendListRef} from '@legendapp/list';

import {requestMicrophonePermission} from '@utils/microphonePermission';
import {sendChatMessage, ChatApiResponse} from '@services/Chatservice';
import {AuthContext} from '@context/AuthContext';
import {useMessages} from '@context/MessagesContext';
import {parseAppointmentSlots} from '@utils/parseAppointmentSlots';
import {useStreamingSpeech} from '../../features/speechToText/hooks/useStreamingSpeech';
import {AppointmentSlot} from '../../types';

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

  const {messages, addMessage, updateMessage} = useMessages();

  const [isAiTyping, setIsAiTyping] = useState(false);
  const [sessionId, setSessionId] = useState(`test-tunnel-cl-${user.id}`);

  const listRef = useRef<LegendListRef | null>(null);

  const {
    transcript,
    isListening,
    start: startSpeech,
    stop: stopSpeech,
    clearTranscript,
  } = useStreamingSpeech(authtoken, {
    onError: message => showToast(message),
  });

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
  // Start Recording
  // ─────────────────────────────────────────────────────────────

  const handleStart = useCallback(async () => {
    const hasMicPermission = await requestMicrophonePermission();

    if (!hasMicPermission) {
      showToast('Microphone permission denied. Please enable it in settings.');
      return;
    }

    clearTranscript();
    await startSpeech();
  }, [clearTranscript, startSpeech]);

  // ─────────────────────────────────────────────────────────────
  // Stop Recording
  // ─────────────────────────────────────────────────────────────

  const handleStop = useCallback(() => {
    stopSpeech();
  }, [stopSpeech]);

  // ─────────────────────────────────────────────────────────────
  // API Response Handling
  // ─────────────────────────────────────────────────────────────

  const handleApiResponse = useCallback(
    (response: ChatApiResponse) => {
      const isSlotPicker =
        response.meta?.slot_unavailable === true &&
        response.meta?.state === 'SLOT_PENDING';

      if (isSlotPicker) {
        const {slots, replyIntro} = parseAppointmentSlots(response.reply);
        if (slots.length > 0) {
          addMessage(response.reply, 'ai', {
            kind: 'appointment_slots',
            slots,
            replyIntro,
          });
          return;
        }
      }

      addMessage(response.reply, 'ai');
    },
    [addMessage],
  );

  // ─────────────────────────────────────────────────────────────
  // Send Message
  // ─────────────────────────────────────────────────────────────

  const onSend = useCallback(
    async (msgText: string) => {
      if (!msgText.trim()) {
        return;
      }

      addMessage(msgText, 'user');
      clearTranscript();

      setIsAiTyping(true);

      try {
        const response = await sendChatMessage(msgText, sessionId, authtoken);

        if (response.session_id) {
          setSessionId(response.session_id);
        }

        handleApiResponse(response);
      } catch (error) {
        console.error('AI response error:', error);

        showToast('Failed to get a response. Please try again.');
      } finally {
        clearTranscript();
        setIsAiTyping(false);
      }
    },
    [addMessage, authtoken, clearTranscript, handleApiResponse, sessionId],
  );

  // ─────────────────────────────────────────────────────────────
  // Slot Selection
  // ─────────────────────────────────────────────────────────────

  const onSlotSelect = useCallback(
    async (messageId: string, slot: AppointmentSlot) => {
      updateMessage(messageId, {slotsDisabled: true});
      await onSend(String(slot.index));
    },
    [onSend, updateMessage],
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
    onSlotSelect,
  };
};
