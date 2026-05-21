import React, {useEffect, useState} from 'react';
import {StyleSheet, TextInput, View} from 'react-native';
import scale from '@utils/scale';
import Colors from '@configs/Colors';
import {useTheme} from '@configs/Theme';
import {ActionButton} from './ActionButton';
import {AudioWaveForm} from './AudioWaveForm';

import {useIconTransitionChatInput} from '@hooks/useIconTransitionChatInput';

const MIN_HEIGHT = scale(41);
const MAX_HEIGHT = scale(80);

export interface ChatInputProps {
  isListening: boolean;
  transcript: string;
  onSend: (message: string) => void;
  handleRecordingStart: () => void;
  handleRecordingStop: () => void;
}

const ChatInput = ({
  isListening,
  transcript,
  onSend,
  handleRecordingStart,
  handleRecordingStop,
}: ChatInputProps) => {
  const [msg, setMsg] = useState(transcript ?? '');
  const {theme} = useTheme();
  const {animate, micStyle, sendStyle} = useIconTransitionChatInput();

  // Sync transcript once speech-to-text finishes
  // useEffect(() => {
  //   console.log('isListening: ', isListening);
  //   console.log('transcript: ', transcript);
  //   if (transcript && !isListening) {
  //     console.log('ABCD CALLED');
  //     setMsg(transcript);
  //     animate(transcript.length > 0 ? 1 : 0);
  //   }
  // }, [animate, isListening, transcript]);

  useEffect(() => {
    console.log('isListening: ', isListening);
    console.log('transcript: ', transcript);
    if (isListening) return;

    setMsg(transcript);
    animate(transcript.length > 0 ? 1 : 0);
  }, [animate, isListening, transcript]);

  const handleChangeText = (text: string) => {
    setMsg(text);
    animate(text.length > 0 ? 1 : 0);
  };

  const handleSend = () => {
    const trimmed = msg.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setMsg('');
    animate(0);
  };

  const renderActionButton = () => {
    if (msg.length > 0) {
      return (
        <ActionButton
          icon="send"
          animatedStyle={sendStyle}
          onPress={handleSend}
        />
      );
    }
    if (isListening) {
      return (
        <ActionButton
          icon="stop-circle"
          animatedStyle={micStyle}
          onPress={handleRecordingStop}
        />
      );
    }
    return (
      <ActionButton
        icon="mic"
        animatedStyle={micStyle}
        onPress={handleRecordingStart}
      />
    );
  };

  return (
    <View style={styles.row}>
      <View style={styles.inputContainer}>
        {isListening ? (
          <AudioWaveForm />
        ) : (
          <TextInput
            placeholder="Type here"
            placeholderTextColor={Colors.GrayBlue}
            style={[styles.textInput, {color: theme.text}]}
            value={msg}
            onChangeText={handleChangeText}
            multiline
          />
        )}
      </View>

      <View style={styles.btnWrapper}>
        <View style={styles.btnBackground}>{renderActionButton()}</View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingHorizontal: scale(24),
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  inputContainer: {
    flex: 1,
    borderRadius: scale(8),
    borderWidth: 1,
    overflow: 'hidden',
  },
  textInput: {
    fontSize: scale.font(15),
    minHeight: MIN_HEIGHT,
    maxHeight: MAX_HEIGHT,
    fontFamily: 'Mulish-SemiBold',
    paddingTop: scale(8),
    paddingBottom: scale(8),
    paddingStart: scale(12),
    paddingEnd: scale(8),
    textAlignVertical: 'top',
  },
  btnWrapper: {
    marginLeft: scale(16),
    height: scale(41),
    width: scale(41),
  },
  btnBackground: {
    flex: 1,
    borderRadius: scale(8),
    backgroundColor: Colors.LogoColor,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ChatInput;
